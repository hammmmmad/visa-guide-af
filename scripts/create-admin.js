#!/usr/bin/env node
'use strict';

/**
 * Create an administrator account.
 *
 * Usage:
 *   node scripts/create-admin.js <username> <password> [admin|editor]
 *
 * The password is an argument for convenience in local/server setup. Prefer
 * running this over SSH and clear your shell history if needed. The password is
 * never printed or written to logs; only a scrypt hash is stored in SQLite.
 */

const { config } = require('../server/config');
const { openDatabase, closeDatabase } = require('../server/db');
const { createAdmin, validateAdminCredentials } = require('../server/auth');

const [, , username, password, roleArg] = process.argv;

if (!username || !password) {
    console.error('Usage: node scripts/create-admin.js <username> <password> [admin|editor]');
    console.error('Password: 10-128 characters, including at least one letter and one number.');
    process.exit(1);
}

const role = roleArg === 'editor' ? 'editor' : 'admin';
const validationError = validateAdminCredentials(username, password);
if (validationError) {
    console.error(`Error: ${validationError}`);
    process.exit(1);
}

const db = openDatabase(config.databasePath);
try {
    const admin = createAdmin(db, { username, password, role });
    console.log(`Administrator "${admin.username}" created with role "${admin.role}" (id ${admin.id}).`);
} catch (error) {
    console.error(`Error: ${error.code === 'ADMIN_EXISTS' ? 'That username already exists.' : error.message}`);
    process.exitCode = 1;
} finally {
    closeDatabase(db);
}
