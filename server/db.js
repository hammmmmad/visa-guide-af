'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { DEFAULT_CATEGORIES, SAMPLE_NEWS } = require('./seed-data');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS administrators (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id INTEGER NOT NULL REFERENCES administrators(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    csrf_token TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    ip TEXT,
    user_agent TEXT
);

CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    name_fa TEXT NOT NULL DEFAULT '',
    name_ps TEXT NOT NULL DEFAULT '',
    name_en TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    cover_image TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    primary_language TEXT NOT NULL DEFAULT 'fa' CHECK (primary_language IN ('fa', 'ps', 'en')),
    published_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS news_translations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    news_id INTEGER NOT NULL REFERENCES news(id) ON DELETE CASCADE,
    language TEXT NOT NULL CHECK (language IN ('fa', 'ps', 'en')),
    title TEXT NOT NULL,
    short_description TEXT NOT NULL,
    full_content TEXT NOT NULL,
    source_name TEXT NOT NULL DEFAULT '',
    source_url TEXT NOT NULL DEFAULT '',
    UNIQUE (news_id, language)
);

CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_news_status_published ON news (status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_category ON news (category_id);
CREATE INDEX IF NOT EXISTS idx_news_updated ON news (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_translations_news ON news_translations (news_id);
CREATE INDEX IF NOT EXISTS idx_sessions_admin ON admin_sessions (admin_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON admin_sessions (expires_at);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories (slug);
`;

function openDatabase(databasePath) {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    const db = new DatabaseSync(databasePath);
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA busy_timeout = 5000;');
    db.exec(SCHEMA);
    return db;
}

function getMeta(db, key) {
    const row = db.prepare('SELECT value FROM app_meta WHERE key = ?').get(key);
    return row ? row.value : null;
}

function setMeta(db, key, value) {
    db.prepare('INSERT INTO app_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
        .run(key, String(value));
}

function insertNewsWithTranslations(db, item, categoryId) {
    const now = new Date().toISOString();
    const info = db.prepare(`
        INSERT INTO news (slug, category_id, cover_image, status, primary_language, published_at, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        item.slug,
        categoryId,
        item.coverImage,
        item.status,
        item.primaryLanguage,
        item.publishedAt || null,
        item.createdAt || now,
        item.updatedAt || now,
    );
    const newsId = Number(info.lastInsertRowid);
    const insertTranslation = db.prepare(`
        INSERT INTO news_translations (news_id, language, title, short_description, full_content, source_name, source_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const [language, translation] of Object.entries(item.translations || {})) {
        insertTranslation.run(
            newsId,
            language,
            translation.title,
            translation.shortDescription,
            translation.fullContent,
            translation.sourceName || '',
            translation.sourceUrl || '',
        );
    }
    return newsId;
}

function seedDatabase(db, config, logger = console) {
    fs.mkdirSync(config.uploadsDir, { recursive: true });

    const seedCoverSource = path.join(config.seedDir, 'sample-news-cover.png');
    const seedCoverTarget = path.join(config.uploadsDir, 'sample-news-cover.png');
    let sampleCover = '/uploads/sample-news-cover.png';
    try {
        if (fs.existsSync(seedCoverSource) && !fs.existsSync(seedCoverTarget)) {
            fs.copyFileSync(seedCoverSource, seedCoverTarget);
        }
        if (!fs.existsSync(seedCoverTarget)) {
            sampleCover = '/images/news.png';
        }
    } catch (error) {
        sampleCover = '/images/news.png';
        logger.warn?.(`Could not copy sample cover image: ${error.message}`);
    }

    if (getMeta(db, 'seeded') === '1') return;

    db.exec('BEGIN IMMEDIATE');
    try {
        const categoryIds = new Map();
        if (Number(db.prepare('SELECT COUNT(*) AS count FROM categories').get().count) === 0) {
            const insertCategory = db.prepare(`
                INSERT INTO categories (name, slug, name_fa, name_ps, name_en, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            `);
            const createdAt = new Date().toISOString();
            for (const category of DEFAULT_CATEGORIES) {
                const result = insertCategory.run(
                    category.name,
                    category.slug,
                    category.nameFa,
                    category.namePs,
                    category.nameEn,
                    createdAt,
                );
                categoryIds.set(category.slug, Number(result.lastInsertRowid));
            }
        }
        if (Number(db.prepare('SELECT COUNT(*) AS count FROM news').get().count) === 0) {
            let categoryId = categoryIds.get(SAMPLE_NEWS.categorySlug);
            if (!categoryId) {
                const row = db.prepare('SELECT id FROM categories WHERE slug = ?').get(SAMPLE_NEWS.categorySlug);
                categoryId = row ? Number(row.id) : null;
            }
            insertNewsWithTranslations(db, {
                ...SAMPLE_NEWS,
                coverImage: sampleCover,
            }, categoryId);
        }
        setMeta(db, 'seeded', '1');
        db.exec('COMMIT');
    } catch (error) {
        db.exec('ROLLBACK');
        throw error;
    }
}

function closeDatabase(db) {
    try {
        db.close();
    } catch {
        // ignore close errors during shutdown
    }
}

module.exports = {
    openDatabase,
    seedDatabase,
    getMeta,
    setMeta,
    insertNewsWithTranslations,
    closeDatabase,
};
