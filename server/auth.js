'use strict';

const crypto = require('node:crypto');
const { HttpError, parseCookies, serializeCookie, appendSetCookie } = require('./http');
const { LIMITS, cleanText } = require('./validation');

const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{3,32}$/;
const ROLE_RANK = { editor: 1, admin: 2 };
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;
const loginFailures = new Map();

function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const derived = crypto.scryptSync(String(password), salt, SCRYPT_KEYLEN, SCRYPT_OPTIONS);
    return `scrypt$${SCRYPT_OPTIONS.N}$${SCRYPT_OPTIONS.r}$${SCRYPT_OPTIONS.p}$${salt.toString('base64url')}$${derived.toString('base64url')}`;
}

function verifyPassword(password, storedHash) {
    try {
        const parts = String(storedHash || '').split('$');
        if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
        const N = Number.parseInt(parts[1], 10);
        const r = Number.parseInt(parts[2], 10);
        const p = Number.parseInt(parts[3], 10);
        if (N !== SCRYPT_OPTIONS.N || r !== SCRYPT_OPTIONS.r || p !== SCRYPT_OPTIONS.p) return false;
        const salt = Buffer.from(parts[4], 'base64url');
        const expected = Buffer.from(parts[5], 'base64url');
        const derived = crypto.scryptSync(String(password), salt, expected.length, { N, r, p, maxmem: 64 * 1024 * 1024 });
        return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
    } catch {
        return false;
    }
}

// A real scrypt hash of a random value, used to equalize timing for unknown users.
const DUMMY_HASH = hashPassword(crypto.randomBytes(24).toString('base64url'));

function validateAdminCredentials(username, password) {
    const cleanUsername = cleanText(username);
    const passwordText = typeof password === 'string' ? password : '';
    if (!USERNAME_PATTERN.test(cleanUsername)) {
        return 'Username must be 3-32 characters using letters, numbers, dots, dashes or underscores.';
    }
    if (
        passwordText.length < LIMITS.password.min
        || passwordText.length > LIMITS.password.max
        || !/[A-Za-z]/.test(passwordText)
        || !/[0-9]/.test(passwordText)
    ) {
        return `Password must be ${LIMITS.password.min}-${LIMITS.password.max} characters and include at least one letter and one number.`;
    }
    return null;
}

function findAdminByUsername(db, username) {
    return db.prepare('SELECT id, username, password_hash, role, created_at FROM administrators WHERE username = ? COLLATE NOCASE').get(cleanText(username)) || null;
}

function createAdmin(db, { username, password, role = 'admin' }) {
    const cleanUsername = cleanText(username);
    const cleanRole = role === 'editor' ? 'editor' : 'admin';
    const validationError = validateAdminCredentials(cleanUsername, password);
    if (validationError) throw new Error(validationError);
    if (findAdminByUsername(db, cleanUsername)) {
        const error = new Error('An administrator with this username already exists.');
        error.code = 'ADMIN_EXISTS';
        throw error;
    }
    const passwordHash = hashPassword(password);
    const createdAt = new Date().toISOString();
    const info = db
        .prepare('INSERT INTO administrators (username, password_hash, role, created_at) VALUES (?, ?, ?, ?)')
        .run(cleanUsername, passwordHash, cleanRole, createdAt);
    return { id: Number(info.lastInsertRowid), username: cleanUsername, role: cleanRole, createdAt };
}

function ensureBootstrapAdmin(db, config) {
    const existing = db.prepare('SELECT COUNT(*) AS count FROM administrators').get();
    if (Number(existing.count) > 0) return { created: false, reason: 'exists' };
    if (!config.adminUsername || !config.adminPassword) {
        return {
            created: false,
            reason: 'missing-env',
            message: 'No administrator exists yet. Set ADMIN_USERNAME and ADMIN_PASSWORD in .env or run: node scripts/create-admin.js <username> <password> [admin|editor]',
        };
    }
    const created = createAdmin(db, {
        username: config.adminUsername,
        password: config.adminPassword,
        role: config.adminRole,
    });
    return { created: true, admin: created };
}

function sha256(value) {
    return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
    const hashA = crypto.createHash('sha256').update(a).digest();
    const hashB = crypto.createHash('sha256').update(b).digest();
    return crypto.timingSafeEqual(hashA, hashB);
}

function isSecureRequest(req, config) {
    if (config.cookieSecure === true) return true;
    if (req.socket && req.socket.encrypted) return true;
    if (config.trustProxy) {
        const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
        if (proto === 'https') return true;
    }
    return false;
}

function parseCookiesFromRequest(req) {
    return parseCookies(req.headers.cookie || '');
}

function setSessionCookie(res, req, config, token, maxAgeMs) {
    appendSetCookie(res, serializeCookie(config.cookieName, token, {
        maxAgeSeconds: Math.floor(maxAgeMs / 1000),
        path: '/',
        httpOnly: true,
        secure: isSecureRequest(req, config),
        sameSite: 'Strict',
    }));
}

function clearSessionCookie(res, req, config) {
    appendSetCookie(res, serializeCookie(config.cookieName, '', {
        maxAgeSeconds: 0,
        path: '/',
        httpOnly: true,
        secure: isSecureRequest(req, config),
        sameSite: 'Strict',
    }));
}

function ensurePreAuthCsrf(req, res, config) {
    const cookies = parseCookiesFromRequest(req);
    const existing = cookies[config.preAuthCookieName];
    if (typeof existing === 'string' && /^[A-Za-z0-9_-]{32,128}$/.test(existing)) return existing;
    const token = crypto.randomBytes(32).toString('base64url');
    appendSetCookie(res, serializeCookie(config.preAuthCookieName, token, {
        maxAgeSeconds: 2 * 60 * 60,
        path: '/api/admin',
        httpOnly: true,
        secure: isSecureRequest(req, config),
        sameSite: 'Strict',
    }));
    return token;
}

function clearPreAuthCsrf(res, req, config) {
    appendSetCookie(res, serializeCookie(config.preAuthCookieName, '', {
        maxAgeSeconds: 0,
        path: '/api/admin',
        httpOnly: true,
        secure: isSecureRequest(req, config),
        sameSite: 'Strict',
    }));
}

function assertPreAuthCsrf(req, config) {
    const cookies = parseCookiesFromRequest(req);
    const cookieToken = cookies[config.preAuthCookieName];
    const headerToken = req.headers['x-csrf-token'];
    if (!safeEqual(cookieToken, typeof headerToken === 'string' ? headerToken : '')) {
        throw new HttpError(403, 'Security token is missing or expired. Please refresh and try again.');
    }
}

function assertSameOrigin(req, config) {
    const fetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
    if (fetchSite === 'cross-site') {
        throw new HttpError(403, 'Cross-site requests are not allowed.');
    }
    const host = String(
        (config.trustProxy && req.headers['x-forwarded-host']) || req.headers.host || '',
    ).split(',')[0].trim().toLowerCase();
    const origin = req.headers.origin || req.headers.referer;
    if (!origin) return;
    let originHost = '';
    try {
        originHost = new URL(String(origin)).host.toLowerCase();
    } catch {
        throw new HttpError(403, 'Invalid request origin.');
    }
    if (!host || originHost !== host) {
        throw new HttpError(403, 'Request origin is not allowed.');
    }
}

function createSession(db, adminId, config, req) {
    const token = crypto.randomBytes(32).toString('base64url');
    const csrfToken = crypto.randomBytes(32).toString('base64url');
    const now = Date.now();
    const expiresAt = new Date(now + config.sessionTtlMs).toISOString();
    const createdAt = new Date(now).toISOString();
    db.prepare(`
        INSERT INTO admin_sessions (admin_id, token_hash, csrf_token, expires_at, created_at, ip, user_agent)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
        adminId,
        sha256(token),
        csrfToken,
        expiresAt,
        createdAt,
        String(req.socket?.remoteAddress || '').slice(0, 64),
        String(req.headers['user-agent'] || '').slice(0, 255),
    );
    return { token, csrfToken, expiresAt };
}

function destroySessionByToken(db, token) {
    if (!token) return;
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(sha256(token));
}

function cleanupExpiredSessions(db) {
    const result = db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(new Date().toISOString());
    return Number(result.changes || 0);
}

function getAuthContext(req, db, config) {
    const cookies = parseCookiesFromRequest(req);
    const token = cookies[config.cookieName];
    if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{32,128}$/.test(token)) return null;
    const row = db.prepare(`
        SELECT
            s.id AS session_id,
            s.csrf_token,
            s.expires_at,
            a.id AS admin_id,
            a.username,
            a.role
        FROM admin_sessions s
        JOIN administrators a ON a.id = s.admin_id
        WHERE s.token_hash = ?
    `).get(sha256(token));
    if (!row) return null;
    const expiresMs = new Date(row.expires_at).getTime();
    if (!Number.isFinite(expiresMs) || expiresMs <= Date.now()) {
        db.prepare('DELETE FROM admin_sessions WHERE id = ?').run(row.session_id);
        return null;
    }
    return {
        sessionId: row.session_id,
        csrfToken: row.csrf_token,
        expiresAt: row.expires_at,
        token,
        admin: { id: Number(row.admin_id), username: row.username, role: row.role },
    };
}

function requireAuth(req, db, config) {
    const context = getAuthContext(req, db, config);
    if (!context) throw new HttpError(401, 'Authentication required. Please sign in again.');
    return context;
}

function requireCsrf(req, context) {
    const headerToken = req.headers['x-csrf-token'];
    if (!safeEqual(context.csrfToken, typeof headerToken === 'string' ? headerToken : '')) {
        throw new HttpError(403, 'Security token is invalid. Please refresh the page and try again.');
    }
}

function hasRole(admin, minimumRole) {
    const current = ROLE_RANK[admin?.role] || 0;
    const required = ROLE_RANK[minimumRole] || 99;
    return current >= required;
}

function requireRole(admin, minimumRole) {
    if (!hasRole(admin, minimumRole)) {
        throw new HttpError(403, 'You do not have permission to perform this action.');
    }
}

/* ----------------------------- Login rate limiting ----------------------------- */

function pruneLoginFailures(now = Date.now()) {
    if (loginFailures.size < 1000) {
        for (const [key, entry] of loginFailures) {
            if (entry.blockedUntil && entry.blockedUntil <= now) loginFailures.delete(key);
        }
        return;
    }
    for (const [key, entry] of loginFailures) {
        if ((entry.blockedUntil && entry.blockedUntil <= now) || now - entry.firstAttempt > LOGIN_WINDOW_MS * 2) {
            loginFailures.delete(key);
        }
    }
}

function checkLoginRateLimit(key) {
    const now = Date.now();
    pruneLoginFailures(now);
    const entry = loginFailures.get(key);
    if (!entry) return;
    if (entry.blockedUntil && entry.blockedUntil > now) {
        const minutes = Math.max(1, Math.ceil((entry.blockedUntil - now) / 60000));
        throw new HttpError(429, `Too many failed sign-in attempts. Please try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
    }
    if (entry.blockedUntil && entry.blockedUntil <= now) {
        loginFailures.delete(key);
    } else if (now - entry.firstAttempt > LOGIN_WINDOW_MS) {
        loginFailures.delete(key);
    }
}

function recordLoginFailure(key) {
    const now = Date.now();
    const entry = loginFailures.get(key);
    if (!entry || now - entry.firstAttempt > LOGIN_WINDOW_MS) {
        loginFailures.set(key, { count: 1, firstAttempt: now, blockedUntil: 0 });
        return;
    }
    entry.count += 1;
    if (entry.count >= LOGIN_MAX_FAILURES) {
        entry.blockedUntil = now + LOGIN_WINDOW_MS;
    }
}

function clearLoginFailures(key) {
    loginFailures.delete(key);
}

module.exports = {
    DUMMY_HASH,
    hashPassword,
    verifyPassword,
    validateAdminCredentials,
    findAdminByUsername,
    createAdmin,
    ensureBootstrapAdmin,
    isSecureRequest,
    safeEqual,
    ensurePreAuthCsrf,
    clearPreAuthCsrf,
    assertPreAuthCsrf,
    assertSameOrigin,
    createSession,
    destroySessionByToken,
    cleanupExpiredSessions,
    getAuthContext,
    requireAuth,
    requireCsrf,
    hasRole,
    requireRole,
    checkLoginRateLimit,
    recordLoginFailure,
    clearLoginFailures,
    setSessionCookie,
    clearSessionCookie,
    parseCookiesFromRequest,
};
