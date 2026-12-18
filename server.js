'use strict';

const { config } = require('./server/config');
const { openDatabase, seedDatabase, closeDatabase } = require('./server/db');
const { ensureBootstrapAdmin, cleanupExpiredSessions } = require('./server/auth');
const { createApp } = require('./server/app');

function start() {
    const db = openDatabase(config.databasePath);
    seedDatabase(db, config);

    const bootstrap = ensureBootstrapAdmin(db, config);
    if (bootstrap.created) {
        console.log(`[bootstrap] Created initial administrator "${bootstrap.admin.username}" (${bootstrap.admin.role}).`);
    } else if (bootstrap.reason === 'missing-env') {
        console.warn(`[bootstrap] ${bootstrap.message}`);
    }

    cleanupExpiredSessions(db);
    const cleanupTimer = setInterval(() => {
        try { cleanupExpiredSessions(db); } catch { /* ignore */ }
    }, 60 * 60 * 1000);
    cleanupTimer.unref();

    const server = createApp({ config, db });

    server.on('error', (error) => {
        if (error.code === 'EADDRINUSE') {
            console.error(`[server] Port ${config.port} is already in use.`);
        } else {
            console.error('[server] Failed to start:', error.message);
        }
        closeDatabase(db);
        process.exit(1);
    });

    server.listen(config.port, config.host, () => {
        const displayHost = config.host === '0.0.0.0' ? 'localhost' : config.host;
        console.log(`Visa Guide AF is running at http://${displayHost}:${config.port}`);
        console.log(`Admin panel:               http://${displayHost}:${config.port}/admin/`);
        if (config.externalApiToken) {
            console.log('External API token is configured (server-side only; never exposed to clients).');
        }
    });

    let shuttingDown = false;
    function shutdown(signal) {
        if (shuttingDown) return;
        shuttingDown = true;
        console.log(`\n[server] ${signal} received, shutting down...`);
        clearInterval(cleanupTimer);
        const forceExit = setTimeout(() => {
            closeDatabase(db);
            process.exit(1);
        }, 5000);
        forceExit.unref();
        server.close(() => {
            clearTimeout(forceExit);
            closeDatabase(db);
            process.exit(0);
        });
    }

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
