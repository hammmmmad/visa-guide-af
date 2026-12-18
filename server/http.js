'use strict';

const fs = require('node:fs');
const path = require('node:path');

class HttpError extends Error {
    constructor(status, message, details = null) {
        super(message);
        this.name = 'HttpError';
        this.status = status;
        this.details = details || null;
    }
}

const SECURITY_HEADERS = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function sendJson(res, status, payload, extraHeaders = {}) {
    if (res.headersSent) return;
    const body = Buffer.from(JSON.stringify(payload), 'utf8');
    res.writeHead(status, {
        ...SECURITY_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
        ...extraHeaders,
    });
    res.end(body);
}

function sendEmpty(res, status, extraHeaders = {}) {
    if (res.headersSent) return;
    res.writeHead(status, { ...SECURITY_HEADERS, ...extraHeaders });
    res.end();
}

function redirect(res, location, status = 302) {
    if (res.headersSent) return;
    res.writeHead(status, { ...SECURITY_HEADERS, Location: location });
    res.end();
}

function readBody(req, limitBytes) {
    return new Promise((resolve, reject) => {
        const declared = Number.parseInt(req.headers['content-length'] || '', 10);
        if (Number.isFinite(declared) && declared > limitBytes) {
            reject(new HttpError(413, 'Request body is too large.'));
            req.resume();
            return;
        }
        let size = 0;
        let settled = false;
        const chunks = [];
        const fail = (error) => {
            if (settled) return;
            settled = true;
            reject(error);
        };
        req.on('data', (chunk) => {
            if (settled) return;
            size += chunk.length;
            if (size > limitBytes) {
                chunks.length = 0;
                fail(new HttpError(413, 'Request body is too large.'));
                req.resume();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            if (settled) return;
            settled = true;
            resolve(Buffer.concat(chunks));
        });
        req.on('error', () => fail(new HttpError(400, 'Unable to read request body.')));
        req.on('aborted', () => fail(new HttpError(400, 'Request was aborted.')));
    });
}

async function readJson(req, limitBytes = 256 * 1024) {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (!contentType.includes('application/json')) {
        throw new HttpError(415, 'Content-Type must be application/json.');
    }
    const buffer = await readBody(req, limitBytes);
    if (!buffer.length) return {};
    let parsed;
    try {
        parsed = JSON.parse(buffer.toString('utf8'));
    } catch {
        throw new HttpError(400, 'Invalid JSON body.');
    }
    if (parsed === null || typeof parsed !== 'object') {
        throw new HttpError(400, 'JSON body must be an object.');
    }
    return parsed;
}

function parseCookies(header) {
    const cookies = {};
    if (!header) return cookies;
    for (const part of String(header).split(';')) {
        const index = part.indexOf('=');
        if (index === -1) continue;
        const name = part.slice(0, index).trim();
        if (!name) continue;
        let value = part.slice(index + 1).trim();
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        try {
            cookies[name] = decodeURIComponent(value);
        } catch {
            cookies[name] = value;
        }
    }
    return cookies;
}

function serializeCookie(name, value, {
    maxAgeSeconds = 0,
    path: cookiePath = '/',
    httpOnly = true,
    secure = false,
    sameSite = 'Strict',
} = {}) {
    const parts = [`${name}=${encodeURIComponent(value)}`, `Path=${cookiePath}`];
    parts.push(`Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`);
    if (maxAgeSeconds > 0) parts.push(`Expires=${new Date(Date.now() + maxAgeSeconds * 1000).toUTCString()}`);
    if (httpOnly) parts.push('HttpOnly');
    if (secure) parts.push('Secure');
    if (sameSite) parts.push(`SameSite=${sameSite}`);
    return parts.join('; ');
}

function appendSetCookie(res, cookie) {
    const current = res.getHeader('Set-Cookie');
    if (!current) {
        res.setHeader('Set-Cookie', [cookie]);
    } else if (Array.isArray(current)) {
        res.setHeader('Set-Cookie', [...current, cookie]);
    } else {
        res.setHeader('Set-Cookie', [String(current), cookie]);
    }
}

function parseMultipart(buffer, contentType) {
    const header = String(contentType || '');
    if (!header.toLowerCase().startsWith('multipart/form-data')) {
        throw new HttpError(415, 'Content-Type must be multipart/form-data.');
    }
    const match = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(header);
    const boundaryValue = (match && (match[1] || match[2]) || '').trim();
    if (!boundaryValue || boundaryValue.length > 100) {
        throw new HttpError(400, 'Missing multipart boundary.');
    }
    const delimiter = Buffer.from(`--${boundaryValue}`, 'utf8');
    const parts = [];
    let position = buffer.indexOf(delimiter);
    let guard = 0;

    while (position !== -1 && guard < 50) {
        guard += 1;
        let start = position + delimiter.length;
        if (buffer[start] === 0x2d && buffer[start + 1] === 0x2d) break; // closing boundary
        if (buffer[start] === 0x0d && buffer[start + 1] === 0x0a) start += 2;
        else if (buffer[start] === 0x0a) start += 1;

        const next = buffer.indexOf(delimiter, start);
        if (next === -1) break;

        let partEnd = next;
        if (partEnd >= 2 && buffer[partEnd - 2] === 0x0d && buffer[partEnd - 1] === 0x0a) partEnd -= 2;
        else if (partEnd >= 1 && buffer[partEnd - 1] === 0x0a) partEnd -= 1;

        const part = buffer.subarray(start, Math.max(start, partEnd));
        let headerEnd = part.indexOf('\r\n\r\n');
        let separatorLength = 4;
        if (headerEnd === -1) {
            headerEnd = part.indexOf('\n\n');
            separatorLength = 2;
        }
        if (headerEnd !== -1) {
            const headerText = part.subarray(0, headerEnd).toString('utf8');
            const headers = {};
            for (const line of headerText.split(/\r?\n/)) {
                const idx = line.indexOf(':');
                if (idx === -1) continue;
                headers[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
            }
            const disposition = headers['content-disposition'] || '';
            const nameMatch = /\bname="([^"]*)"/i.exec(disposition);
            const filenameMatch = /\bfilename="([^"]*)"/i.exec(disposition);
            let filename = filenameMatch ? filenameMatch[1] : null;
            if (filename != null) {
                filename = filename.replace(/\\/g, '/').split('/').pop() || 'upload';
            }
            parts.push({
                name: nameMatch ? nameMatch[1] : '',
                filename,
                contentType: (headers['content-type'] || '').split(';')[0].trim().toLowerCase(),
                data: part.subarray(headerEnd + separatorLength),
            });
        }
        position = next;
    }
    return parts;
}

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.pdf': 'application/pdf',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.otf': 'font/otf',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.apk': 'application/vnd.android.package-archive',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
};

const STATIC_EXTENSIONS = new Set(Object.keys(MIME_TYPES));

function serveStaticFile(req, res, filePath, { cacheControl = 'no-cache', headers = {} } = {}) {
    let stat;
    try {
        stat = fs.statSync(filePath);
    } catch {
        throw new HttpError(404, 'Not found.');
    }
    if (!stat.isFile()) throw new HttpError(404, 'Not found.');

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const baseHeaders = {
        ...SECURITY_HEADERS,
        'Content-Type': contentType,
        'Cache-Control': cacheControl,
        'Last-Modified': stat.mtime.toUTCString(),
        'Accept-Ranges': 'bytes',
        ...headers,
    };

    let start = 0;
    let end = stat.size - 1;
    let status = 200;
    const rangeHeader = req.headers.range;
    if (rangeHeader && /^bytes=/.test(rangeHeader)) {
        const rangeMatch = /^bytes=(\d*)-(\d*)$/.exec(String(rangeHeader).trim());
        if (!rangeMatch) {
            res.writeHead(416, { ...baseHeaders, 'Content-Range': `bytes */${stat.size}` });
            res.end();
            return;
        }
        const [, rawStart, rawEnd] = rangeMatch;
        if (rawStart === '' && rawEnd !== '') {
            const suffix = Number.parseInt(rawEnd, 10);
            start = Math.max(0, stat.size - suffix);
        } else {
            start = Number.parseInt(rawStart || '0', 10);
            if (rawEnd !== '') end = Math.min(end, Number.parseInt(rawEnd, 10));
        }
        if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stat.size) {
            res.writeHead(416, { ...baseHeaders, 'Content-Range': `bytes */${stat.size}` });
            res.end();
            return;
        }
        status = 206;
        baseHeaders['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    }

    baseHeaders['Content-Length'] = stat.size === 0 ? 0 : end - start + 1;
    res.writeHead(status, baseHeaders);
    if (req.method === 'HEAD' || stat.size === 0) {
        res.end();
        return;
    }
    const stream = fs.createReadStream(filePath, { start, end });
    stream.on('error', () => {
        if (!res.headersSent) {
            res.writeHead(500, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
        }
        res.end();
    });
    stream.pipe(res);
}

/**
 * Resolves a URL pathname against a base directory and blocks traversal,
 * hidden files, backslashes and null bytes.
 */
function resolveWithin(baseDir, relativePath) {
    const base = path.resolve(baseDir);
    const candidate = path.resolve(base, relativePath);
    if (candidate !== base && !candidate.startsWith(base + path.sep)) return null;
    return candidate;
}

function decodePathname(rawPathname) {
    let decoded;
    try {
        decoded = decodeURIComponent(rawPathname);
    } catch {
        throw new HttpError(400, 'Invalid URL.');
    }
    if (decoded.includes('\0') || decoded.includes('\\')) throw new HttpError(400, 'Invalid URL.');
    const segments = decoded.split('/').filter(Boolean);
    if (segments.some((segment) => segment === '..' || segment === '.' || segment.startsWith('.'))) {
        throw new HttpError(404, 'Not found.');
    }
    return { decoded, segments };
}

const STATIC_ROOT_DENY = new Set([
    'server.js',
    'package.json',
    'package-lock.json',
    'README.md',
    '.env',
    '.env.example',
    '.gitignore',
    'admin',
    'uploads',
    'server',
    'scripts',
    'seed',
    'data',
    'node_modules',
]);

function getClientIp(req, trustProxy = false) {
    if (trustProxy) {
        const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
        if (forwarded) return forwarded.slice(0, 64);
    }
    return String(req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

module.exports = {
    HttpError,
    SECURITY_HEADERS,
    MIME_TYPES,
    STATIC_EXTENSIONS,
    STATIC_ROOT_DENY,
    sendJson,
    sendEmpty,
    redirect,
    readBody,
    readJson,
    parseCookies,
    serializeCookie,
    appendSetCookie,
    parseMultipart,
    serveStaticFile,
    resolveWithin,
    decodePathname,
    getClientIp,
};
