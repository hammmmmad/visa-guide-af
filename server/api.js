'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const {
    HttpError,
    sendJson,
    sendEmpty,
    readBody,
    readJson,
    parseMultipart,
    getClientIp,
} = require('./http');
const auth = require('./auth');
const {
    LANGUAGES,
    LANGUAGE_LABELS,
    cleanText,
    isValidHttpUrl,
    isSafeUploadFilename,
    isSafeCoverImage,
    validateNewsPayload,
    validateCategoryPayload,
    splitParagraphs,
    detectImage,
} = require('./validation');

const NEWS_SELECT = `
    SELECT
        n.*,
        c.slug AS category_slug,
        c.name AS category_name,
        c.name_fa AS category_name_fa,
        c.name_ps AS category_name_ps,
        c.name_en AS category_name_en
    FROM news n
    LEFT JOIN categories c ON c.id = n.category_id
`;

/* ==========================================================================
   Shared serializers and lookups
   ========================================================================== */

function parsePositiveInt(value, fallback = null) {
    const text = String(value ?? '');
    if (!/^\d+$/.test(text)) return fallback;
    const number = Number.parseInt(text, 10);
    return Number.isSafeInteger(number) && number > 0 ? number : fallback;
}

function parseRouteId(value, label = 'Article') {
    const id = parsePositiveInt(value, null);
    if (!id) throw new HttpError(404, `${label} not found.`);
    return id;
}

function getTranslationsMap(db, ids) {
    const map = new Map();
    const uniqueIds = [...new Set(ids.map(Number).filter((id) => Number.isInteger(id) && id > 0))];
    if (!uniqueIds.length) return map;
    const placeholders = uniqueIds.map(() => '?').join(',');
    const rows = db.prepare(`
        SELECT news_id, language, title, short_description, full_content, source_name, source_url
        FROM news_translations
        WHERE news_id IN (${placeholders})
    `).all(...uniqueIds);
    for (const row of rows) {
        const newsId = Number(row.news_id);
        if (!map.has(newsId)) map.set(newsId, {});
        map.get(newsId)[row.language] = row;
    }
    return map;
}

function pickTranslation(translations, preferredLang, primaryLanguage, { requireTitle = true } = {}) {
    const order = [...new Set([preferredLang, primaryLanguage, 'en', 'fa', 'ps'].filter(Boolean))];
    for (const lang of order) {
        const item = translations?.[lang];
        if (item && (!requireTitle || item.title)) return item;
    }
    if (translations) {
        for (const lang of LANGUAGES) {
            if (translations[lang]?.title) return translations[lang];
        }
    }
    return null;
}

function categoryColumnName(lang) {
    if (lang === 'fa') return 'name_fa';
    if (lang === 'ps') return 'name_ps';
    if (lang === 'en') return 'name_en';
    return 'name';
}

function categoryNameFromObject(category, lang) {
    if (!category) return '';
    const column = categoryColumnName(lang);
    return category[column] || category.name_en || category.name || category.name_fa || category.name_ps || '';
}

function categoryNameFromNewsRow(row, lang) {
    const mapping = {
        fa: row.category_name_fa,
        ps: row.category_name_ps,
        en: row.category_name_en,
    };
    return mapping[lang || 'fa'] || row.category_name_en || row.category_name || row.category_name_fa || row.category_name_ps || '';
}

function publicCategoryFromNewsRow(row, lang) {
    if (!row.category_id) return null;
    return {
        id: Number(row.category_id),
        slug: row.category_slug || '',
        name: categoryNameFromNewsRow(row, lang),
    };
}

function serializePublicNews(row, transMap, lang) {
    const translations = transMap.get(Number(row.id)) || {};
    const translation = pickTranslation(translations, lang, row.primary_language);
    if (!translation) return null;
    const sourceUrl = isValidHttpUrl(translation.source_url) ? translation.source_url : '';
    const item = {
        id: Number(row.id),
        slug: row.slug,
        title: translation.title,
        excerpt: translation.short_description,
        content: splitParagraphs(translation.full_content),
        coverImage: row.cover_image || '/images/news.png',
        category: publicCategoryFromNewsRow(row, lang),
        publishedAt: row.published_at,
        language: lang,
        sourceName: translation.source_name || '',
        sourceUrl,
    };
    return item;
}

function resolveCategoryId(db, categoryId) {
    if (!categoryId) return null;
    const row = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
    return row ? Number(row.id) : null;
}

function loadCategory(db, categoryId) {
    if (!categoryId) return null;
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(categoryId) || null;
}

function loadNewsArticle(db, id) {
    const row = db.prepare(`${NEWS_SELECT} WHERE n.id = ?`).get(id);
    if (!row) return null;
    const translations = getTranslationsMap(db, [row.id]);
    return { row, translations: translations.get(Number(row.id)) || {}, translationMap: translations };
}

function serializeAdminNews(row, transMap) {
    const map = transMap.get(Number(row.id)) || {};
    const translations = {};
    for (const lang of LANGUAGES) {
        const t = map[lang];
        translations[lang] = {
            title: t?.title || '',
            shortDescription: t?.short_description || '',
            fullContent: t?.full_content || '',
            sourceName: t?.source_name || '',
            sourceUrl: t?.source_url || '',
        };
    }
    const category = row.category_id
        ? { id: Number(row.category_id), slug: row.category_slug || '', name: row.category_name || '' }
        : null;
    return {
        id: Number(row.id),
        slug: row.slug,
        status: row.status,
        primaryLanguage: row.primary_language,
        categoryId: row.category_id ? Number(row.category_id) : null,
        category,
        coverImage: row.cover_image || '',
        publishedAt: row.published_at || '',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        translations,
        availableLanguages: LANGUAGES.filter((lang) => Boolean(map[lang]?.title)),
    };
}

function adminNewsTitle(row, transMap) {
    const map = transMap.get(Number(row.id)) || {};
    const translation = pickTranslation(map, 'en', row.primary_language);
    return translation?.title || 'Untitled draft';
}

function serializeAdminSummary(row, transMap) {
    const map = transMap.get(Number(row.id)) || {};
    return {
        id: Number(row.id),
        slug: row.slug,
        title: adminNewsTitle(row, transMap),
        status: row.status,
        primaryLanguage: row.primary_language,
        categoryId: row.category_id ? Number(row.category_id) : null,
        category: row.category_id
            ? { id: Number(row.category_id), slug: row.category_slug || '', name: row.category_name || '' }
            : null,
        coverImage: row.cover_image || '',
        publishedAt: row.published_at || '',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        availableLanguages: LANGUAGES.filter((lang) => Boolean(map[lang]?.title)),
    };
}

function articleRowToPayload(row, translationMap) {
    const map = translationMap || {};
    const translations = {};
    for (const lang of LANGUAGES) {
        const t = map[lang];
        translations[lang] = {
            title: t?.title || '',
            shortDescription: t?.short_description || '',
            fullContent: t?.full_content || '',
            sourceName: t?.source_name || '',
            sourceUrl: t?.source_url || '',
        };
    }
    return {
        slug: row.slug,
        categoryId: row.category_id,
        coverImage: row.cover_image,
        primaryLanguage: row.primary_language,
        publishedAt: row.published_at,
        translations,
    };
}

function coverFileExists(config, coverImage) {
    if (!coverImage || !isSafeCoverImage(coverImage)) return false;
    const filename = coverImage.slice('/uploads/'.length);
    if (!isSafeUploadFilename(filename)) return false;
    try {
        return fs.statSync(path.join(config.uploadsDir, filename)).isFile();
    } catch {
        return false;
    }
}

function withTransaction(db, fn) {
    db.exec('BEGIN IMMEDIATE');
    try {
        const result = fn();
        db.exec('COMMIT');
        return result;
    } catch (error) {
        try { db.exec('ROLLBACK'); } catch { /* ignore */ }
        throw error;
    }
}

/* ==========================================================================
   Public API
   ========================================================================== */

function getPublicCategories(db, lang, { onlyWithPublished = false } = {}) {
    const rows = db.prepare(`
        SELECT c.*,
            (SELECT COUNT(*) FROM news n WHERE n.category_id = c.id AND n.status = 'published') AS published_count
        FROM categories c
        ORDER BY c.name COLLATE NOCASE ASC
    `).all();
    return rows
        .map((row) => ({
            id: Number(row.id),
            slug: row.slug,
            name: categoryNameFromObject(row, lang),
            count: Number(row.published_count || 0),
        }))
        .filter((category) => !onlyWithPublished || category.count > 0);
}

function handlePublicNewsList(db, url, res) {
    const lang = LANGUAGES.includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'fa';
    const page = parsePositiveInt(url.searchParams.get('page'), 1) || 1;
    const requestedLimit = parsePositiveInt(url.searchParams.get('limit'), 6) || 6;
    const limit = Math.min(24, Math.max(1, requestedLimit));
    const categorySlug = (url.searchParams.get('category') || '').trim();

    if (categorySlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(categorySlug)) {
        throw new HttpError(400, 'Invalid category filter.');
    }

    const where = ["n.status = 'published'", 'n.published_at IS NOT NULL'];
    const params = [];
    if (categorySlug) {
        where.push('c.slug = ?');
        params.push(categorySlug);
    }
    const whereSql = where.join(' AND ');
    const totalRow = db.prepare(`
        SELECT COUNT(*) AS count
        FROM news n
        LEFT JOIN categories c ON c.id = n.category_id
        WHERE ${whereSql}
    `).get(...params);
    const total = Number(totalRow.count || 0);
    const rows = db.prepare(`
        ${NEWS_SELECT}
        WHERE ${whereSql}
        ORDER BY n.published_at DESC, n.id DESC
        LIMIT ? OFFSET ?
    `).all(...params, limit, (page - 1) * limit);
    const translations = getTranslationsMap(db, rows.map((row) => row.id));
    const items = rows
        .map((row) => serializePublicNews(row, translations, lang))
        .filter(Boolean);
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    sendJson(res, 200, {
        items,
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasMore: page * limit < total,
        },
        categories: getPublicCategories(db, lang, { onlyWithPublished: true }),
        language: lang,
    });
}

function handlePublicNewsDetail(db, slug, res) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new HttpError(404, 'Article not found.');
    const row = db.prepare(`${NEWS_SELECT} WHERE n.slug = ? AND n.status = 'published'`).get(slug);
    if (!row) throw new HttpError(404, 'Article not found.');
    const lang = 'fa';
    const translations = getTranslationsMap(db, [row.id]);
    const item = serializePublicNews(row, translations, lang);
    if (!item) throw new HttpError(404, 'Article not found.');
    sendJson(res, 200, { item });
}

/* ==========================================================================
   Admin authentication
   ========================================================================== */

async function handleAdminSession(req, res, db, config) {
    const context = auth.getAuthContext(req, db, config);
    if (context) {
        sendJson(res, 200, {
            authenticated: true,
            user: context.admin,
            csrfToken: context.csrfToken,
            expiresAt: context.expiresAt,
        });
        return;
    }
    const preAuthCsrfToken = auth.ensurePreAuthCsrf(req, res, config);
    sendJson(res, 200, { authenticated: false, preAuthCsrfToken });
}

async function handleAdminLogin(req, res, db, config) {
    auth.assertSameOrigin(req, config);
    auth.assertPreAuthCsrf(req, config);
    const body = await readJson(req, 8 * 1024);
    const username = cleanText(body.username).slice(0, 64);
    const password = typeof body.password === 'string' ? body.password : '';
    const ip = getClientIp(req, config.trustProxy);
    const rateKey = `${ip}|${username.toLowerCase()}`;
    auth.checkLoginRateLimit(rateKey);

    const admin = auth.findAdminByUsername(db, username);
    const passwordMatches = auth.verifyPassword(password, admin ? admin.password_hash : auth.DUMMY_HASH);
    if (!admin || !passwordMatches) {
        auth.recordLoginFailure(rateKey);
        throw new HttpError(401, 'Invalid username or password.');
    }

    auth.clearLoginFailures(rateKey);
    auth.cleanupExpiredSessions(db);
    const session = auth.createSession(db, admin.id, config, req);
    auth.setSessionCookie(res, req, config, session.token, config.sessionTtlMs);
    auth.clearPreAuthCsrf(res, req, config);
    sendJson(res, 200, {
        user: { id: Number(admin.id), username: admin.username, role: admin.role },
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt,
    });
}

function handleAdminLogout(req, res, db, config) {
    const context = auth.requireAuth(req, db, config);
    auth.requireCsrf(req, context);
    auth.destroySessionByToken(db, context.token);
    auth.clearSessionCookie(res, req, config);
    sendJson(res, 200, { ok: true });
}

/* ==========================================================================
   Admin dashboard
   ========================================================================== */

function handleAdminDashboard(req, res, db, config) {
    const published = Number(db.prepare("SELECT COUNT(*) AS count FROM news WHERE status = 'published'").get().count || 0);
    const drafts = Number(db.prepare("SELECT COUNT(*) AS count FROM news WHERE status = 'draft'").get().count || 0);
    const categories = Number(db.prepare('SELECT COUNT(*) AS count FROM categories').get().count || 0);
    const images = listImageFiles(db, config).length;

    const recentRows = db.prepare(`
        ${NEWS_SELECT}
        WHERE n.status = 'published'
        ORDER BY n.published_at DESC, n.id DESC
        LIMIT 5
    `).all();
    const translations = getTranslationsMap(db, recentRows.map((row) => row.id));
    const recentPublished = recentRows.map((row) => serializeAdminSummary(row, translations));

    sendJson(res, 200, {
        stats: { published, drafts, categories, images, total: published + drafts },
        recentPublished,
    });
}

/* ==========================================================================
   Admin news CRUD
   ========================================================================== */

function prepareNewsData(db, config, rawPayload, { mode, existingRow = null }) {
    const validation = validateNewsPayload(rawPayload, { mode });
    const { errors, data } = validation;
    const rawSlug = cleanText(rawPayload?.slug).toLowerCase();
    const slugWasProvided = Boolean(rawSlug);

    if (data.categoryId) {
        if (!resolveCategoryId(db, data.categoryId)) {
            errors.categoryId = 'Selected category does not exist.';
        }
    }
    if (data.coverImage && !coverFileExists(config, data.coverImage)) {
        errors.coverImage = 'Cover image file was not found. Upload it again.';
    }

    if (existingRow && !slugWasProvided) {
        data.slug = existingRow.slug;
    }

    if (data.slug && !errors.slug) {
        const conflict = existingRow
            ? db.prepare('SELECT id FROM news WHERE slug = ? AND id <> ?').get(data.slug, existingRow.id)
            : db.prepare('SELECT id FROM news WHERE slug = ?').get(data.slug);
        if (conflict) {
            if (slugWasProvided || existingRow) {
                errors.slug = 'This slug is already in use. Choose another one.';
            } else {
                data.slug = makeUniqueNewsSlug(db, data.slug, existingRow?.id);
            }
        }
    }

    if (Object.keys(errors).length) {
        const message = mode === 'published'
            ? 'Please complete all required fields before publishing.'
            : 'Please fix the highlighted fields.';
        throw new HttpError(422, message, errors);
    }
    return data;
}

function makeUniqueNewsSlug(db, desiredSlug, excludeId = null) {
    const base = String(desiredSlug || 'news').slice(0, 100).replace(/-+$/g, '') || 'news';
    let candidate = base;
    let counter = 2;
    while (true) {
        const conflict = excludeId
            ? db.prepare('SELECT id FROM news WHERE slug = ? AND id <> ?').get(candidate, excludeId)
            : db.prepare('SELECT id FROM news WHERE slug = ?').get(candidate);
        if (!conflict) return candidate;
        candidate = `${base}-${counter}`;
        counter += 1;
    }
}

function persistNews(db, data, { existingRow = null } = {}) {
    const now = new Date().toISOString();
    return withTransaction(db, () => {
        let newsId;
        if (existingRow) {
            newsId = Number(existingRow.id);
            db.prepare(`
                UPDATE news
                SET slug = ?, category_id = ?, cover_image = ?, status = ?, primary_language = ?,
                    published_at = ?, updated_at = ?
                WHERE id = ?
            `).run(
                data.slug,
                data.categoryId,
                data.coverImage,
                data.status,
                data.primaryLanguage,
                data.publishedAt || null,
                now,
                newsId,
            );
            db.prepare('DELETE FROM news_translations WHERE news_id = ?').run(newsId);
        } else {
            const info = db.prepare(`
                INSERT INTO news (slug, category_id, cover_image, status, primary_language, published_at, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                data.slug,
                data.categoryId,
                data.coverImage,
                data.status,
                data.primaryLanguage,
                data.publishedAt || null,
                now,
                now,
            );
            newsId = Number(info.lastInsertRowid);
        }

        const insertTranslation = db.prepare(`
            INSERT INTO news_translations (news_id, language, title, short_description, full_content, source_name, source_url)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        for (const lang of LANGUAGES) {
            const translation = data.translations[lang];
            if (!translation) continue;
            insertTranslation.run(
                newsId,
                lang,
                translation.title,
                translation.shortDescription,
                translation.fullContent,
                translation.sourceName || '',
                translation.sourceUrl || '',
            );
        }
        return newsId;
    });
}

async function handleAdminCreateNews(req, res, db, config) {
    const body = await readJson(req, 512 * 1024);
    const mode = body.status === 'published' ? 'published' : 'draft';
    const data = prepareNewsData(db, config, body, { mode });
    const newsId = persistNews(db, data);
    const article = loadNewsArticle(db, newsId);
    sendJson(res, 201, { article: serializeAdminNews(article.row, article.translationMap) });
}

async function handleAdminUpdateNews(req, res, db, config, id) {
    const existing = loadNewsArticle(db, id);
    if (!existing) throw new HttpError(404, 'Article not found.');
    const body = await readJson(req, 512 * 1024);
    const requestedMode = body.status === 'published' || body.status === 'draft'
        ? body.status
        : existing.row.status;
    const mode = requestedMode === 'published' ? 'published' : 'draft';
    const mergedPayload = {
        ...body,
        slug: body.slug !== undefined ? body.slug : existing.row.slug,
        categoryId: body.categoryId !== undefined ? body.categoryId : existing.row.category_id,
        coverImage: body.coverImage !== undefined ? body.coverImage : existing.row.cover_image,
        primaryLanguage: body.primaryLanguage || existing.row.primary_language,
        publishedAt: body.publishedAt !== undefined ? body.publishedAt : existing.row.published_at,
    };
    const data = prepareNewsData(db, config, mergedPayload, { mode, existingRow: existing.row });
    persistNews(db, data, { existingRow: existing.row });
    const article = loadNewsArticle(db, id);
    sendJson(res, 200, { article: serializeAdminNews(article.row, article.translationMap) });
}

function handleAdminDeleteNews(req, res, db, id) {
    const existing = db.prepare('SELECT id FROM news WHERE id = ?').get(id);
    if (!existing) throw new HttpError(404, 'Article not found.');
    db.prepare('DELETE FROM news WHERE id = ?').run(id);
    sendJson(res, 200, { ok: true, id });
}

function changeNewsStatus(db, config, article, nextStatus, extra = {}) {
    const mode = nextStatus === 'published' ? 'published' : 'draft';
    const payload = {
        ...articleRowToPayload(article.row, article.translations),
        ...extra,
    };
    if (mode === 'published' && !payload.publishedAt) {
        payload.publishedAt = new Date().toISOString();
    }
    const data = prepareNewsData(db, config, payload, { mode, existingRow: article.row });
    persistNews(db, data, { existingRow: article.row });
    return loadNewsArticle(db, article.row.id);
}

async function handleAdminPublishNews(req, res, db, config, id) {
    const article = loadNewsArticle(db, id);
    if (!article) throw new HttpError(404, 'Article not found.');
    let body = {};
    const contentLength = Number.parseInt(req.headers['content-length'] || '0', 10);
    if (contentLength > 0) body = await readJson(req, 16 * 1024);
    const extra = body && body.publishedAt ? { publishedAt: body.publishedAt } : {};
    changeNewsStatus(db, config, article, 'published', extra);
    const updated = loadNewsArticle(db, id);
    sendJson(res, 200, { article: serializeAdminNews(updated.row, updated.translationMap) });
}

function handleAdminUnpublishNews(req, res, db, config, id) {
    const article = loadNewsArticle(db, id);
    if (!article) throw new HttpError(404, 'Article not found.');
    changeNewsStatus(db, config, article, 'draft');
    const updated = loadNewsArticle(db, id);
    sendJson(res, 200, { article: serializeAdminNews(updated.row, updated.translationMap) });
}

function buildPreview(db, payload, lang) {
    const raw = payload && typeof payload === 'object' ? payload : {};
    const requestedLang = LANGUAGES.includes(lang) ? lang : 'fa';
    const primaryLanguage = LANGUAGES.includes(raw.primaryLanguage) ? raw.primaryLanguage : 'fa';
    const rawTranslations = raw.translations && typeof raw.translations === 'object' ? raw.translations : {};
    const cleaned = {};
    for (const language of LANGUAGES) {
        const source = rawTranslations[language] && typeof rawTranslations[language] === 'object'
            ? rawTranslations[language]
            : {};
        cleaned[language] = {
            title: cleanText(source.title),
            shortDescription: cleanText(source.shortDescription),
            fullContent: cleanText(source.fullContent, { multiline: true }),
            sourceName: cleanText(source.sourceName),
            sourceUrl: cleanText(source.sourceUrl),
        };
    }
    const order = [...new Set([requestedLang, primaryLanguage, 'en', 'fa', 'ps'])];
    let chosen = null;
    for (const language of order) {
        const candidate = cleaned[language];
        if (candidate.title || candidate.fullContent || candidate.shortDescription) {
            chosen = candidate;
            break;
        }
    }
    chosen = chosen || { title: '', shortDescription: '', fullContent: '', sourceName: '', sourceUrl: '' };

    let category = null;
    const categoryId = parsePositiveInt(raw.categoryId, null);
    if (categoryId) {
        const cat = loadCategory(db, categoryId);
        if (cat) category = { id: Number(cat.id), slug: cat.slug, name: categoryNameFromObject(cat, requestedLang) };
    }

    const date = raw.publishedAt ? new Date(raw.publishedAt) : new Date();
    const publishedAt = Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
    const coverImage = isSafeCoverImage(cleanText(raw.coverImage)) ? cleanText(raw.coverImage) : '';
    const sourceUrl = isValidHttpUrl(chosen.sourceUrl) ? chosen.sourceUrl : '';

    return {
        id: 'preview',
        isPreview: true,
        language: requestedLang,
        title: chosen.title || 'Untitled article',
        excerpt: chosen.shortDescription || '',
        content: splitParagraphs(chosen.fullContent),
        coverImage,
        category,
        publishedAt,
        sourceName: chosen.sourceName || '',
        sourceUrl,
    };
}

async function handleAdminPreviewNews(req, res, db, url) {
    const body = await readJson(req, 512 * 1024);
    const lang = LANGUAGES.includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'fa';
    sendJson(res, 200, { preview: buildPreview(db, body, lang) });
}

function handleAdminNewsList(req, res, db, url) {
    const status = url.searchParams.get('status') || '';
    const category = url.searchParams.get('category') || '';
    const search = cleanText(url.searchParams.get('search')).slice(0, 100);
    const page = parsePositiveInt(url.searchParams.get('page'), 1) || 1;
    const limit = Math.min(100, Math.max(1, parsePositiveInt(url.searchParams.get('limit'), 20) || 20));

    const where = ['1 = 1'];
    const params = [];
    if (status === 'draft' || status === 'published') {
        where.push('n.status = ?');
        params.push(status);
    }
    if (category) {
        if (/^\d+$/.test(category)) {
            where.push('n.category_id = ?');
            params.push(Number(category));
        } else if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)) {
            where.push('c.slug = ?');
            params.push(category);
        }
    }
    if (search) {
        where.push(`(
            n.slug LIKE ? ESCAPE '\\'
            OR EXISTS (
                SELECT 1 FROM news_translations t
                WHERE t.news_id = n.id
                  AND (t.title LIKE ? ESCAPE '\\' OR t.short_description LIKE ? ESCAPE '\\')
            )
        )`);
        const escaped = search.replace(/[\\%_]/g, (char) => `\\${char}`);
        const pattern = `%${escaped}%`;
        params.push(pattern, pattern, pattern);
    }
    const whereSql = where.join(' AND ');
    const total = Number(db.prepare(`
        SELECT COUNT(*) AS count
        FROM news n
        LEFT JOIN categories c ON c.id = n.category_id
        WHERE ${whereSql}
    `).get(...params).count || 0);

    const rows = db.prepare(`
        ${NEWS_SELECT}
        WHERE ${whereSql}
        ORDER BY CASE n.status WHEN 'draft' THEN 0 ELSE 1 END,
                 COALESCE(n.updated_at, n.created_at) DESC, n.id DESC
        LIMIT ? OFFSET ?
    `).all(...params, limit, (page - 1) * limit);
    const translations = getTranslationsMap(db, rows.map((row) => row.id));
    const items = rows.map((row) => serializeAdminSummary(row, translations));
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    sendJson(res, 200, {
        items,
        pagination: { page, limit, total, totalPages, hasMore: page * limit < total },
    });
}

function handleAdminGetNews(req, res, db, id) {
    const article = loadNewsArticle(db, id);
    if (!article) throw new HttpError(404, 'Article not found.');
    sendJson(res, 200, { article: serializeAdminNews(article.row, article.translationMap) });
}

/* ==========================================================================
   Categories
   ========================================================================== */

function serializeAdminCategory(row) {
    return {
        id: Number(row.id),
        name: row.name,
        slug: row.slug,
        nameFa: row.name_fa || row.name,
        namePs: row.name_ps || row.name,
        nameEn: row.name_en || row.name,
        articleCount: Number(row.article_count || 0),
        publishedCount: Number(row.published_count || 0),
        createdAt: row.created_at,
    };
}

function handleAdminCategoriesList(req, res, db) {
    const rows = db.prepare(`
        SELECT c.*,
            (SELECT COUNT(*) FROM news n WHERE n.category_id = c.id) AS article_count,
            (SELECT COUNT(*) FROM news n WHERE n.category_id = c.id AND n.status = 'published') AS published_count
        FROM categories c
        ORDER BY c.name COLLATE NOCASE ASC
    `).all();
    sendJson(res, 200, { categories: rows.map(serializeAdminCategory) });
}

async function handleAdminCategoryCreate(req, res, db) {
    const body = await readJson(req, 32 * 1024);
    const { errors, data } = validateCategoryPayload(body);
    if (Object.keys(errors).length) throw new HttpError(422, 'Please fix the highlighted fields.', errors);
    if (db.prepare('SELECT id FROM categories WHERE slug = ?').get(data.slug)) {
        throw new HttpError(409, 'A category with this slug already exists.', { slug: 'This slug is already in use.' });
    }
    const info = db.prepare(`
        INSERT INTO categories (name, slug, name_fa, name_ps, name_en, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(data.name, data.slug, data.nameFa, data.namePs, data.nameEn, new Date().toISOString());
    const row = db.prepare(`
        SELECT c.*, 0 AS article_count, 0 AS published_count FROM categories c WHERE c.id = ?
    `).get(Number(info.lastInsertRowid));
    sendJson(res, 201, { category: serializeAdminCategory(row) });
}

async function handleAdminCategoryUpdate(req, res, db, id) {
    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!existing) throw new HttpError(404, 'Category not found.');
    const body = await readJson(req, 32 * 1024);
    const merged = {
        name: body.name !== undefined ? body.name : existing.name,
        nameFa: body.nameFa !== undefined ? body.nameFa : existing.name_fa,
        namePs: body.namePs !== undefined ? body.namePs : existing.name_ps,
        nameEn: body.nameEn !== undefined ? body.nameEn : existing.name_en,
        slug: body.slug !== undefined ? body.slug : existing.slug,
    };
    const { errors, data } = validateCategoryPayload(merged);
    if (Object.keys(errors).length) throw new HttpError(422, 'Please fix the highlighted fields.', errors);
    if (db.prepare('SELECT id FROM categories WHERE slug = ? AND id <> ?').get(data.slug, id)) {
        throw new HttpError(409, 'A category with this slug already exists.', { slug: 'This slug is already in use.' });
    }
    db.prepare(`
        UPDATE categories SET name = ?, slug = ?, name_fa = ?, name_ps = ?, name_en = ? WHERE id = ?
    `).run(data.name, data.slug, data.nameFa, data.namePs, data.nameEn, id);
    const row = db.prepare(`
        SELECT c.*,
            (SELECT COUNT(*) FROM news n WHERE n.category_id = c.id) AS article_count,
            (SELECT COUNT(*) FROM news n WHERE n.category_id = c.id AND n.status = 'published') AS published_count
        FROM categories c WHERE c.id = ?
    `).get(id);
    sendJson(res, 200, { category: serializeAdminCategory(row) });
}

function handleAdminCategoryDelete(req, res, db, id) {
    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!existing) throw new HttpError(404, 'Category not found.');
    const count = Number(db.prepare('SELECT COUNT(*) AS count FROM news WHERE category_id = ?').get(id).count || 0);
    if (count > 0) {
        throw new HttpError(409, `This category is assigned to ${count} article${count === 1 ? '' : 's'}. Reassign ${count === 1 ? 'it' : 'them'} before deleting.`);
    }
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    sendJson(res, 200, { ok: true, id });
}

/* ==========================================================================
   Images (media library)
   ========================================================================== */

function imageMetadataFromFile(config, filename, buffer, stat, usage = []) {
    const ext = path.extname(filename).toLowerCase();
    const info = buffer ? detectImage(buffer) : null;
    const mimeByExt = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.webp': 'image/webp',
        '.gif': 'image/gif',
    };
    return {
        filename,
        url: `/uploads/${filename}`,
        mime: info?.mime || mimeByExt[ext] || 'application/octet-stream',
        size: stat.size,
        width: info?.width || 0,
        height: info?.height || 0,
        createdAt: stat.mtime.toISOString(),
        usedBy: usage,
        usageCount: usage.length,
    };
}

function getUploadUsageMap(db) {
    const map = new Map();
    const rows = db.prepare(`
        SELECT
            n.id,
            n.slug,
            n.status,
            n.cover_image,
            (SELECT t.title FROM news_translations t
             WHERE t.news_id = n.id
             ORDER BY CASE t.language WHEN 'en' THEN 0 WHEN 'fa' THEN 1 ELSE 2 END
             LIMIT 1) AS title
        FROM news n
        WHERE n.cover_image LIKE '/uploads/%'
    `).all();
    for (const row of rows) {
        const key = row.cover_image;
        if (!map.has(key)) map.set(key, []);
        map.get(key).push({ id: Number(row.id), slug: row.slug, status: row.status, title: row.title || 'Untitled' });
    }
    return map;
}

function listImageFiles(db, config) {
    let entries = [];
    try {
        entries = fs.readdirSync(config.uploadsDir, { withFileTypes: true });
    } catch {
        return [];
    }
    const usageMap = getUploadUsageMap(db);
    const images = [];
    for (const entry of entries) {
        if (!entry.isFile()) continue;
        const filename = entry.name;
        if (!isSafeUploadFilename(filename)) continue;
        const ext = path.extname(filename).toLowerCase();
        if (!['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) continue;
        const filePath = path.join(config.uploadsDir, filename);
        let stat;
        try {
            stat = fs.statSync(filePath);
        } catch {
            continue;
        }
        let buffer = null;
        try {
            const fd = fs.openSync(filePath, 'r');
            try {
                const readSize = Math.min(stat.size, 256 * 1024);
                buffer = Buffer.alloc(readSize);
                fs.readSync(fd, buffer, 0, readSize, 0);
            } finally {
                fs.closeSync(fd);
            }
        } catch {
            buffer = null;
        }
        images.push(imageMetadataFromFile(config, filename, buffer, stat, usageMap.get(`/uploads/${filename}`) || []));
    }
    images.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return images;
}

function handleAdminImagesList(req, res, db, config) {
    const images = listImageFiles(db, config);
    sendJson(res, 200, {
        images,
        limits: {
            maxUploadBytes: config.maxUploadBytes,
            maxUploadMb: Math.round(config.maxUploadBytes / (1024 * 1024)),
            allowedMimes: config.allowedImageMimes,
        },
        storage: { imageCount: images.length, totalBytes: images.reduce((sum, image) => sum + image.size, 0) },
    });
}

async function parseImageUpload(req, config) {
    const bodyLimit = config.maxUploadBytes + 512 * 1024;
    const declared = Number.parseInt(req.headers['content-length'] || '', 10);
    const maxMb = Math.round(config.maxUploadBytes / (1024 * 1024));
    if (Number.isFinite(declared) && declared > bodyLimit) {
        throw new HttpError(413, `Image is too large. Maximum size is ${maxMb} MB.`);
    }
    const contentType = String(req.headers['content-type'] || '');
    if (!contentType.toLowerCase().startsWith('multipart/form-data')) {
        throw new HttpError(415, 'Image upload must use multipart/form-data.');
    }
    const body = await readBody(req, bodyLimit);
    const parts = parseMultipart(body, contentType);
    const filePart = parts.find((part) => part.filename != null && (part.name === 'image' || part.name === 'file' || part.name === 'cover'));
    if (!filePart) throw new HttpError(400, 'Choose an image file to upload.');
    if (!filePart.data || !filePart.data.length) throw new HttpError(400, 'The uploaded file is empty.');
    if (filePart.data.length > config.maxUploadBytes) {
        throw new HttpError(413, `Image is too large. Maximum size is ${maxMb} MB.`);
    }
    const info = detectImage(filePart.data);
    if (!info || !config.allowedImageMimes.includes(info.mime)) {
        throw new HttpError(415, 'Unsupported or invalid image. Upload a JPG, PNG, WebP or GIF image.');
    }
    return { buffer: filePart.data, info, originalName: cleanText(filePart.filename).slice(0, 120) };
}

function writeUploadedImage(config, parsed) {
    const filename = `img-${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}.${parsed.info.ext}`;
    const filePath = path.join(config.uploadsDir, filename);
    fs.mkdirSync(config.uploadsDir, { recursive: true });
    fs.writeFileSync(filePath, parsed.buffer, { flag: 'wx', mode: 0o644 });
    const stat = fs.statSync(filePath);
    return {
        filename,
        url: `/uploads/${filename}`,
        mime: parsed.info.mime,
        size: stat.size,
        width: parsed.info.width,
        height: parsed.info.height,
        createdAt: stat.mtime.toISOString(),
        usedBy: [],
        usageCount: 0,
        originalName: parsed.originalName,
    };
}

function resolveUploadPath(config, filename) {
    if (!isSafeUploadFilename(filename)) throw new HttpError(400, 'Invalid image name.');
    const filePath = path.join(config.uploadsDir, filename);
    try {
        const stat = fs.statSync(filePath);
        if (!stat.isFile()) throw new HttpError(404, 'Image not found.');
        return { filePath, stat };
    } catch (error) {
        if (error instanceof HttpError) throw error;
        throw new HttpError(404, 'Image not found.');
    }
}

function removeUploadedImage(db, config, filename) {
    const { filePath } = resolveUploadPath(config, filename);
    const usageCount = Number(db.prepare('SELECT COUNT(*) AS count FROM news WHERE cover_image = ?').get(`/uploads/${filename}`).count || 0);
    if (usageCount > 0) {
        throw new HttpError(409, `This image is used by ${usageCount} article${usageCount === 1 ? '' : 's'}. Replace the cover image there first.`);
    }
    fs.unlinkSync(filePath);
    return { filename, url: `/uploads/${filename}` };
}

async function handleAdminImageUpload(req, res, db, config) {
    const parsed = await parseImageUpload(req, config);
    const image = writeUploadedImage(config, parsed);
    sendJson(res, 201, { image });
}

async function handleAdminImageReplace(req, res, db, config, filename) {
    const { filePath: oldPath } = resolveUploadPath(config, filename);
    const parsed = await parseImageUpload(req, config);
    const newImage = writeUploadedImage(config, parsed);
    const oldUrl = `/uploads/${filename}`;
    let updated = 0;
    try {
        updated = withTransaction(db, () => {
            const result = db.prepare('UPDATE news SET cover_image = ? WHERE cover_image = ?').run(newImage.url, oldUrl);
            return Number(result.changes || 0);
        });
    } catch (error) {
        try { fs.unlinkSync(path.join(config.uploadsDir, newImage.filename)); } catch { /* ignore */ }
        throw error;
    }
    try {
        fs.unlinkSync(oldPath);
    } catch {
        // New image is already active; an orphaned old file is harmless.
    }
    const image = { ...newImage, replacedArticles: updated };
    sendJson(res, 200, { image });
}

/* ==========================================================================
   API router
   ========================================================================== */

function createApiHandler({ db, config, logger = console }) {
    return async function handleApi(req, res, url) {
        const method = req.method.toUpperCase();
        const pathname = url.pathname.replace(/\/+$/, '') || '/';
        const segments = pathname.split('/').filter(Boolean).map((segment) => {
            try { return decodeURIComponent(segment); } catch { throw new HttpError(400, 'Invalid URL.'); }
        });

        try {
            /* ---------------- Public endpoints ---------------- */
            if (pathname === '/api/health' && method === 'GET') {
                sendJson(res, 200, { ok: true, service: 'visa-guide-af', time: new Date().toISOString() });
                return;
            }
            if (pathname === '/api/news' && method === 'GET') {
                handlePublicNewsList(db, url, res);
                return;
            }
            if (segments.length === 3 && segments[0] === 'api' && segments[1] === 'news' && method === 'GET') {
                handlePublicNewsDetail(db, segments[2], res);
                return;
            }
            if (pathname === '/api/categories' && method === 'GET') {
                const lang = LANGUAGES.includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'fa';
                sendJson(res, 200, { categories: getPublicCategories(db, lang, { onlyWithPublished: false }) });
                return;
            }

            if (!pathname.startsWith('/api/admin')) {
                throw new HttpError(404, 'API endpoint not found.');
            }

            /* ---------------- Admin auth (public parts) ---------------- */
            if (pathname === '/api/admin/session') {
                if (method !== 'GET') throw new HttpError(405, 'Method not allowed.');
                await handleAdminSession(req, res, db, config);
                return;
            }
            if (pathname === '/api/admin/login') {
                if (method !== 'POST') throw new HttpError(405, 'Method not allowed.');
                await handleAdminLogin(req, res, db, config);
                return;
            }

            /* ---------------- Everything below requires a session ---------------- */
            const context = auth.requireAuth(req, db, config);
            const isMutation = !['GET', 'HEAD'].includes(method);
            if (isMutation) {
                auth.assertSameOrigin(req, config);
                auth.requireCsrf(req, context);
            }
            const admin = context.admin;

            if (pathname === '/api/admin/me') {
                if (method !== 'GET') throw new HttpError(405, 'Method not allowed.');
                sendJson(res, 200, { user: admin, csrfToken: context.csrfToken, expiresAt: context.expiresAt });
                return;
            }
            if (pathname === '/api/admin/logout') {
                if (method !== 'POST') throw new HttpError(405, 'Method not allowed.');
                handleAdminLogout(req, res, db, config);
                return;
            }
            if (pathname === '/api/admin/dashboard') {
                if (method !== 'GET') throw new HttpError(405, 'Method not allowed.');
                handleAdminDashboard(req, res, db, config);
                return;
            }

            /* ---------------- News management ---------------- */
            if (pathname === '/api/admin/news') {
                if (method === 'GET') { handleAdminNewsList(req, res, db, url); return; }
                if (method === 'POST') {
                    auth.requireRole(admin, 'editor');
                    await handleAdminCreateNews(req, res, db, config);
                    return;
                }
                throw new HttpError(405, 'Method not allowed.');
            }
            if (pathname === '/api/admin/news/preview') {
                if (method !== 'POST') throw new HttpError(405, 'Method not allowed.');
                auth.requireRole(admin, 'editor');
                await handleAdminPreviewNews(req, res, db, url);
                return;
            }
            if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'news') {
                const id = parseRouteId(segments[3], 'Article');
                if (method === 'GET') { handleAdminGetNews(req, res, db, id); return; }
                if (method === 'PUT') {
                    auth.requireRole(admin, 'editor');
                    await handleAdminUpdateNews(req, res, db, config, id);
                    return;
                }
                if (method === 'DELETE') {
                    auth.requireRole(admin, 'admin');
                    handleAdminDeleteNews(req, res, db, id);
                    return;
                }
                throw new HttpError(405, 'Method not allowed.');
            }
            if (segments.length === 5 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'news') {
                const id = parseRouteId(segments[3], 'Article');
                if (segments[4] === 'publish') {
                    if (method !== 'POST') throw new HttpError(405, 'Method not allowed.');
                    auth.requireRole(admin, 'editor');
                    await handleAdminPublishNews(req, res, db, config, id);
                    return;
                }
                if (segments[4] === 'unpublish') {
                    if (method !== 'POST') throw new HttpError(405, 'Method not allowed.');
                    auth.requireRole(admin, 'editor');
                    handleAdminUnpublishNews(req, res, db, config, id);
                    return;
                }
                throw new HttpError(404, 'API endpoint not found.');
            }

            /* ---------------- Categories ---------------- */
            if (pathname === '/api/admin/categories') {
                if (method === 'GET') { handleAdminCategoriesList(req, res, db); return; }
                if (method === 'POST') {
                    auth.requireRole(admin, 'admin');
                    await handleAdminCategoryCreate(req, res, db);
                    return;
                }
                throw new HttpError(405, 'Method not allowed.');
            }
            if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'categories') {
                const id = parseRouteId(segments[3], 'Category');
                if (method === 'PUT') {
                    auth.requireRole(admin, 'admin');
                    await handleAdminCategoryUpdate(req, res, db, id);
                    return;
                }
                if (method === 'DELETE') {
                    auth.requireRole(admin, 'admin');
                    handleAdminCategoryDelete(req, res, db, id);
                    return;
                }
                throw new HttpError(405, 'Method not allowed.');
            }

            /* ---------------- Images ---------------- */
            if (pathname === '/api/admin/images') {
                if (method === 'GET') { handleAdminImagesList(req, res, db, config); return; }
                if (method === 'POST') {
                    auth.requireRole(admin, 'editor');
                    await handleAdminImageUpload(req, res, db, config);
                    return;
                }
                throw new HttpError(405, 'Method not allowed.');
            }
            if (segments.length === 4 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'images') {
                const filename = segments[3];
                if (method === 'DELETE') {
                    auth.requireRole(admin, 'admin');
                    const removed = removeUploadedImage(db, config, filename);
                    sendJson(res, 200, { ok: true, image: removed });
                    return;
                }
                throw new HttpError(405, 'Method not allowed.');
            }
            if (segments.length === 5 && segments[0] === 'api' && segments[1] === 'admin' && segments[2] === 'images' && segments[4] === 'replace') {
                if (method !== 'POST') throw new HttpError(405, 'Method not allowed.');
                auth.requireRole(admin, 'editor');
                await handleAdminImageReplace(req, res, db, config, segments[3]);
                return;
            }

            throw new HttpError(404, 'API endpoint not found.');
        } catch (error) {
            if (res.headersSent) {
                try { res.end(); } catch { /* ignore */ }
                return;
            }
            if (error instanceof HttpError) {
                const payload = { error: error.message };
                if (error.details) payload.details = error.details;
                sendJson(res, error.status, payload);
                return;
            }
            logger.error?.('[api] unexpected error:', error && error.stack ? error.stack : error);
            sendJson(res, 500, { error: 'An unexpected server error occurred.' });
        }
    };
}

module.exports = {
    createApiHandler,
    LANGUAGE_LABELS,
    buildPreview,
    listImageFiles,
    getPublicCategories,
    makeUniqueNewsSlug,
};
