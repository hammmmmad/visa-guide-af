'use strict';

/* ==========================================================================
   Visa Guide AF — Supabase backend adapter for the static Admin Panel
   --------------------------------------------------------------------------
   - Uses the public publishable key from meta tags; the secret key is never
     present in frontend code.
   - Authenticates staff with Supabase Auth (email + password) derived from
     the username field, keeps the session in sessionStorage for the current
     tab only, and stores the access token in memory.
   - Calls protected Postgres RPC functions for all data mutations and talks
     to the public `news-covers` Storage bucket for image uploads.
   ========================================================================== */

(function () {
    var metaUrl = document.querySelector('meta[name="vgaf-supabase-url"]');
    var metaKey = document.querySelector('meta[name="vgaf-supabase-key"]');
    var SUPABASE_URL = (metaUrl && metaUrl.content ? metaUrl.content : '').replace(/\/+$/, '');
    var SUPABASE_KEY = metaKey && metaKey.content ? metaKey.content : '';
    var SESSION_STORAGE_KEY = 'vgaf_supabase_session';
    var STORAGE_BUCKET = 'news-covers';
    var SITE_BUCKET = 'site-media';
    var MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
    var ALLOWED_MIMES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    var SESSION_REFRESH_MARGIN_SECONDS = 45;

    var memorySession = null;

    class BackendError extends Error {
        constructor(status, message, details) {
            super(message);
            this.name = 'BackendError';
            this.status = status;
            this.details = details || null;
        }
    }

    function configured() {
        return Boolean(SUPABASE_URL && SUPABASE_KEY);
    }

    function assertConfigured() {
        if (!configured()) {
            throw new BackendError(503, 'The backend service is not configured. Check the page configuration and try again.');
        }
    }

    function readSession() {
        try {
            var raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
            if (!raw) return memorySession;
            var parsed = JSON.parse(raw);
            if (!parsed || !parsed.access_token || !parsed.refresh_token) return null;
            memorySession = parsed;
            return parsed;
        } catch (error) {
            return memorySession;
        }
    }

    function writeSession(session) {
        memorySession = session;
        try {
            window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
        } catch (error) { /* storage can be unavailable in private mode */ }
    }

    function clearSession() {
        memorySession = null;
        try {
            window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
        } catch (error) { /* ignore */ }
    }

    function extractUser(authUser) {
        var user = authUser && typeof authUser === 'object' ? authUser : {};
        var appMeta = user.app_metadata && typeof user.app_metadata === 'object' ? user.app_metadata : {};
        var userMeta = user.user_metadata && typeof user.user_metadata === 'object' ? user.user_metadata : {};
        var email = typeof user.email === 'string' ? user.email : '';
        var username = appMeta.username || userMeta.username || (email.indexOf('@') > 0 ? email.split('@')[0] : email);
        var role = appMeta.role === 'admin' || appMeta.role === 'editor' ? appMeta.role : 'editor';
        return {
            id: user.id || null,
            username: String(username || 'admin'),
            role: role
        };
    }

    function storeAuthPayload(payload) {
        var expiresAt = Number(payload && payload.expires_at);
        if (!Number.isFinite(expiresAt)) {
            var expiresIn = Number(payload && payload.expires_in);
            expiresAt = Math.floor(Date.now() / 1000) + (Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 3600);
        }
        var session = {
            access_token: payload.access_token,
            refresh_token: payload.refresh_token,
            expires_at: expiresAt,
            user: extractUser(payload.user)
        };
        writeSession(session);
        return session;
    }

    async function safeFetch(url, options) {
        try {
            return await fetch(url, options);
        } catch (error) {
            if (error && error.name === 'AbortError') throw error;
            throw new BackendError(0, 'Network error. Check your connection and try again.');
        }
    }

    async function readJson(response) {
        var text = await response.text().catch(function () { return ''; });
        if (!text) return null;
        try { return JSON.parse(text); } catch (error) { return null; }
    }

    function responseError(response, payload, fallback) {
        var message = '';
        if (payload && typeof payload === 'object') {
            if (typeof payload.error_description === 'string') message = payload.error_description;
            else if (typeof payload.msg === 'string') message = payload.msg;
            else if (typeof payload.message === 'string') message = payload.message;
            else if (typeof payload.error === 'string') message = payload.error;
        }
        if (!message) message = fallback || ('Request failed (' + response.status + ').');
        var details = payload && payload.details && typeof payload.details === 'object' ? payload.details : null;
        return new BackendError(response.status, message, details);
    }

    async function refreshAccessToken(failedAccessToken) {
        var session = readSession();
        if (!session || !session.refresh_token) return null;
        if (failedAccessToken && session.access_token && session.access_token !== failedAccessToken) {
            // Another request already refreshed the session.
            return session.access_token;
        }
        var response = await safeFetch(SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            headers: {
                apikey: SUPABASE_KEY,
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify({ refresh_token: session.refresh_token })
        });
        var payload = await readJson(response);
        if (!response.ok || !payload || !payload.access_token) {
            clearSession();
            return null;
        }
        var updated = storeAuthPayload(payload);
        // Keep the previous user profile if Supabase did not include it.
        if (payload.user) updated.user = extractUser(payload.user);
        else if (session.user) updated.user = session.user;
        writeSession(updated);
        return updated.access_token;
    }

    async function ensureFreshToken(forceRefresh) {
        assertConfigured();
        var session = readSession();
        if (!session) return null;
        var now = Math.floor(Date.now() / 1000);
        if (forceRefresh || !session.expires_at || now >= Number(session.expires_at) - SESSION_REFRESH_MARGIN_SECONDS) {
            var refreshed = await refreshAccessToken(forceRefresh ? session.access_token : null);
            return refreshed;
        }
        return session.access_token;
    }

    function authHeaders(token, extra) {
        var headers = {
            apikey: SUPABASE_KEY,
            Authorization: 'Bearer ' + token,
            Accept: 'application/json'
        };
        if (extra) {
            Object.keys(extra).forEach(function (key) { headers[key] = extra[key]; });
        }
        return headers;
    }

    async function rpc(name, args, retried) {
        assertConfigured();
        var token = await ensureFreshToken(false);
        if (!token) throw new BackendError(401, 'Authentication required. Please sign in again.');
        var response = await safeFetch(SUPABASE_URL + '/rest/v1/rpc/' + encodeURIComponent(name), {
            method: 'POST',
            headers: authHeaders(token, { 'Content-Type': 'application/json' }),
            body: JSON.stringify(args || {})
        });
        var payload = await readJson(response);
        if (response.status === 401) {
            if (!retried) {
                var newToken = await refreshAccessToken(token);
                if (newToken) return rpc(name, args, true);
            }
            clearSession();
            throw new BackendError(401, 'Authentication required. Please sign in again.');
        }
        if (!response.ok) {
            throw responseError(response, payload);
        }
        if (payload && typeof payload === 'object' && payload.ok === false && typeof payload.status === 'number') {
            if (payload.status === 401) clearSession();
            throw new BackendError(
                payload.status,
                typeof payload.error === 'string' && payload.error ? payload.error : ('Request failed (' + payload.status + ').'),
                payload.details && typeof payload.details === 'object' ? payload.details : null
            );
        }
        return payload || {};
    }

    /* ----------------------------------------------------------------------
       Auth endpoints (compatible with the admin panel's /api/admin paths)
       ---------------------------------------------------------------------- */

    async function handleSession() {
        if (!configured()) throw new BackendError(503, 'Could not start a secure session. Refresh the page and try again.');
        var session = readSession();
        if (!session) return { authenticated: false, preAuthCsrfToken: 'supabase' };
        var token = await ensureFreshToken(false);
        if (!token) return { authenticated: false, preAuthCsrfToken: 'supabase' };
        try {
            var me = await rpc('admin_me', {});
            var user = me && me.user ? me.user : null;
            if (!user) return { authenticated: false, preAuthCsrfToken: 'supabase' };
            var current = readSession();
            if (current) {
                current.user = user;
                writeSession(current);
            }
            return { authenticated: true, user: user, csrfToken: 'supabase' };
        } catch (error) {
            if (error && (error.status === 401 || error.status === 403)) {
                clearSession();
                return { authenticated: false, preAuthCsrfToken: 'supabase' };
            }
            throw error;
        }
    }

    async function tryPasswordGrant(email, password) {
        var response = await safeFetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
            method: 'POST',
            headers: {
                apikey: SUPABASE_KEY,
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify({ email: email, password: password })
        });
        var payload = await readJson(response);
        if (response.ok && payload && payload.access_token) return { response: response, payload: payload };
        return {
            response: response,
            payload: payload,
            status: response.status,
            isBadCredentials: response.status === 400 || response.status === 401
        };
    }

    async function handleLogin(body) {
        if (!configured()) throw new BackendError(503, 'Could not start a secure session. Refresh the page and try again.');
        var username = String(body && body.username ? body.username : '').trim();
        var password = body && typeof body.password === 'string' ? body.password.trim() : '';
        if (!username || !password) throw new BackendError(401, 'Invalid username or password.');
        var email = username.indexOf('@') > 0 ? username : (username.toLowerCase() + '@vgaf.local');

        var attempts = [password];
        var lower = password.toLowerCase();
        if (lower !== password) attempts.push(lower);

        var result = null;
        for (var i = 0; i < attempts.length; i += 1) {
            result = await tryPasswordGrant(email, attempts[i]);
            if (result.response && result.payload && result.payload.access_token) break;
            if (!result.isBadCredentials) break;
        }

        if (!result || !result.payload || !result.payload.access_token) {
            if (result && result.response && result.response.status === 429) {
                throw new BackendError(429, 'Too many failed sign-in attempts. Please try again in 1 minute.');
            }
            if (result && result.isBadCredentials) {
                throw new BackendError(401, 'Invalid username or password.');
            }
            throw responseError(result ? result.response : null, result ? result.payload : null, 'Sign in failed. Please try again.');
        }
        var session = storeAuthPayload(result.payload);
        return {
            user: session.user,
            csrfToken: 'supabase',
            expiresAt: new Date(session.expires_at * 1000).toISOString()
        };
    }

    async function handleLogout() {
        var session = readSession();
        if (session && session.access_token && configured()) {
            try {
                await safeFetch(SUPABASE_URL + '/auth/v1/logout?scope=global', {
                    method: 'POST',
                    headers: authHeaders(session.access_token)
                });
            } catch (error) { /* local logout still completes */ }
        }
        clearSession();
        return { ok: true };
    }

    /* ----------------------------------------------------------------------
       Image helpers (magic-byte detection + Storage uploads)
       ---------------------------------------------------------------------- */

    function ascii(bytes, start, end) {
        var out = '';
        for (var i = start; i < end && i < bytes.length; i += 1) out += String.fromCharCode(bytes[i]);
        return out;
    }

    function detectImageBytes(bytes) {
        if (!bytes || bytes.length < 30) return null;
        var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        var mime = null;
        var ext = null;
        var width = 0;
        var height = 0;

        if (bytes.length >= 24 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
            && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) {
            mime = 'image/png';
            ext = 'png';
            width = view.getUint32(16, false);
            height = view.getUint32(20, false);
        } else if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
            mime = 'image/jpeg';
            ext = 'jpg';
            var offset = 2;
            while (offset + 9 < bytes.length) {
                if (bytes[offset] !== 0xff) { offset += 1; continue; }
                var marker = bytes[offset + 1];
                if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
                    offset += 2;
                    continue;
                }
                var segmentLength = view.getUint16(offset + 2, false);
                if (segmentLength < 2) break;
                var isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
                if (isSof && offset + 9 <= bytes.length) {
                    height = view.getUint16(offset + 5, false);
                    width = view.getUint16(offset + 7, false);
                    break;
                }
                if (marker === 0xda) break;
                offset += 2 + segmentLength;
            }
        } else if (bytes.length >= 10 && (ascii(bytes, 0, 6) === 'GIF87a' || ascii(bytes, 0, 6) === 'GIF89a')) {
            mime = 'image/gif';
            ext = 'gif';
            width = view.getUint16(6, true);
            height = view.getUint16(8, true);
        } else if (bytes.length >= 30 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') {
            mime = 'image/webp';
            ext = 'webp';
            var chunk = ascii(bytes, 12, 16);
            if (chunk === 'VP8X' && bytes.length >= 30) {
                width = (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16)) + 1;
                height = (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16)) + 1;
            } else if (chunk === 'VP8 ' && bytes.length >= 30 && bytes[23] === 0x9d && bytes[24] === 0x01 && bytes[25] === 0x2a) {
                width = view.getUint16(26, true) & 0x3fff;
                height = view.getUint16(28, true) & 0x3fff;
            } else if (chunk === 'VP8L' && bytes.length >= 25 && bytes[20] === 0x2f) {
                var bits = view.getUint32(21, true);
                width = (bits & 0x3fff) + 1;
                height = ((bits >> 14) & 0x3fff) + 1;
            }
        }

        if (!mime) return null;
        if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return null;
        if (width > 10000 || height > 10000 || width * height > 50000000) return null;
        return { mime: mime, ext: ext, width: width, height: height };
    }

    function randomHex(length) {
        var bytes = new Uint8Array(length);
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
            window.crypto.getRandomValues(bytes);
        } else {
            for (var i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
        }
        var out = '';
        for (var j = 0; j < bytes.length; j += 1) out += bytes[j].toString(16).padStart(2, '0');
        return out;
    }

    function generateFilename(ext) {
        return 'img-' + Date.now().toString(36) + '-' + randomHex(6) + '.' + ext;
    }

    function getFormFile(formData) {
        if (!formData || typeof formData.get !== 'function') {
            throw new BackendError(400, 'Choose an image file to upload.');
        }
        var file = formData.get('image') || formData.get('file') || formData.get('cover');
        if (!file) throw new BackendError(400, 'Choose an image file to upload.');
        return file;
    }

    async function prepareUpload(formData) {
        var file = getFormFile(formData);
        var declaredType = String(file.type || '').toLowerCase();
        if (declaredType && ALLOWED_MIMES.indexOf(declaredType) === -1) {
            throw new BackendError(415, 'Unsupported or invalid image. Upload a JPG, PNG, WebP or GIF image.');
        }
        var buffer;
        try {
            buffer = await file.arrayBuffer();
        } catch (error) {
            throw new BackendError(400, 'The uploaded file is empty.');
        }
        var bytes = new Uint8Array(buffer);
        if (!bytes.length) throw new BackendError(400, 'The uploaded file is empty.');
        if (bytes.length > MAX_UPLOAD_BYTES) {
            throw new BackendError(413, 'Image is too large. Maximum size is 5 MB.');
        }
        var info = detectImageBytes(bytes);
        if (!info || ALLOWED_MIMES.indexOf(info.mime) === -1) {
            throw new BackendError(415, 'Unsupported or invalid image. Upload a JPG, PNG, WebP or GIF image.');
        }
        return { bytes: bytes, size: bytes.length, info: info };
    }

    async function uploadObject(filename, bytes, mime, token, bucket) {
        var targetBucket = bucket || STORAGE_BUCKET;
        var response = await safeFetch(
            SUPABASE_URL + '/storage/v1/object/' + targetBucket + '/' + encodeURIComponent(filename),
            {
                method: 'POST',
                headers: authHeaders(token, {
                    'Content-Type': mime,
                    'x-upsert': 'false'
                }),
                body: new Blob([bytes], { type: mime })
            }
        );
        var payload = await readJson(response);
        if (!response.ok) throw responseError(response, payload, 'The image could not be uploaded.');
    }

    async function removeObject(path, token, bucket) {
        if (!path) return;
        var targetBucket = bucket || STORAGE_BUCKET;
        try {
            await safeFetch(
                SUPABASE_URL + '/storage/v1/object/' + targetBucket + '/' + encodeURIComponent(path),
                { method: 'DELETE', headers: authHeaders(token) }
            );
        } catch (error) { /* orphaned object is harmless */ }
    }

    async function handleImageUpload(formData) {
        assertConfigured();
        var token = await ensureFreshToken(false);
        if (!token) throw new BackendError(401, 'Authentication required. Please sign in again.');
        var prepared = await prepareUpload(formData);
        var filename = generateFilename(prepared.info.ext);
        await uploadObject(filename, prepared.bytes, prepared.info.mime, token);
        try {
            return await rpc('admin_register_image', {
                p_filename: filename,
                p_mime: prepared.info.mime,
                p_size: prepared.size,
                p_width: prepared.info.width,
                p_height: prepared.info.height
            });
        } catch (error) {
            await removeObject(filename, token);
            throw error;
        }
    }

    async function handleImageReplace(oldFilename, formData) {
        assertConfigured();
        var token = await ensureFreshToken(false);
        if (!token) throw new BackendError(401, 'Authentication required. Please sign in again.');
        var prepared = await prepareUpload(formData);
        var newFilename = generateFilename(prepared.info.ext);
        await uploadObject(newFilename, prepared.bytes, prepared.info.mime, token);
        var result;
        try {
            result = await rpc('admin_complete_image_replace', {
                p_old_filename: oldFilename,
                p_new_filename: newFilename,
                p_mime: prepared.info.mime,
                p_size: prepared.size,
                p_width: prepared.info.width,
                p_height: prepared.info.height
            });
        } catch (error) {
            await removeObject(newFilename, token);
            throw error;
        }
        var oldPath = result && result.oldPath ? result.oldPath : '';
        if (oldPath) {
            await removeObject(oldPath, token);
            try { delete result.oldPath; } catch (error) { /* ignore */ }
        }
        return result;
    }

    async function handleImageDelete(filename) {
        assertConfigured();
        var token = await ensureFreshToken(false);
        if (!token) throw new BackendError(401, 'Authentication required. Please sign in again.');
        var result = await rpc('admin_delete_image', { p_filename: filename });
        var objectPath = result && result.path ? result.path : filename;
        await removeObject(objectPath, token);
        return result;
    }

    async function handleHesabpayStatus() {
        assertConfigured();
        var response = await safeFetch(SUPABASE_URL + '/functions/v1/hesabpay/status', {
            headers: { apikey: SUPABASE_KEY, Accept: 'application/json' }
        });
        var payload = await readJson(response);
        if (!response.ok || !payload) {
            throw new BackendError(response.status || 502, (payload && payload.error) || 'Could not load HesabPay status.');
        }
        return payload;
    }

    async function callPdfExtract(token, body) {
        var response = await safeFetch(SUPABASE_URL + '/functions/v1/pdf-extract', {
            method: 'POST',
            headers: authHeaders(token, { 'Content-Type': 'application/json' }),
            body: JSON.stringify(body)
        });
        var payload = await readJson(response);
        return { response: response, payload: payload };
    }

    async function handleAiPdfExtract(body) {
        assertConfigured();
        var input = body && typeof body === 'object' ? body : {};
        var text = String(input.text == null ? '' : input.text).trim();
        if (!text) throw new BackendError(400, 'The PDF contains no readable text.');
        if (text.length > 180000) throw new BackendError(413, 'The PDF text is too long. Try a shorter document.');
        var token = await ensureFreshToken(false);
        if (!token) throw new BackendError(401, 'Authentication required. Please sign in again.');
        var payloadBody = {
            text: text,
            kind: String(input.kind || '').trim(),
            filename: String(input.filename || '').trim()
        };
        var result = await callPdfExtract(token, payloadBody);
        if (result.response.status === 401) {
            var newToken = await refreshAccessToken(token);
            if (newToken) result = await callPdfExtract(newToken, payloadBody);
            else clearSession();
        }
        if (!result.response.ok || !result.payload || result.payload.ok === false) {
            var message = result.payload && typeof result.payload.error === 'string' && result.payload.error
                ? result.payload.error
                : (result.payload && typeof result.payload.message === 'string' && result.payload.message
                    ? result.payload.message
                    : 'AI extraction failed. Please try again.');
            var status = result.response.status || 502;
            if (status === 401) clearSession();
            throw new BackendError(status, message);
        }
        return result.payload;
    }

    async function handlePaymentProofUrl(path) {
        assertConfigured();
        var token = await ensureFreshToken(false);
        if (!token) throw new BackendError(401, 'Authentication required. Please sign in again.');
        var cleanPath = String(path || '').trim();
        if (!/^proof-[A-Za-z0-9._-]{3,150}$/.test(cleanPath)) {
            throw new BackendError(400, 'Invalid payment proof path.');
        }
        var response = await safeFetch(
            SUPABASE_URL + '/storage/v1/object/sign/payment-proofs/' + encodeURIComponent(cleanPath),
            {
                method: 'POST',
                headers: authHeaders(token, { 'Content-Type': 'application/json' }),
                body: JSON.stringify({ expiresIn: 600 })
            }
        );
        var payload = await readJson(response);
        if (!response.ok) throw responseError(response, payload, 'The payment proof could not be opened.');
        var signed = payload && (payload.signedURL || payload.signedUrl);
        if (!signed || typeof signed !== 'string') throw new BackendError(502, 'The server did not return a signed proof URL.');
        var url = /^https?:\/\//i.test(signed) ? signed : (SUPABASE_URL + '/storage/v1' + (signed.charAt(0) === '/' ? signed : '/' + signed));
        return { url: url, expires_in: 600 };
    }

    async function handleSiteImageUpload(formData) {
        assertConfigured();
        var token = await ensureFreshToken(false);
        if (!token) throw new BackendError(401, 'Authentication required. Please sign in again.');
        var prepared = await prepareUpload(formData);
        var filename = generateFilename(prepared.info.ext);
        await uploadObject(filename, prepared.bytes, prepared.info.mime, token, SITE_BUCKET);
        return { url: SUPABASE_URL + '/storage/v1/object/public/' + SITE_BUCKET + '/' + filename, filename: filename };
    }

    /* ----------------------------------------------------------------------
       Path router (same paths the admin panel already uses)
       ---------------------------------------------------------------------- */

    async function routeRequest(path, options) {
        assertConfigured();
        var rawPath = String(path || '');
        var qIndex = rawPath.indexOf('?');
        var pathname = qIndex === -1 ? rawPath : rawPath.slice(0, qIndex);
        var query = new URLSearchParams(qIndex === -1 ? '' : rawPath.slice(qIndex + 1));
        var method = String((options && options.method) || 'GET').toUpperCase();
        var json = options && options.json !== undefined ? options.json : undefined;
        var segments = pathname.replace(/\/+$/, '').split('/').filter(Boolean).map(function (segment) {
            try { return decodeURIComponent(segment); } catch (error) { return segment; }
        });

        if (pathname === '/api/admin/session' && method === 'GET') return handleSession();
        if (pathname === '/api/admin/login' && method === 'POST') return handleLogin(json || {});
        if (pathname === '/api/admin/logout' && method === 'POST') return handleLogout();
        if (pathname === '/api/admin/me' && method === 'GET') return rpc('admin_me', {});

        if (pathname === '/api/admin/dashboard' && method === 'GET') return rpc('admin_dashboard', {});

        if (pathname === '/api/admin/news/preview' && method === 'POST') {
            return rpc('admin_preview_news', {
                p_payload: json || {},
                p_lang: query.get('lang') || 'fa'
            });
        }
        if (pathname === '/api/admin/news') {
            if (method === 'GET') {
                return rpc('admin_list_news', {
                    p_status: query.get('status') || '',
                    p_category: query.get('category') || '',
                    p_search: query.get('search') || '',
                    p_page: Number(query.get('page')) || 1,
                    p_limit: Number(query.get('limit')) || 20
                });
            }
            if (method === 'POST') return rpc('admin_save_news', { p_id: null, p_payload: json || {} });
        }
        if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'news' && /^\d+$/.test(segments[3])) {
            var newsId = Number(segments[3]);
            if (method === 'GET') return rpc('admin_get_news', { p_id: newsId });
            if (method === 'PUT') return rpc('admin_save_news', { p_id: newsId, p_payload: json || {} });
            if (method === 'DELETE') return rpc('admin_delete_news', { p_id: newsId });
        }
        if (segments.length === 5 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'news'
            && /^\d+$/.test(segments[3]) && (segments[4] === 'publish' || segments[4] === 'unpublish') && method === 'POST') {
            return rpc('admin_set_news_status', {
                p_id: Number(segments[3]),
                p_status: segments[4] === 'publish' ? 'published' : 'draft',
                p_payload: json || {}
            });
        }

        if (pathname === '/api/admin/categories') {
            if (method === 'GET') return rpc('admin_list_categories', {});
            if (method === 'POST') return rpc('admin_save_category', { p_id: null, p_payload: json || {} });
        }
        if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'categories' && /^\d+$/.test(segments[3])) {
            var categoryId = Number(segments[3]);
            if (method === 'PUT') return rpc('admin_save_category', { p_id: categoryId, p_payload: json || {} });
            if (method === 'DELETE') return rpc('admin_delete_category', { p_id: categoryId });
        }

        if (pathname === '/api/admin/images') {
            if (method === 'GET') return rpc('admin_list_images', {});
            if (method === 'POST') return handleImageUpload(options && options.formData);
        }
        if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'images') {
            var filename = segments[3];
            if (method === 'DELETE') return handleImageDelete(filename);
        }
        if (segments.length === 5 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'images'
            && segments[4] === 'replace' && method === 'POST') {
            return handleImageReplace(segments[3], options && options.formData);
        }

        if (pathname === '/api/admin/site-images' && method === 'POST') {
            return handleSiteImageUpload(options && options.formData);
        }

        if (pathname === '/api/admin/items') {
            if (method === 'GET') {
                return rpc('admin_list_items', {
                    p_kind: query.get('kind') || '',
                    p_status: query.get('status') || '',
                    p_search: query.get('search') || ''
                });
            }
            if (method === 'POST') {
                var payloadIn = json || {};
                return rpc('admin_save_item', {
                    p_id: null,
                    p_kind: payloadIn.kind || '',
                    p_payload: {
                        status: payloadIn.status || 'published',
                        sort_order: payloadIn.sort_order != null ? payloadIn.sort_order : 0,
                        data: payloadIn.data || {}
                    }
                });
            }
        }
        if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'items' && /^\d+$/.test(segments[3])) {
            var itemId = Number(segments[3]);
            if (method === 'GET') return rpc('admin_get_item', { p_id: itemId });
            if (method === 'DELETE') return rpc('admin_delete_item', { p_id: itemId });
            if (method === 'PUT') {
                var payloadUpdate = json || {};
                return rpc('admin_save_item', {
                    p_id: itemId,
                    p_kind: payloadUpdate.kind || '',
                    p_payload: {
                        status: payloadUpdate.status,
                        sort_order: payloadUpdate.sort_order != null ? payloadUpdate.sort_order : 0,
                        data: payloadUpdate.data || {}
                    }
                });
            }
        }
        if (segments.length === 5 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'items'
            && /^\d+$/.test(segments[3]) && segments[4] === 'status' && method === 'POST') {
            return rpc('admin_set_item_status', { p_id: Number(segments[3]), p_status: (json && json.status) || 'draft' });
        }

        if (pathname === '/api/admin/applications' && method === 'GET') {
            return rpc('admin_list_applications', {
                p_status: query.get('status') || '',
                p_payment_status: query.get('payment_status') || '',
                p_search: query.get('search') || ''
            });
        }
        if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'applications' && /^\d+$/.test(segments[3])) {
            var applicationId = Number(segments[3]);
            if (method === 'PUT') {
                var appPayload = json || {};
                return rpc('admin_update_application', {
                    p_id: applicationId,
                    p_status: appPayload.status != null ? appPayload.status : null,
                    p_payment_status: appPayload.payment_status != null ? appPayload.payment_status : null,
                    p_admin_note: appPayload.admin_note != null ? appPayload.admin_note : null
                });
            }
            if (method === 'DELETE') return rpc('admin_delete_application', { p_id: applicationId });
        }
        if (pathname === '/api/admin/customers' && method === 'GET') {
            return rpc('admin_list_customers', {
                p_search: query.get('search') || '',
                p_request_type: query.get('request_type') || ''
            });
        }
        if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'customers' && /^\d+$/.test(segments[3])) {
            if (method === 'DELETE') return rpc('admin_delete_customer', { p_id: Number(segments[3]) });
        }
        if (pathname === '/api/admin/contact-messages' && method === 'GET') {
            return rpc('admin_list_contact_messages', {
                p_status: query.get('status') || '',
                p_search: query.get('search') || ''
            });
        }
        if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'contact-messages' && /^\d+$/.test(segments[3])) {
            var messageId = Number(segments[3]);
            if (method === 'PUT') {
                var messagePayload = json || {};
                return rpc('admin_update_contact_message', {
                    p_id: messageId,
                    p_status: messagePayload.status != null ? messagePayload.status : null,
                    p_admin_note: messagePayload.admin_note != null ? messagePayload.admin_note : null
                });
            }
            if (method === 'DELETE') return rpc('admin_delete_contact_message', { p_id: messageId });
        }
        if (pathname === '/api/admin/payments' && method === 'GET') return rpc('admin_list_payments', {});

        if (pathname === '/api/admin/hesabpay-status' && method === 'GET') return handleHesabpayStatus();
        if (pathname === '/api/admin/ai-pdf-extract' && method === 'POST') return handleAiPdfExtract(json || {});
        if (pathname === '/api/admin/payment-proof' && method === 'GET') return handlePaymentProofUrl(query.get('path') || '');

        if (pathname === '/api/admin/settings' && method === 'GET') return rpc('admin_get_settings', {});
        if (pathname === '/api/admin/settings' && method === 'POST') {
            var settingsPayload = json || {};
            return rpc('admin_save_settings', { p_key: settingsPayload.key || 'website', p_value: settingsPayload.value || {} });
        }

        if (pathname === '/api/admin/staff') {
            if (method === 'GET') return rpc('admin_list_staff', {});
            if (method === 'POST') {
                var staffPayload = json || {};
                return rpc('admin_save_staff', {
                    p_id: staffPayload.id || null,
                    p_username: staffPayload.username || '',
                    p_password: staffPayload.password || '',
                    p_role: staffPayload.role || 'editor'
                });
            }
        }
        if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'staff' && method === 'DELETE') {
            return rpc('admin_delete_staff', { p_id: segments[3] });
        }

        throw new BackendError(404, 'API endpoint not found.');
    }

    async function request(path, options) {
        assertConfigured();
        return routeRequest(path, options || {});
    }

    window.VGAFBackend = {
        request: request,
        hasSession: function () { return Boolean(readSession()); },
        clearSession: clearSession,
        config: { url: SUPABASE_URL, bucket: STORAGE_BUCKET, maxUploadBytes: MAX_UPLOAD_BYTES }
    };
})();
