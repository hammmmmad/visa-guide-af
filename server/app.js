'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const {
    HttpError,
    SECURITY_HEADERS,
    STATIC_EXTENSIONS,
    STATIC_ROOT_DENY,
    sendJson,
    redirect,
    serveStaticFile,
    resolveWithin,
    decodePathname,
} = require('./http');
const { createApiHandler } = require('./api');
const { isSafeUploadFilename } = require('./validation');

const ADMIN_CSP = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data: blob: https://kupggbtpgpggeqziajkh.supabase.co",
    "font-src 'self'",
    "connect-src 'self' https://kupggbtpgpggeqziajkh.supabase.co",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
].join('; ');

const UPLOAD_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

function sendText(res, status, message, extraHeaders = {}) {
    if (res.headersSent) {
        try { res.end(); } catch { /* ignore */ }
        return;
    }
    const body = Buffer.from(message, 'utf8');
    res.writeHead(status, {
        ...SECURITY_HEADERS,
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
        ...extraHeaders,
    });
    res.end(body);
}

function createApp({ config, db, logger = console }) {
    const apiHandler = createApiHandler({ db, config, logger });

    async function handleRequest(req, res) {
        let url;
        try {
            url = new URL(req.url, 'http://localhost');
        } catch {
            sendText(res, 400, 'Bad request.');
            return;
        }

        const method = String(req.method || 'GET').toUpperCase();
        const pathname = url.pathname;

        // API
        if (pathname === '/api' || pathname.startsWith('/api/')) {
            await apiHandler(req, res, url);
            return;
        }

        const isRead = method === 'GET' || method === 'HEAD';
        if (!isRead) {
            req.resume();
            sendText(res, 405, 'Method not allowed.', { Allow: 'GET, HEAD' });
            return;
        }

        // Admin panel (static SPA shell; all data is protected behind /api/admin)
        if (pathname === '/admin' || pathname === '/admin/') {
            if (pathname === '/admin') {
                redirect(res, '/admin/', 301);
                return;
            }
            const adminIndex = path.join(config.adminDir, 'index.html');
            if (!fs.existsSync(adminIndex)) throw new HttpError(404, 'Admin panel is not installed.');
            serveStaticFile(req, res, adminIndex, {
                cacheControl: 'no-cache',
                headers: {
                    'Content-Security-Policy': ADMIN_CSP,
                    'X-Frame-Options': 'DENY',
                },
            });
            return;
        }

        let decoded;
        let segments;
        try {
            ({ decoded, segments } = decodePathname(pathname));
        } catch (error) {
            if (error instanceof HttpError) {
                sendText(res, error.status, error.message);
                return;
            }
            throw error;
        }

        if (segments[0] === 'admin') {
            if (segments.length < 2) throw new HttpError(404, 'Not found.');
            const relative = segments.slice(1).join('/');
            const filePath = resolveWithin(config.adminDir, relative);
            if (!filePath || !fs.existsSync(filePath)) throw new HttpError(404, 'Not found.');
            const ext = path.extname(filePath).toLowerCase();
            if (!['.html', '.css', '.js', '.svg', '.png', '.ico'].includes(ext)) throw new HttpError(404, 'Not found.');
            serveStaticFile(req, res, filePath, {
                cacheControl: 'no-cache',
                headers: ext === '.html' ? { 'Content-Security-Policy': ADMIN_CSP, 'X-Frame-Options': 'DENY' } : {},
            });
            return;
        }

        // Uploaded images
        if (segments[0] === 'uploads') {
            if (segments.length !== 2) throw new HttpError(404, 'Not found.');
            const filename = segments[1];
            if (!isSafeUploadFilename(filename)) throw new HttpError(404, 'Not found.');
            if (!UPLOAD_EXTENSIONS.has(path.extname(filename).toLowerCase())) throw new HttpError(404, 'Not found.');
            const filePath = resolveWithin(config.uploadsDir, filename);
            if (!filePath || !fs.existsSync(filePath)) throw new HttpError(404, 'Not found.');
            serveStaticFile(req, res, filePath, {
                cacheControl: 'public, max-age=604800',
                headers: { 'Content-Disposition': 'inline' },
            });
            return;
        }

        // Existing static website (GitHub Pages compatible files)
        if (segments.length === 0) {
            const indexPath = path.join(config.root, 'index.html');
            if (!fs.existsSync(indexPath)) throw new HttpError(404, 'Not found.');
            serveStaticFile(req, res, indexPath, { cacheControl: 'no-cache' });
            return;
        }
        if (STATIC_ROOT_DENY.has(segments[0])) throw new HttpError(404, 'Not found.');
        const ext = path.extname(segments[segments.length - 1]).toLowerCase();
        if (!STATIC_EXTENSIONS.has(ext)) throw new HttpError(404, 'Not found.');
        const filePath = resolveWithin(config.root, decoded.replace(/^\/+/, ''));
        if (!filePath || !fs.existsSync(filePath)) throw new HttpError(404, 'Not found.');
        const cacheControl = ['.html', '.css', '.js'].includes(ext) ? 'no-cache' : 'public, max-age=86400';
        serveStaticFile(req, res, filePath, { cacheControl });
    }

    const server = http.createServer((req, res) => {
        handleRequest(req, res).catch((error) => {
            if (error instanceof HttpError) {
                if (!res.headersSent) {
                    sendText(res, error.status, error.message);
                } else {
                    try { res.end(); } catch { /* ignore */ }
                }
                if (req.readableEnded === false) req.resume();
                return;
            }
            logger.error?.('[server] request failed:', error && error.stack ? error.stack : error);
            if (!res.headersSent) {
                sendText(res, 500, 'Internal server error.');
            } else {
                try { res.end(); } catch { /* ignore */ }
            }
            if (req.readableEnded === false) req.resume();
        });
    });

    server.headersTimeout = 25_000;
    server.requestTimeout = 120_000;
    server.keepAliveTimeout = 5_000;
    return server;
}

module.exports = { createApp, ADMIN_CSP };
