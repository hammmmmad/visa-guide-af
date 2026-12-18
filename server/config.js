'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

/**
 * Minimal .env loader (no external dependency). Existing process.env values
 * always win, which keeps real secrets out of files when injected by hosting.
 */
function loadEnvFile(filePath) {
    if (!fs.existsSync(filePath)) return;
    const text = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
        if (!match) continue;
        const key = match[1];
        if (Object.prototype.hasOwnProperty.call(process.env, key)) continue;
        let value = match[2].trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            const quote = value[0];
            value = value.slice(1, -1);
            if (quote === '"') value = value.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t');
        } else {
            const commentAt = value.indexOf(' #');
            if (commentAt !== -1) value = value.slice(0, commentAt).trim();
        }
        process.env[key] = value;
    }
}

loadEnvFile(path.join(ROOT, '.env'));

function parseInteger(value, fallback) {
    const parsed = Number.parseInt(String(value ?? ''), 10);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function parseBoolean(value, fallback) {
    if (value == null || value === '') return fallback;
    const normalized = String(value).trim().toLowerCase();
    if (['1', 'true', 'yes', 'on'].includes(normalized)) return true;
    if (['0', 'false', 'no', 'off'].includes(normalized)) return false;
    return fallback;
}

function parseCookieSecure(value) {
    const normalized = String(value || 'auto').trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
    return 'auto';
}

const nodeEnv = process.env.NODE_ENV || 'development';
const port = parseInteger(process.env.PORT, 3000);
const maxUploadMb = Math.min(20, Math.max(1, parseInteger(process.env.MAX_UPLOAD_MB, 5)));
const sessionTtlHours = Math.min(24 * 30, Math.max(1, parseInteger(process.env.SESSION_TTL_HOURS, 12)));

const config = {
    root: ROOT,
    nodeEnv,
    isProduction: nodeEnv === 'production',
    host: process.env.HOST || '127.0.0.1',
    port: port > 0 && port <= 65535 ? port : 3000,
    publicBaseUrl: (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
    trustProxy: parseBoolean(process.env.TRUST_PROXY, false),

    databasePath: path.resolve(ROOT, process.env.DATABASE_PATH || 'data/visa-guide.db'),
    uploadsDir: path.join(ROOT, 'uploads'),
    seedDir: path.join(ROOT, 'seed'),
    adminDir: path.join(ROOT, 'admin'),

    maxUploadBytes: maxUploadMb * 1024 * 1024,
    allowedImageMimes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
    sessionTtlMs: sessionTtlHours * 3600 * 1000,
    cookieSecure: parseCookieSecure(process.env.COOKIE_SECURE),
    cookieName: 'vgaf_admin_session',
    preAuthCookieName: 'vgaf_csrf',

    adminUsername: (process.env.ADMIN_USERNAME || '').trim(),
    adminPassword: process.env.ADMIN_PASSWORD || '',
    adminRole: process.env.ADMIN_ROLE === 'editor' ? 'editor' : 'admin',

    // Server-side only. Never expose this value through an API or frontend file.
    externalApiToken: process.env.EXTERNAL_API_TOKEN || '',
};

module.exports = { config, loadEnvFile, parseInteger, parseBoolean };
