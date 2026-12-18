'use strict';

const LANGUAGES = ['fa', 'ps', 'en'];
const LANGUAGE_LABELS = { fa: 'Dari (فارسی)', ps: 'Pashto (پښتو)', en: 'English' };
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COVER_IMAGE_PATTERN = /^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/;
const UPLOAD_FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/;

const LIMITS = {
    title: { min: 3, max: 160, draftMin: 2 },
    shortDescription: { min: 10, max: 300 },
    fullContent: { min: 20, max: 20000 },
    sourceName: { max: 120 },
    sourceUrl: { max: 500 },
    slug: { min: 2, max: 120 },
    categoryName: { min: 2, max: 80 },
    username: { min: 3, max: 32 },
    password: { min: 10, max: 128 },
};

function cleanText(value, { multiline = false } = {}) {
    if (value == null) return '';
    let text = String(value);
    text = text.replace(/\r\n?/g, '\n');
    if (multiline) {
        text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
        text = text
            .split('\n')
            .map((line) => line.replace(/[ \t]+$/g, '').replace(/^[ \t]+/g, ''))
            .join('\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    } else {
        text = text.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    return text;
}

function normalizeForSlug(value) {
    return String(value || '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function makeSlug(value, fallbackPrefix = 'news') {
    const base = normalizeForSlug(value)
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-{2,}/g, '-')
        .slice(0, 100);
    if (base.length >= 2) return base;
    const suffix = Math.random().toString(36).slice(2, 7);
    return `${fallbackPrefix}-${Date.now().toString(36)}-${suffix}`.slice(0, 100);
}

function isValidHttpUrl(value) {
    try {
        const url = new URL(String(value));
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
        if (url.username || url.password) return false;
        return url.href.length <= LIMITS.sourceUrl.max;
    } catch {
        return false;
    }
}

function isValidSlug(value) {
    return typeof value === 'string'
        && value.length >= LIMITS.slug.min
        && value.length <= LIMITS.slug.max
        && SLUG_PATTERN.test(value);
}

function isSafeUploadFilename(value) {
    return typeof value === 'string'
        && UPLOAD_FILENAME_PATTERN.test(value)
        && !value.includes('..');
}

function isSafeCoverImage(value) {
    return typeof value === 'string' && COVER_IMAGE_PATTERN.test(value) && !value.includes('..');
}

function slugifyCategory(value) {
    return makeSlug(value, 'category').slice(0, 70).replace(/-+$/g, '') || 'category';
}

/**
 * Validates and normalizes a news payload.
 * mode = "draft" allows partial translations; mode = "published" requires all
 * three languages, a category, a cover image and a valid publication date.
 */
function validateNewsPayload(payload, { mode = 'draft' } = {}) {
    const publishing = mode === 'published';
    const raw = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    const errors = {};

    const primaryLanguage = LANGUAGES.includes(raw.primaryLanguage) ? raw.primaryLanguage : 'fa';
    const rawTranslations = raw.translations && typeof raw.translations === 'object' ? raw.translations : {};
    const translations = {};
    const rawByLang = {};

    for (const lang of LANGUAGES) {
        const src = rawTranslations[lang] && typeof rawTranslations[lang] === 'object' ? rawTranslations[lang] : {};
        const entry = {
            title: cleanText(src.title),
            shortDescription: cleanText(src.shortDescription),
            fullContent: cleanText(src.fullContent, { multiline: true }),
            sourceName: cleanText(src.sourceName),
            sourceUrl: cleanText(src.sourceUrl),
        };
        rawByLang[lang] = entry;
        const prefix = `translations.${lang}`;
        const hasAnyContent = Boolean(
            entry.title || entry.shortDescription || entry.fullContent || entry.sourceName || entry.sourceUrl,
        );
        const mustBeComplete = publishing || lang === primaryLanguage || hasAnyContent;

        if (mustBeComplete) {
            const titleMin = publishing ? LIMITS.title.min : LIMITS.title.draftMin;
            if (!entry.title) {
                errors[`${prefix}.title`] = lang === primaryLanguage || publishing
                    ? 'Title is required.'
                    : 'Add a title for this language or clear its fields.';
            } else if (entry.title.length < titleMin || entry.title.length > LIMITS.title.max) {
                errors[`${prefix}.title`] = `Title must be between ${titleMin} and ${LIMITS.title.max} characters.`;
            }
        }

        if (publishing) {
            if (!entry.shortDescription) {
                errors[`${prefix}.shortDescription`] = 'Short description is required.';
            } else if (entry.shortDescription.length < LIMITS.shortDescription.min || entry.shortDescription.length > LIMITS.shortDescription.max) {
                errors[`${prefix}.shortDescription`] = `Short description must be between ${LIMITS.shortDescription.min} and ${LIMITS.shortDescription.max} characters.`;
            }
            if (!entry.fullContent) {
                errors[`${prefix}.fullContent`] = 'Full content is required.';
            } else if (entry.fullContent.length < LIMITS.fullContent.min || entry.fullContent.length > LIMITS.fullContent.max) {
                errors[`${prefix}.fullContent`] = `Full content must be between ${LIMITS.fullContent.min} and ${LIMITS.fullContent.max} characters.`;
            }
        } else {
            if (entry.shortDescription.length > LIMITS.shortDescription.max) {
                errors[`${prefix}.shortDescription`] = `Short description must be at most ${LIMITS.shortDescription.max} characters.`;
            }
            if (entry.fullContent.length > LIMITS.fullContent.max) {
                errors[`${prefix}.fullContent`] = `Full content must be at most ${LIMITS.fullContent.max} characters.`;
            }
        }

        if (entry.sourceName.length > LIMITS.sourceName.max) {
            errors[`${prefix}.sourceName`] = `Source name must be at most ${LIMITS.sourceName.max} characters.`;
        }
        if (entry.sourceUrl.length > LIMITS.sourceUrl.max) {
            errors[`${prefix}.sourceUrl`] = `Source URL must be at most ${LIMITS.sourceUrl.max} characters.`;
        } else if (entry.sourceUrl && !isValidHttpUrl(entry.sourceUrl)) {
            errors[`${prefix}.sourceUrl`] = 'Source URL must be a valid http:// or https:// address.';
        }

        // Keep a translation row only when a title exists.
        translations[lang] = entry.title ? entry : null;
    }

    let categoryId = null;
    if (raw.categoryId !== '' && raw.categoryId != null) {
        const parsed = Number(raw.categoryId);
        if (!Number.isInteger(parsed) || parsed <= 0) {
            errors.categoryId = 'Choose a valid category.';
        } else {
            categoryId = parsed;
        }
    }
    if (publishing && !categoryId) {
        errors.categoryId = 'Category is required before publishing.';
    }

    const coverImage = cleanText(raw.coverImage);
    if (coverImage) {
        if (!isSafeCoverImage(coverImage)) {
            errors.coverImage = 'Cover image must be an uploaded image from the media library.';
        }
    } else if (publishing) {
        errors.coverImage = 'Cover image is required before publishing.';
    }

    let publishedAt = null;
    const rawDate = cleanText(raw.publishedAt);
    if (rawDate) {
        const date = new Date(rawDate);
        const year = date.getUTCFullYear();
        if (Number.isNaN(date.getTime()) || year < 2000 || year > 2100) {
            errors.publishedAt = 'Publication date is not valid.';
        } else {
            publishedAt = date.toISOString();
        }
    } else if (publishing) {
        publishedAt = new Date().toISOString();
    }

    let slug = null;
    const rawSlug = cleanText(raw.slug).toLowerCase();
    if (rawSlug) {
        if (!isValidSlug(rawSlug)) {
            errors.slug = 'Slug may contain lowercase letters, numbers and single hyphens (2-120 characters).';
        } else {
            slug = rawSlug;
        }
    } else {
        const sourceTitle = rawByLang.en?.title || rawByLang[primaryLanguage]?.title || '';
        slug = makeSlug(sourceTitle);
    }

    const storedTranslations = {};
    for (const lang of LANGUAGES) {
        if (translations[lang]) storedTranslations[lang] = translations[lang];
    }

    const data = {
        slug,
        categoryId,
        coverImage,
        primaryLanguage,
        publishedAt,
        status: publishing ? 'published' : 'draft',
        translations: storedTranslations,
    };

    return { errors, data, errorCount: Object.keys(errors).length };
}

function validateCategoryPayload(payload) {
    const raw = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    const errors = {};

    const name = cleanText(raw.name);
    if (!name) {
        errors.name = 'Category name is required.';
    } else if (name.length < LIMITS.categoryName.min || name.length > LIMITS.categoryName.max) {
        errors.name = `Category name must be between ${LIMITS.categoryName.min} and ${LIMITS.categoryName.max} characters.`;
    }

    const nameFa = cleanText(raw.nameFa);
    const namePs = cleanText(raw.namePs);
    const nameEn = cleanText(raw.nameEn);
    for (const [field, value, label] of [
        ['nameFa', nameFa, 'Dari name'],
        ['namePs', namePs, 'Pashto name'],
        ['nameEn', nameEn, 'English name'],
    ]) {
        if (value.length > LIMITS.categoryName.max) {
            errors[field] = `${label} must be at most ${LIMITS.categoryName.max} characters.`;
        }
    }

    let slug = cleanText(raw.slug).toLowerCase();
    if (slug) {
        if (!isValidSlug(slug) || slug.length > 80) {
            errors.slug = 'Slug may contain lowercase letters, numbers and single hyphens (2-80 characters).';
        }
    } else if (name) {
        slug = slugifyCategory(name);
    }

    const data = {
        name,
        nameFa: nameFa || name,
        namePs: namePs || name,
        nameEn: nameEn || name,
        slug,
    };
    return { errors, data, errorCount: Object.keys(errors).length };
}

function splitParagraphs(text) {
    return String(text || '')
        .replace(/\r\n?/g, '\n')
        .split(/\n\s*\n+/)
        .map((paragraph) => paragraph.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
}

/**
 * Validates raster image bytes by magic numbers instead of trusting the
 * client-provided MIME type or filename.
 */
function detectImage(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 30) return null;
    let mime = null;
    let ext = null;
    let width = 0;
    let height = 0;

    // PNG
    if (
        buffer.length >= 24
        && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47
        && buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
    ) {
        mime = 'image/png';
        ext = 'png';
        width = buffer.readUInt32BE(16);
        height = buffer.readUInt32BE(20);
    } else if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        // JPEG — locate a Start Of Frame marker
        mime = 'image/jpeg';
        ext = 'jpg';
        let offset = 2;
        while (offset + 9 < buffer.length) {
            if (buffer[offset] !== 0xff) {
                offset += 1;
                continue;
            }
            const marker = buffer[offset + 1];
            if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
                offset += 2;
                continue;
            }
            const segmentLength = buffer.readUInt16BE(offset + 2);
            if (segmentLength < 2) break;
            const isSof = marker >= 0xc0 && marker <= 0xcf
                && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
            if (isSof && offset + 9 <= buffer.length) {
                height = buffer.readUInt16BE(offset + 5);
                width = buffer.readUInt16BE(offset + 7);
                break;
            }
            if (marker === 0xda) break;
            offset += 2 + segmentLength;
        }
    } else if (buffer.length >= 10 && (buffer.toString('ascii', 0, 6) === 'GIF87a' || buffer.toString('ascii', 0, 6) === 'GIF89a')) {
        mime = 'image/gif';
        ext = 'gif';
        width = buffer.readUInt16LE(6);
        height = buffer.readUInt16LE(8);
    } else if (
        buffer.length >= 30
        && buffer.toString('ascii', 0, 4) === 'RIFF'
        && buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
        mime = 'image/webp';
        ext = 'webp';
        const chunk = buffer.toString('ascii', 12, 16);
        if (chunk === 'VP8X' && buffer.length >= 30) {
            width = buffer.readUIntLE(24, 3) + 1;
            height = buffer.readUIntLE(27, 3) + 1;
        } else if (chunk === 'VP8 ' && buffer.length >= 30 && buffer[23] === 0x9d && buffer[24] === 0x01 && buffer[25] === 0x2a) {
            width = buffer.readUInt16LE(26) & 0x3fff;
            height = buffer.readUInt16LE(28) & 0x3fff;
        } else if (chunk === 'VP8L' && buffer.length >= 25 && buffer[20] === 0x2f) {
            const bits = buffer.readUInt32LE(21);
            width = (bits & 0x3fff) + 1;
            height = ((bits >> 14) & 0x3fff) + 1;
        }
    }

    if (!mime) return null;
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return null;
    if (width > 10000 || height > 10000 || width * height > 50_000_000) return null;
    return { mime, ext, width, height };
}

module.exports = {
    LANGUAGES,
    LANGUAGE_LABELS,
    LIMITS,
    SLUG_PATTERN,
    COVER_IMAGE_PATTERN,
    UPLOAD_FILENAME_PATTERN,
    cleanText,
    makeSlug,
    isValidHttpUrl,
    isValidSlug,
    isSafeUploadFilename,
    isSafeCoverImage,
    validateNewsPayload,
    validateCategoryPayload,
    splitParagraphs,
    detectImage,
};
