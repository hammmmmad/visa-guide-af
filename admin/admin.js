'use strict';

/* ==========================================================================
   Visa Guide AF — Admin Panel single-page application
   --------------------------------------------------------------------------
   - No external libraries or CDN requests.
   - The session token lives in an HttpOnly cookie and is never readable here.
   - The CSRF token is kept in memory only and is never persisted in the browser.
   - All data rendered with innerHTML is escaped first.
   ========================================================================== */

(function () {
    /* ======================================================================
       Constants
       ====================================================================== */

    const LANGUAGES = ['fa', 'ps', 'en'];

    const LANG_META = [
        { code: 'fa', label: 'Dari', native: 'دری', dir: 'rtl' },
        { code: 'ps', label: 'Pashto', native: 'پښتو', dir: 'rtl' },
        { code: 'en', label: 'English', native: 'English', dir: 'ltr' },
    ];

    const PLACEHOLDERS = {
        fa: {
            title: 'عنوان خبر را بنویسید',
            shortDescription: 'خلاصه کوتاه خبر را در یک یا دو جمله بنویسید...',
            fullContent: 'متن کامل خبر را اینجا بنویسید. برای ایجاد پاراگراف جدید، یک خط خالی بگذارید...',
            sourceName: 'مثلاً وزارت امور خارجه',
        },
        ps: {
            title: 'د خبر سرلیک ولیکئ',
            shortDescription: 'د خبر لنډیز په یوه یا دوه جمله کې ولیکئ...',
            fullContent: 'د خبر بشپړ متن دلته ولیکئ. د نوي پراګراف لپاره یوه خالي کرښه پریږدئ...',
            sourceName: 'د بېلګې په توګه د بهرنیو چارو وزارت',
        },
        en: {
            title: 'Write a clear, specific headline',
            shortDescription: 'One or two sentences shown on the news card…',
            fullContent: 'Write the full article here. Leave a blank line between paragraphs…',
            sourceName: 'e.g. Ministry of Foreign Affairs',
        },
    };

    const ICONS = {
        passport: '<rect x="4" y="2" width="16" height="20" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M8.5 17h7"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',
        lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
        'eye-off': '<path d="m3 3 18 18"/><path d="M10.6 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.4 3.4M6.6 6.7A18.3 18.3 0 0 0 2 12s3.5 7 10 7a10.4 10.4 0 0 0 5.2-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
        external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
        x: '<path d="M18 6 6 18M6 6l12 12"/>',
        menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
        dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
        newspaper: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
        folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
        image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L5 22"/>',
        logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
        trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
        upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
        refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.4L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.4L3 16M3 21v-5h5"/>',
        search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
        globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/>',
        'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
        'alert-triangle': '<path d="m10.3 3.9-8.1 14a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3l-8.1-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
        'alert-circle': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
        info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
        'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/>',
        'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
        circle: '<circle cx="12" cy="12" r="9"/>',
        clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
        save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
        send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
        'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
        'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
        'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
        'chevron-left': '<path d="m15 18-6-6 6-6"/>',
        'chevron-right': '<path d="m9 18 6-6-6-6"/>',
        link: '<path d="M10 13a5 5 0 0 0 7.1.1l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1-.1l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/>',
        'wifi-off': '<path d="m2 2 20 20M8.5 16.5a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5-2.7M19 12.9a10 10 0 0 0-4-2.5M2 8.8a15 15 0 0 1 4.5-2.8M22 8.8a15 15 0 0 0-11-3.7"/><path d="M12 20h.01"/>',
        maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
    };

    const ROLE_LABELS = { admin: 'Administrator', editor: 'Editor' };

    const DEFAULT_IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    const DEFAULT_LIMITS = {
        maxUploadBytes: 5 * 1024 * 1024,
        maxUploadMb: 5,
        allowedMimes: DEFAULT_IMAGE_MIMES,
    };

    /* ======================================================================
       Small utilities
       ====================================================================== */

    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

    const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ESCAPE_MAP[char]);
    }

    function icon(name, size) {
        const body = ICONS[name];
        if (!body) return '';
        const px = Number(size) > 0 ? Number(size) : 18;
        return `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
    }

    function hydrateIcons(root) {
        const scope = root || document;
        if (!scope.querySelectorAll) return;
        scope.querySelectorAll('[data-icon]').forEach((el) => {
            if (el.dataset.iconReady === '1') return;
            const svg = icon(el.dataset.icon, el.dataset.iconSize);
            if (!svg) return;
            el.innerHTML = svg;
            el.dataset.iconReady = '1';
            el.classList.add('icon-wrap');
        });
    }

    function setIcon(el, name, size) {
        if (!el) return;
        el.innerHTML = icon(name, size || el.dataset.iconSize || 18);
        el.dataset.iconReady = '1';
        el.classList.add('icon-wrap');
    }

    const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

    function formatDate(value) {
        if (!value) return '—';
        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) return '—';
        try { return DATE_FORMAT.format(date); } catch (error) { return date.toLocaleDateString(); }
    }

    function formatTime(value) {
        if (!value) return '—';
        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) return '—';
        try {
            return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
        } catch (error) {
            return formatDate(date);
        }
    }

    function formatBytes(bytes) {
        const n = Number(bytes) || 0;
        if (n < 1024) return `${n} B`;
        if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
        return `${(n / (1024 * 1024)).toFixed(1)} MB`;
    }

    function pad2(value) {
        return String(value).padStart(2, '0');
    }

    function toLocalDateTime(value) {
        if (!value) return '';
        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) return '';
        return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
    }

    function fromLocalDateTime(value) {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '';
        return date.toISOString();
    }

    function safeImageUrl(value) {
        const text = String(value || '');
        if (/^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/.test(text)) return text;
        return '/images/news.png';
    }

    function safeExternalUrl(value) {
        try {
            const url = new URL(String(value || ''));
            if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
        } catch (error) { /* ignore */ }
        return '';
    }

    function debounce(fn, wait) {
        let timer = null;
        return function debounced(...args) {
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => { timer = null; fn.apply(null, args); }, wait);
        };
    }

    function isAdmin() {
        return Boolean(state.user && state.user.role === 'admin');
    }

    function roleLabel(role) {
        return ROLE_LABELS[role] || 'Editor';
    }

    function emptyTranslation() {
        return { title: '', shortDescription: '', fullContent: '', sourceName: '', sourceUrl: '' };
    }

    function emptyTranslations() {
        const translations = {};
        for (const lang of LANGUAGES) translations[lang] = emptyTranslation();
        return translations;
    }

    function langChips(available) {
        const set = new Set(Array.isArray(available) ? available : []);
        return LANG_META.map((lang) => {
            const on = set.has(lang.code);
            const title = `${lang.label} (${lang.native}) — ${on ? 'available' : 'missing'}`;
            return `<span class="lang-chip${on ? ' is-on' : ''}" title="${esc(title)}">${esc(lang.code)}</span>`;
        }).join('');
    }

    function statusBadge(status) {
        if (status === 'published') return `<span class="status-badge status-published">${icon('check-circle', 13)} Published</span>`;
        return `<span class="status-badge status-draft">${icon('clock', 13)} Draft</span>`;
    }

    function normalizeUploadLimits(raw, fallback) {
        const base = fallback || DEFAULT_LIMITS;
        const bytes = Number(raw && raw.maxUploadBytes);
        const maxUploadBytes = Number.isFinite(bytes) && bytes > 0 ? bytes : base.maxUploadBytes;
        const mb = Number(raw && raw.maxUploadMb);
        const allowed = Array.isArray(raw && raw.allowedMimes) && raw.allowedMimes.length ? raw.allowedMimes : base.allowedMimes;
        return {
            maxUploadBytes,
            maxUploadMb: Number.isFinite(mb) && mb > 0 ? mb : Math.max(1, Math.round(maxUploadBytes / (1024 * 1024))),
            allowedMimes: allowed,
        };
    }

    /* ======================================================================
       Application state (memory only — nothing sensitive is persisted)
       ====================================================================== */

    const state = {
        user: null,
        csrfToken: null,
        preAuthCsrf: null,
        loginBusy: false,
        route: { name: 'login', id: null },
        viewToken: 0,
        hashBound: false,
        categories: [],
        categoriesLoaded: false,
        uploadLimits: { ...DEFAULT_LIMITS, allowedMimes: DEFAULT_IMAGE_MIMES.slice() },
        limitsLoaded: false,
        media: null,
        newsList: null,
        editor: null,
        editorDirty: false,
    };

    let filePickerHandler = null;
    let activeModal = null;

    class ApiError extends Error {
        constructor(status, message, details) {
            super(message);
            this.name = 'ApiError';
            this.status = status;
            this.details = details || null;
        }
    }

    /* ======================================================================
       API layer
       ====================================================================== */

    async function api(path, options = {}) {
        const method = (options.method || 'GET').toUpperCase();
        const auth = options.auth !== false;
        const headers = { Accept: 'application/json' };
        const fetchOptions = { method, headers, credentials: 'same-origin', cache: 'no-store' };

        if (options.json !== undefined) {
            headers['Content-Type'] = 'application/json';
            fetchOptions.body = JSON.stringify(options.json);
        }
        if (options.formData) fetchOptions.body = options.formData;

        if (method !== 'GET' && method !== 'HEAD') {
            const token = auth ? state.csrfToken : state.preAuthCsrf;
            if (token) headers['X-CSRF-Token'] = token;
        }

        let response;
        try {
            response = await fetch(path, fetchOptions);
        } catch (error) {
            throw new ApiError(0, 'Network error. Check your connection and try again.');
        }

        const text = await response.text().catch(() => '');
        let payload = null;
        if (text) {
            try { payload = JSON.parse(text); } catch (error) { payload = null; }
        }

        if (!response.ok) {
            const message = (payload && payload.error) || `Request failed (${response.status}).`;
            const err = new ApiError(response.status, message, payload && payload.details ? payload.details : null);
            if (response.status === 401 && auth && state.user) handleSessionExpired();
            throw err;
        }
        return payload || {};
    }

    async function loadCategories(force) {
        if (!force && state.categoriesLoaded) return state.categories;
        const payload = await api('/api/admin/categories');
        state.categories = Array.isArray(payload.categories) ? payload.categories : [];
        state.categoriesLoaded = true;
        return state.categories;
    }

    async function ensureUploadLimits() {
        if (state.limitsLoaded) return state.uploadLimits;
        try {
            const payload = await api('/api/admin/images');
            state.uploadLimits = normalizeUploadLimits(payload.limits, state.uploadLimits);
            state.media = payload;
            state.limitsLoaded = true;
        } catch (error) { /* keep safe defaults; the server still validates uploads */ }
        return state.uploadLimits;
    }

    /* ======================================================================
       Toasts
       ====================================================================== */

    const TOAST_ICONS = { success: 'check-circle', error: 'alert-circle', info: 'info' };

    function toast(message, type, duration) {
        const root = $('#toastRoot');
        if (!root) return;
        const kind = ['success', 'error', 'info'].includes(type) ? type : 'info';
        const el = document.createElement('div');
        el.className = `toast toast-${kind}`;
        el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
        el.innerHTML = `${icon(TOAST_ICONS[kind], 17)}<span class="toast-message">${esc(message)}</span>`;
        root.appendChild(el);
        while (root.children.length > 4) root.removeChild(root.firstElementChild);
        const ms = typeof duration === 'number' ? duration : (kind === 'error' ? 6000 : 4000);
        setTimeout(() => {
            if (!el.isConnected) return;
            el.classList.add('is-leaving');
            setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 240);
        }, ms);
    }

    /* ======================================================================
       Modal system
       ====================================================================== */

    const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    function openModal(innerHtml, options = {}) {
        closeModal();
        const root = $('#modalRoot');
        if (!root) return null;
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        const labelAttr = options.labelledBy ? ` aria-labelledby="${esc(options.labelledBy)}"` : '';
        backdrop.innerHTML = `<div class="modal ${options.className || ''}" role="dialog" aria-modal="true"${labelAttr} tabindex="-1">${innerHtml}</div>`;
        root.appendChild(backdrop);
        document.body.classList.add('modal-open');
        const modal = backdrop.firstElementChild;
        const previousFocus = document.activeElement;
        backdrop.addEventListener('mousedown', (event) => {
            if (event.target === backdrop) closeModal();
        });
        activeModal = { backdrop, modal, onClose: options.onClose || null, previousFocus };
        requestAnimationFrame(() => {
            if (!activeModal || activeModal.modal !== modal) return;
            const target = modal.querySelector('[autofocus]') || modal.querySelector(FOCUSABLE_SELECTOR) || modal;
            if (target && target.focus) {
                try { target.focus({ preventScroll: true }); } catch (error) { target.focus(); }
            }
        });
        return modal;
    }

    function closeModal() {
        if (!activeModal) return;
        const current = activeModal;
        activeModal = null;
        if (current.backdrop && current.backdrop.parentNode) current.backdrop.parentNode.removeChild(current.backdrop);
        if (!activeModal) document.body.classList.remove('modal-open');
        try { if (typeof current.onClose === 'function') current.onClose(); } catch (error) { /* ignore */ }
        const previous = current.previousFocus;
        if (previous && previous.isConnected && typeof previous.focus === 'function') {
            try { previous.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
        }
    }

    function confirmDialog(options = {}) {
        return new Promise((resolve) => {
            let settled = false;
            const finish = (value) => {
                if (settled) return;
                settled = true;
                resolve(value);
            };
            const title = options.title || 'Are you sure?';
            const message = options.message || '';
            const confirmLabel = options.confirmLabel || 'Confirm';
            const cancelLabel = options.cancelLabel || 'Cancel';
            const danger = Boolean(options.danger);
            const modal = openModal(`
                <div class="confirm-body">
                    <span class="confirm-icon${danger ? ' is-danger' : ''}">${icon(options.icon || 'alert-triangle', 23)}</span>
                    <h2 class="confirm-title" id="confirmDialogTitle">${esc(title)}</h2>
                    <p class="confirm-text">${esc(message)}</p>
                </div>
                <div class="modal-foot">
                    <button type="button" class="btn btn-outline" data-confirm="cancel">${esc(cancelLabel)}</button>
                    <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-confirm="ok">${icon(options.confirmIcon || 'check', 16)} ${esc(confirmLabel)}</button>
                </div>`, {
                className: 'modal-sm confirm-modal',
                labelledBy: 'confirmDialogTitle',
                onClose: () => finish(false),
            });
            if (!modal) { finish(false); return; }
            modal.addEventListener('click', (event) => {
                const button = event.target.closest('[data-confirm]');
                if (!button) return;
                if (button.dataset.confirm === 'ok') finish(true);
                else finish(false);
                closeModal();
            });
        });
    }

    function buildPreviewPayload(article) {
        return {
            slug: article.slug || '',
            categoryId: article.categoryId == null ? null : article.categoryId,
            coverImage: article.coverImage || '',
            primaryLanguage: article.primaryLanguage || 'fa',
            publishedAt: article.publishedAt || '',
            translations: article.translations || {},
        };
    }

    function previewCardHtml(item) {
        const lang = LANGUAGES.includes(item.language) ? item.language : 'fa';
        const dir = lang === 'en' ? 'ltr' : 'rtl';
        const paragraphs = Array.isArray(item.content) ? item.content : [];
        const contentHtml = paragraphs.length
            ? paragraphs.map((paragraph) => `<p dir="${dir}" lang="${lang}">${esc(paragraph)}</p>`).join('')
            : `<p class="preview-empty" dir="${dir}">No full content has been written for this language yet.</p>`;
        const categoryHtml = item.category && item.category.name
            ? `<span class="preview-category">${icon('folder', 12)} ${esc(item.category.name)}</span>`
            : '';
        const dateHtml = `<span class="preview-date">${icon('calendar', 13)} ${esc(formatDate(item.publishedAt))}</span>`;
        let sourceHtml = '';
        const sourceUrl = safeExternalUrl(item.sourceUrl);
        if (sourceUrl) {
            sourceHtml = `<div class="preview-source">Source: <a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(item.sourceName || sourceUrl)}</a></div>`;
        } else if (item.sourceName) {
            sourceHtml = `<div class="preview-source">Source: ${esc(item.sourceName)}</div>`;
        }
        const excerptHtml = item.excerpt ? `<p class="preview-excerpt" dir="${dir}" lang="${lang}">${esc(item.excerpt)}</p>` : '';
        return `
            <article class="preview-card">
                <div class="preview-media"><img src="${esc(safeImageUrl(item.coverImage))}" data-fallback="news" alt="Cover image preview"></div>
                <div class="preview-card-body">
                    <div class="preview-meta">${categoryHtml}${dateHtml}</div>
                    <h3 class="preview-title" dir="${dir}" lang="${lang}">${esc(item.title || 'Untitled article')}</h3>
                    ${excerptHtml}
                    <div class="preview-divider"></div>
                    <div class="preview-content">${contentHtml}</div>
                    ${sourceHtml}
                </div>
            </article>`;
    }

    async function openPreviewModal(options = {}) {
        const initialLang = LANGUAGES.includes(options.initialLang) ? options.initialLang : 'fa';
        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon('eye', 14)} Article preview</p>
                    <h2 id="previewModalTitle">${esc(options.title || 'Preview')}</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close preview">${icon('x', 18)}</button>
            </div>
            <div class="preview-toolbar">
                <p class="preview-note">${icon('info', 15)}<span>${esc(options.note || 'Nothing is published from this preview.')}</span></p>
                <div class="segmented" role="tablist" aria-label="Preview language">
                    ${LANG_META.map((lang) => `<button type="button" role="tab" class="segmented-btn" data-preview-lang="${lang.code}" aria-selected="false">${esc(lang.label)} <span class="segmented-native" dir="${lang.dir}">${esc(lang.native)}</span></button>`).join('')}
                </div>
            </div>
            <div class="modal-body preview-body" id="previewBody"></div>
            <div class="modal-foot preview-foot">
                <p class="preview-foot-text">${icon('shield', 14)} Only signed-in administrators can see this preview.</p>
                <button type="button" class="btn btn-outline" data-modal-close>${icon('x', 15)} Close preview</button>
            </div>`, {
            className: 'modal-lg preview-modal',
            labelledBy: 'previewModalTitle',
        });
        if (!modal) return;

        const body = modal.querySelector('#previewBody');
        const cache = {};
        let currentLang = initialLang;
        let requestSeq = 0;
        let closed = false;

        function updateTabs() {
            modal.querySelectorAll('[data-preview-lang]').forEach((button) => {
                const on = button.dataset.previewLang === currentLang;
                button.classList.toggle('is-active', on);
                button.setAttribute('aria-selected', String(on));
            });
        }

        async function load(lang) {
            currentLang = lang;
            updateTabs();
            if (cache[lang]) {
                body.innerHTML = previewCardHtml(cache[lang]);
                return;
            }
            body.innerHTML = `<div class="loading-panel">${'<span class="spinner spinner-brand" aria-hidden="true"></span>'}<p>Preparing preview…</p></div>`;
            const seq = ++requestSeq;
            try {
                const payload = await options.getPayload();
                const res = await api(`/api/admin/news/preview?lang=${encodeURIComponent(lang)}`, { method: 'POST', json: payload || {} });
                if (closed || seq !== requestSeq || !modal.isConnected) return;
                cache[lang] = res.preview || {};
                body.innerHTML = previewCardHtml(cache[lang]);
            } catch (error) {
                if (closed || seq !== requestSeq) return;
                body.innerHTML = `<div class="preview-error">${icon('alert-triangle', 22)}<p>${esc(error.message || 'The preview could not be loaded.')}</p></div>`;
            }
        }

        modal.addEventListener('click', (event) => {
            const tab = event.target.closest('[data-preview-lang]');
            if (tab) load(tab.dataset.previewLang);
        });
        if (typeof MutationObserver !== 'undefined') {
            const observer = new MutationObserver(() => {
                if (!modal.isConnected) { closed = true; observer.disconnect(); }
            });
            const root = $('#modalRoot');
            if (root) observer.observe(root, { childList: true });
        }
        await load(initialLang);
    }

    async function previewArticleById(id) {
        try {
            const res = await api(`/api/admin/news/${id}`);
            const article = res.article;
            await openPreviewModal({
                getPayload: async () => buildPreviewPayload(article),
                initialLang: article.primaryLanguage || 'fa',
                title: 'Preview article',
                note: 'Nothing is published from this preview. This is how the article card looks on the website.',
            });
        } catch (error) {
            toast(error.message || 'The preview could not be opened.', 'error');
        }
    }

    /* ======================================================================
       Session, login and shell
       ====================================================================== */

    function showLoginError(message) {
        const errorBox = $('#loginError');
        if (!errorBox) return;
        errorBox.textContent = message || '';
        errorBox.hidden = !message;
    }

    function hideLoginError() {
        showLoginError('');
    }

    function setLoginBusy(busy) {
        const button = $('#loginSubmit');
        if (!button) return;
        const label = button.querySelector('.btn-label');
        button.disabled = Boolean(busy);
        button.classList.toggle('is-busy', Boolean(busy));
        if (label) {
            if (busy) {
                if (!button.dataset.idleLabel) button.dataset.idleLabel = label.textContent;
                label.textContent = 'Signing in…';
            } else if (button.dataset.idleLabel) {
                label.textContent = button.dataset.idleLabel;
            }
        }
    }

    function toggleLoginPassword() {
        const input = $('#loginPassword');
        const button = $('#togglePassword');
        if (!input || !button) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        button.setAttribute('aria-pressed', String(show));
        const host = button.querySelector('[data-icon]');
        if (host) setIcon(host, show ? 'eye-off' : 'eye', 18);
        input.focus({ preventScroll: true });
    }

    function applyUserUI() {
        if (!state.user) return;
        const username = state.user.username || 'admin';
        const initial = username.charAt(0).toUpperCase();
        const avatar = $('#sidebarAvatar');
        const name = $('#sidebarUserName');
        const role = $('#sidebarUserRole');
        const chip = $('#topbarRole');
        if (avatar) avatar.textContent = initial;
        if (name) name.textContent = username;
        if (role) role.textContent = roleLabel(state.user.role);
        if (chip) {
            chip.textContent = roleLabel(state.user.role);
            chip.classList.toggle('role-editor', state.user.role !== 'admin');
        }
    }

    function resetSessionState() {
        state.user = null;
        state.csrfToken = null;
        state.preAuthCsrf = null;
        state.loginBusy = false;
        state.categories = [];
        state.categoriesLoaded = false;
        state.uploadLimits = {
            maxUploadBytes: DEFAULT_LIMITS.maxUploadBytes,
            maxUploadMb: DEFAULT_LIMITS.maxUploadMb,
            allowedMimes: DEFAULT_IMAGE_MIMES.slice(),
        };
        state.limitsLoaded = false;
        state.media = null;
        state.newsList = null;
        state.editor = null;
        state.editorDirty = false;
        state.route = { name: 'login', id: null };
        state.viewToken += 1;
    }

    function showLogin(message) {
        const boot = $('#bootScreen');
        const shell = $('#adminShell');
        const login = $('#loginView');
        if (boot) boot.hidden = true;
        if (shell) shell.hidden = true;
        if (login) login.hidden = false;
        $('#modalRoot').innerHTML = '';
        activeModal = null;
        document.body.classList.remove('modal-open');
        state.viewToken += 1;
        if (message) showLoginError(message);
        else hideLoginError();
        const userInput = $('#loginUsername');
        if (userInput) setTimeout(() => { try { userInput.focus({ preventScroll: true }); } catch (error) { /* ignore */ } }, 40);
    }

    function handleSessionExpired() {
        if (!state.user) return;
        resetSessionState();
        closeSidebar();
        closeModal();
        showLogin('Your session has expired. Please sign in again.');
        refreshPreAuth();
    }

    async function refreshPreAuth() {
        try {
            const session = await api('/api/admin/session', { auth: false });
            if (session && session.authenticated) return session;
            state.preAuthCsrf = (session && session.preAuthCsrfToken) || null;
            return session;
        } catch (error) {
            state.preAuthCsrf = null;
            return null;
        }
    }

    async function handleLoginSubmit(event) {
        event.preventDefault();
        if (state.loginBusy) return;
        const usernameInput = $('#loginUsername');
        const passwordInput = $('#loginPassword');
        if (!usernameInput || !passwordInput) return;
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        if (!username || !password) {
            showLoginError('Enter both your username and password.');
            (username ? passwordInput : usernameInput).focus();
            return;
        }
        hideLoginError();
        state.loginBusy = true;
        setLoginBusy(true);
        try {
            if (!state.preAuthCsrf) await refreshPreAuth();
            if (!state.preAuthCsrf) {
                showLoginError('The security token could not be loaded. Refresh the page and try again.');
                return;
            }
            const payload = await api('/api/admin/login', {
                method: 'POST',
                json: { username, password },
                auth: false,
            });
            if (!payload || !payload.user || !payload.csrfToken) {
                showLoginError('Unexpected response from the server. Please try again.');
                return;
            }
            state.user = payload.user;
            state.csrfToken = payload.csrfToken;
            state.preAuthCsrf = null;
            const form = $('#loginForm');
            if (form) form.reset();
            hideLoginError();
            enterApp();
            toast(`Welcome back, ${payload.user.username}.`, 'success');
        } catch (error) {
            if (error.status === 403) state.preAuthCsrf = null;
            showLoginError(error.message || 'Sign in failed. Please try again.');
            passwordInput.value = '';
            passwordInput.focus();
            if (error.status === 403) refreshPreAuth();
        } finally {
            state.loginBusy = false;
            setLoginBusy(false);
        }
    }

    function enterApp() {
        const boot = $('#bootScreen');
        const login = $('#loginView');
        const shell = $('#adminShell');
        if (boot) boot.hidden = true;
        if (login) login.hidden = true;
        if (shell) shell.hidden = false;
        applyUserUI();
        if (!state.hashBound) {
            window.addEventListener('hashchange', () => {
                if (!state.user) return;
                closeSidebar();
                renderRoute();
            });
            state.hashBound = true;
        }
        renderRoute();
    }

    async function doLogout() {
        const ok = await confirmDialog({
            title: 'Sign out of the admin panel?',
            message: 'You will need to enter your password again to manage news and media.',
            confirmLabel: 'Sign out',
            cancelLabel: 'Stay signed in',
            icon: 'logout',
        });
        if (!ok) return;
        try {
            await api('/api/admin/logout', { method: 'POST' });
        } catch (error) {
            /* The local session is cleared below even if the server session already expired. */
        }
        resetSessionState();
        closeSidebar();
        closeModal();
        const form = $('#loginForm');
        if (form) form.reset();
        hideLoginError();
        try { history.replaceState(null, '', '#/dashboard'); } catch (error) { /* ignore */ }
        showLogin();
        toast('You have been signed out.', 'info');
        refreshPreAuth();
    }

    function closeSidebar() {
        const shell = $('#adminShell');
        if (shell) shell.classList.remove('sidebar-open');
    }

    async function checkSession() {
        try {
            const session = await api('/api/admin/session', { auth: false });
            if (session && session.authenticated && session.user && session.csrfToken) {
                state.user = session.user;
                state.csrfToken = session.csrfToken;
                state.preAuthCsrf = null;
                enterApp();
                return;
            }
            state.preAuthCsrf = (session && session.preAuthCsrfToken) || null;
            showLogin();
        } catch (error) {
            showLogin(error && error.status === 0 ? 'Could not reach the server. Check your connection and refresh.' : 'Could not start a secure session. Refresh the page and try again.');
        }
    }

    /* ======================================================================
       Router and shared view helpers
       ====================================================================== */

    function parseRoute(hash) {
        const raw = String(hash == null ? location.hash : hash).replace(/^#\/?/, '').split('?')[0];
        const parts = raw.split('/').filter(Boolean).map((part) => {
            try { return decodeURIComponent(part); } catch (error) { return part; }
        });
        if (!parts.length || (parts.length === 1 && parts[0] === 'dashboard')) return { name: 'dashboard', id: null };
        if (parts[0] === 'news') {
            if (parts.length === 2 && parts[1] === 'new') return { name: 'news-editor', id: null };
            if (parts.length === 3 && /^\d+$/.test(parts[1]) && parts[2] === 'edit') return { name: 'news-editor', id: Number(parts[1]) };
            if (parts.length === 1) return { name: 'news', id: null };
            return { name: 'dashboard', id: null, unknown: true };
        }
        if (parts.length === 1 && parts[0] === 'categories') return { name: 'categories', id: null };
        if (parts.length === 1 && parts[0] === 'images') return { name: 'images', id: null };
        return { name: 'dashboard', id: null, unknown: true };
    }

    const ROUTE_TITLES = {
        dashboard: 'Dashboard',
        news: 'News Management',
        'news-editor': 'Article Editor',
        categories: 'Categories',
        images: 'Media Library',
    };

    const NAV_ALIASES = { 'news-editor': 'news' };

    function updateNav(route) {
        const active = NAV_ALIASES[route.name] || route.name;
        $$('.nav-link[data-nav]').forEach((link) => {
            const on = link.dataset.nav === active;
            link.classList.toggle('is-active', on);
            if (on) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    }

    function renderRoute() {
        if (!state.user) return;
        const route = parseRoute();
        if (route.unknown) {
            route.unknown = false;
            route.name = 'dashboard';
            try { history.replaceState(null, '', '#/dashboard'); } catch (error) { /* ignore */ }
        }
        state.route = route;
        state.viewToken += 1;
        const token = state.viewToken;
        if (route.name !== 'news-editor') {
            state.editor = null;
            state.editorDirty = false;
        }
        if (route.name !== 'news') state.newsList = null;
        updateNav(route);
        closeSidebar();
        const title = $('#topbarTitle');
        if (title) {
            if (route.name === 'news-editor') title.textContent = route.id ? `Edit Article #${route.id}` : 'New Article';
            else title.textContent = ROUTE_TITLES[route.name] || 'Dashboard';
        }
        try { window.scrollTo(0, 0); } catch (error) { /* ignore */ }
        if (route.name === 'dashboard') renderDashboard(token);
        else if (route.name === 'news') renderNewsList(token);
        else if (route.name === 'news-editor') renderNewsEditor(token, route.id);
        else if (route.name === 'categories') renderCategories(token);
        else if (route.name === 'images') renderImages(token);
    }

    function pageHead(options) {
        return `
            <div class="page-head">
                <div class="page-head-copy">
                    ${options.eyebrow ? `<p class="page-eyebrow">${esc(options.eyebrow)}</p>` : ''}
                    <h1 class="page-title">${esc(options.title || '')}</h1>
                    ${options.subtitle ? `<p class="page-subtitle">${esc(options.subtitle)}</p>` : ''}
                </div>
                ${options.actions ? `<div class="page-head-actions">${options.actions}</div>` : ''}
            </div>`;
    }

    function loadingPanel(text) {
        return `<div class="loading-panel" role="status"><span class="spinner spinner-brand" aria-hidden="true"></span><p>${esc(text || 'Loading…')}</p></div>`;
    }

    function loadingInline(text) {
        return `<div class="loading-inline" role="status"><span class="spinner spinner-sm spinner-brand" aria-hidden="true"></span><span>${esc(text || 'Loading…')}</span></div>`;
    }

    function errorPanelHtml(title, message, options = {}) {
        const retry = options.retry !== false;
        return `
            <div class="panel error-panel" role="alert">
                <span class="error-panel-icon">${icon(options.icon || 'alert-triangle', 24)}</span>
                <h2>${esc(title)}</h2>
                <p>${esc(message || 'Something went wrong. Please try again.')}</p>
                ${retry ? `<div class="error-actions"><button type="button" class="btn btn-outline" data-action="retry-view">${icon('refresh', 15)} Try again</button></div>` : ''}
            </div>`;
    }

    async function runWithBusy(button, task) {
        if (!button || button.dataset.busy === '1') return undefined;
        const previousDisabled = Boolean(button.disabled);
        button.dataset.busy = '1';
        button.disabled = true;
        button.classList.add('is-busy');
        try {
            return await task();
        } finally {
            if (button.isConnected) {
                button.disabled = previousDisabled;
                button.classList.remove('is-busy');
                delete button.dataset.busy;
            }
        }
    }

    /* ======================================================================
       Dashboard
       ====================================================================== */

    function statCardHtml(options) {
        const tag = options.href ? 'a' : 'div';
        const attrs = options.href
            ? ` href="${esc(options.href)}" aria-label="${esc(`${options.label}: ${options.value}`)}"`
            : '';
        return `
            <${tag} class="stat-card${options.primary ? ' stat-card-primary' : ''}"${attrs}>
                <div class="stat-card-top">
                    <span class="stat-icon">${icon(options.iconName, 20)}</span>
                    ${options.href ? `<span class="stat-arrow">${icon('arrow-up-right', 17)}</span>` : ''}
                </div>
                <div class="stat-copy">
                    <div class="stat-number">${esc(options.value)}</div>
                    <div class="stat-label">${esc(options.label)}</div>
                </div>
            </${tag}>`;
    }

    function recentItemHtml(item) {
        return `
            <a class="recent-item" href="#/news/${esc(item.id)}/edit">
                <img class="recent-thumb" src="${esc(safeImageUrl(item.coverImage))}" data-fallback="news" alt="" loading="lazy">
                <div class="recent-copy">
                    <div class="recent-title" dir="auto">${esc(item.title || 'Untitled draft')}</div>
                    <div class="recent-meta">
                        ${statusBadge('published')}
                        <span>${esc(item.category && item.category.name ? item.category.name : 'Uncategorised')}</span>
                        <span class="dot">•</span>
                        <span>${esc(formatDate(item.publishedAt))}</span>
                    </div>
                </div>
                <span class="recent-arrow">${icon('chevron-right', 17)}</span>
            </a>`;
    }

    async function renderDashboard(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading dashboard…');
        try {
            const data = await api('/api/admin/dashboard');
            if (token !== state.viewToken) return;
            const stats = data.stats || {};
            const recent = Array.isArray(data.recentPublished) ? data.recentPublished : [];
            const admin = isAdmin();

            const quickActions = [
                { href: '#/news/new', iconName: 'plus', title: 'Write a new article', text: 'Create a draft in Dari, Pashto and English' },
                { href: '#/images', iconName: 'image', title: 'Open media library', text: 'Upload, replace and manage cover images' },
                { href: '#/categories', iconName: 'folder', title: admin ? 'Manage categories' : 'View categories', text: admin ? 'Add, edit or remove news categories' : 'See the categories used for news filtering' },
            ];

            content.innerHTML = `
                ${pageHead({
                    eyebrow: 'Overview',
                    title: `Welcome back, ${state.user.username}`,
                    subtitle: admin
                        ? 'Here is what is happening across the Visa Guide AF news feed. Publish verified updates for Afghan nationals in three languages.'
                        : 'Here is what is happening across the Visa Guide AF news feed. You can write, edit and publish articles in three languages.',
                    actions: `<a class="btn btn-primary" href="#/news/new">${icon('plus', 17)} New article</a>
                              <a class="btn btn-outline" href="#/news">${icon('newspaper', 16)} All news</a>`,
                })}

                <section class="stat-grid" aria-label="News overview">
                    ${statCardHtml({ label: 'Published articles', value: stats.published || 0, iconName: 'check-circle', href: '#/news', primary: true })}
                    ${statCardHtml({ label: 'Draft articles', value: stats.drafts || 0, iconName: 'file-text', href: '#/news' })}
                    ${statCardHtml({ label: 'Categories', value: stats.categories || 0, iconName: 'folder', href: '#/categories' })}
                    ${statCardHtml({ label: 'Images in library', value: stats.images || 0, iconName: 'image', href: '#/images' })}
                </section>

                <div class="dashboard-grid">
                    <section class="panel" aria-labelledby="recentHeading">
                        <div class="panel-head">
                            <div>
                                <h2 id="recentHeading">Recent published articles</h2>
                                <p>The newest articles currently live on the website.</p>
                            </div>
                            <a class="btn btn-ghost btn-sm" href="#/news">View all ${icon('arrow-right', 14)}</a>
                        </div>
                        ${recent.length
                            ? `<div class="recent-list">${recent.map(recentItemHtml).join('')}</div>`
                            : `<div class="dash-empty"><span class="icon-wrap">${icon('newspaper', 22)}</span><p>No articles have been published yet. Create an article and publish it to see it here.</p></div>`}
                    </section>

                    <aside class="dashboard-side">
                        <section class="panel" aria-labelledby="quickHeading">
                            <div class="panel-head panel-head-compact">
                                <div><h2 id="quickHeading" class="panel-title">Quick actions</h2></div>
                            </div>
                            <div class="quick-actions">
                                ${quickActions.map((action) => `
                                    <a class="quick-action" href="${esc(action.href)}">
                                        <span class="quick-action-icon">${icon(action.iconName, 18)}</span>
                                        <span class="quick-action-copy">
                                            <span class="quick-action-title">${esc(action.title)}</span>
                                            <span class="quick-action-text">${esc(action.text)}</span>
                                        </span>
                                        <span class="recent-arrow">${icon('chevron-right', 16)}</span>
                                    </a>`).join('')}
                            </div>
                        </section>

                        <section class="panel" aria-labelledby="workflowHeading">
                            <div class="panel-head panel-head-compact">
                                <div><h2 id="workflowHeading" class="panel-title">Publishing workflow</h2></div>
                            </div>
                            <ol class="workflow-steps">
                                <li class="workflow-step">
                                    <span class="workflow-step-num">1</span>
                                    <div>
                                        <div class="workflow-step-title">Write in three languages</div>
                                        <div class="workflow-step-text">Add a title, short description and full content for Dari, Pashto and English.</div>
                                    </div>
                                </li>
                                <li class="workflow-step">
                                    <span class="workflow-step-num">2</span>
                                    <div>
                                        <div class="workflow-step-title">Upload a cover image</div>
                                        <div class="workflow-step-text">JPG, PNG, WebP or GIF from your device. Images are validated and stored safely.</div>
                                    </div>
                                </li>
                                <li class="workflow-step">
                                    <span class="workflow-step-num">3</span>
                                    <div>
                                        <div class="workflow-step-title">Preview and publish</div>
                                        <div class="workflow-step-text">Check the card exactly as visitors will see it, then publish it to the homepage.</div>
                                    </div>
                                </li>
                            </ol>
                        </section>
                    </aside>
                </div>`;
            hydrateIcons(content);
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Dashboard could not be loaded', error.message);
        }
    }

    /* ======================================================================
       News management — list
       ====================================================================== */

    function newsListQuery(list) {
        const params = new URLSearchParams();
        if (list.filters.status) params.set('status', list.filters.status);
        if (list.filters.category) params.set('category', list.filters.category);
        if (list.filters.search) params.set('search', list.filters.search);
        params.set('page', String(list.filters.page));
        params.set('limit', String(list.limit));
        return params.toString();
    }

    function newsRowsHtml(list) {
        const activeFilters = Boolean(list.filters.status || list.filters.category || list.filters.search);
        if (!list.items.length) {
            return `
                <div class="empty-state">
                    <span class="empty-state-icon">${icon('newspaper', 24)}</span>
                    <h3 class="empty-state-title">${activeFilters ? 'No articles match these filters' : 'No articles yet'}</h3>
                    <p class="empty-state-text">${activeFilters
                        ? 'Try a different keyword, status or category to find the article you are looking for.'
                        : 'Create your first news article. You can save it as a draft, preview it and publish it when it is ready.'}</p>
                    <div class="empty-state-actions">
                        ${activeFilters
                            ? `<button type="button" class="btn btn-outline" data-action="news-clear-filters">${icon('refresh', 15)} Clear filters</button>`
                            : `<a class="btn btn-primary" href="#/news/new">${icon('plus', 16)} New article</a>`}
                    </div>
                </div>`;
        }

        const page = list.pagination.page || list.filters.page;
        const limit = list.pagination.limit || list.limit;
        const total = list.pagination.total || list.items.length;
        const from = total === 0 ? 0 : (page - 1) * limit + 1;
        const to = Math.min(total, from + list.items.length - 1);
        const totalPages = Math.max(1, list.pagination.totalPages || Math.ceil(total / limit));

        const rows = list.items.map((item) => {
            const title = item.title || 'Untitled draft';
            const editHref = `#/news/${item.id}/edit`;
            const published = item.status === 'published';
            return `
                <tr data-news-row="${esc(item.id)}">
                    <td data-label="Article">
                        <div class="article-cell">
                            <img class="table-thumb" src="${esc(safeImageUrl(item.coverImage))}" data-fallback="news" alt="" loading="lazy">
                            <div class="article-cell-copy">
                                <a class="article-link" href="${editHref}" dir="auto">${esc(title)}</a>
                                <div class="article-slug">/${esc(item.slug || '')}</div>
                            </div>
                        </div>
                    </td>
                    <td data-label="Category">
                        ${item.category && item.category.name
                            ? `<span class="category-pill">${icon('folder', 12)} ${esc(item.category.name)}</span>`
                            : `<span class="muted">Uncategorised</span>`}
                    </td>
                    <td data-label="Languages"><div class="lang-chips">${langChips(item.availableLanguages)}</div></td>
                    <td data-label="Status">${statusBadge(item.status)}</td>
                    <td data-label="Publication date" class="cell-date">${esc(item.publishedAt ? formatDate(item.publishedAt) : '—')}</td>
                    <td class="cell-actions" data-label="Actions">
                        <div class="row-actions">
                            <button class="icon-btn" type="button" data-news-action="preview" data-id="${esc(item.id)}" title="Preview article" aria-label="Preview ${esc(title)}">${icon('eye', 16)}</button>
                            <a class="icon-btn" href="${editHref}" title="Edit article" aria-label="Edit ${esc(title)}">${icon('pencil', 15)}</a>
                            ${published
                                ? `<button class="icon-btn icon-btn-warn" type="button" data-news-action="unpublish" data-id="${esc(item.id)}" title="Move back to drafts" aria-label="Unpublish ${esc(title)}">${icon('file-text', 15)}</button>`
                                : `<button class="icon-btn icon-btn-success" type="button" data-news-action="publish" data-id="${esc(item.id)}" title="Publish article" aria-label="Publish ${esc(title)}">${icon('send', 15)}</button>`}
                            ${isAdmin()
                                ? `<button class="icon-btn icon-btn-danger" type="button" data-news-action="delete" data-id="${esc(item.id)}" title="Delete article" aria-label="Delete ${esc(title)}">${icon('trash', 15)}</button>`
                                : ''}
                        </div>
                    </td>
                </tr>`;
        }).join('');

        return `
            <table class="data-table news-table">
                <thead>
                    <tr>
                        <th scope="col">Article</th>
                        <th scope="col">Category</th>
                        <th scope="col">Languages</th>
                        <th scope="col">Status</th>
                        <th scope="col">Publication date</th>
                        <th scope="col" class="th-actions">Actions</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
            <div class="table-footer">
                <p class="table-count">Showing ${esc(from)}–${esc(to)} of ${esc(total)} article${total === 1 ? '' : 's'}</p>
                <div class="pager">
                    <button class="btn btn-outline btn-sm" type="button" data-news-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>${icon('chevron-left', 15)} Previous</button>
                    <span class="pager-label">Page ${esc(page)} of ${esc(totalPages)}</span>
                    <button class="btn btn-outline btn-sm" type="button" data-news-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Next ${icon('chevron-right', 15)}</button>
                </div>
            </div>`;
    }

    async function loadNewsListResults(token) {
        const list = state.newsList;
        if (!list) return;
        const results = $('#newsListResults');
        if (!results) return;
        if (!list.items.length) results.innerHTML = loadingInline('Loading articles…');
        try {
            const data = await api(`/api/admin/news?${newsListQuery(list)}`);
            if (token !== state.viewToken || state.newsList !== list) return;
            const pagination = data.pagination || {};
            const items = Array.isArray(data.items) ? data.items : [];
            const totalPages = Math.max(1, Number(pagination.totalPages) || 1);
            if (!items.length && Number(pagination.total) > 0 && list.filters.page > totalPages) {
                list.filters.page = totalPages;
                await loadNewsListResults(token);
                return;
            }
            list.items = items;
            list.pagination = {
                page: Number(pagination.page) || list.filters.page,
                limit: Number(pagination.limit) || list.limit,
                total: Number(pagination.total) || 0,
                totalPages: Number(pagination.totalPages) || 0,
                hasMore: Boolean(pagination.hasMore),
            };
            list.error = null;
            results.innerHTML = newsRowsHtml(list);
        } catch (error) {
            if (token !== state.viewToken || state.newsList !== list) return;
            if (error.status === 401) return;
            list.error = error.message || 'Articles could not be loaded.';
            results.innerHTML = `
                <div class="table-message" role="alert">
                    <p>${esc(list.error)}</p>
                    <button type="button" class="btn btn-outline btn-sm" data-action="refresh-news">${icon('refresh', 14)} Try again</button>
                </div>`;
        }
    }

    async function renderNewsList(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading articles…');
        try {
            const categories = await loadCategories().catch(() => state.categories || []);
            if (token !== state.viewToken) return;
            const list = {
                items: [],
                pagination: { page: 1, limit: 20, total: 0, totalPages: 0, hasMore: false },
                filters: { status: '', category: '', search: '', page: 1 },
                limit: 20,
                error: null,
            };
            state.newsList = list;

            content.innerHTML = `
                ${pageHead({
                    eyebrow: 'Content',
                    title: 'News Management',
                    subtitle: 'Write, review and publish immigration updates in Dari, Pashto and English. Drafts stay private until you publish them.',
                    actions: `<a class="btn btn-primary" href="#/news/new">${icon('plus', 17)} New article</a>`,
                })}
                <section class="panel panel-table">
                    <div class="toolbar" role="search">
                        <div class="search-box">
                            <span class="search-box-icon">${icon('search', 17)}</span>
                            <input id="newsSearch" class="input search-input" type="search" placeholder="Search titles or descriptions…" maxlength="100" aria-label="Search articles" autocomplete="off">
                        </div>
                        <div class="toolbar-selects">
                            <label class="select-wrap">
                                <span class="sr-only">Filter by status</span>
                                <select id="newsStatusFilter" class="input select">
                                    <option value="">All statuses</option>
                                    <option value="published">Published</option>
                                    <option value="draft">Drafts</option>
                                </select>
                            </label>
                            <label class="select-wrap">
                                <span class="sr-only">Filter by category</span>
                                <select id="newsCategoryFilter" class="input select">
                                    <option value="">All categories</option>
                                    ${categories.map((category) => `<option value="${esc(category.slug)}">${esc(category.name)}</option>`).join('')}
                                </select>
                            </label>
                            <button type="button" class="btn btn-outline btn-sm toolbar-refresh" data-action="refresh-news" title="Refresh list" aria-label="Refresh list">${icon('refresh', 15)}<span>Refresh</span></button>
                        </div>
                    </div>
                    <div id="newsListResults" class="table-wrap" aria-live="polite"></div>
                </section>`;
            hydrateIcons(content);

            const searchInput = $('#newsSearch');
            const statusFilter = $('#newsStatusFilter');
            const categoryFilter = $('#newsCategoryFilter');

            if (searchInput) {
                searchInput.addEventListener('input', debounce(() => {
                    if (state.newsList !== list) return;
                    list.filters.search = searchInput.value.trim();
                    list.filters.page = 1;
                    loadNewsListResults(token);
                }, 320));
            }
            if (statusFilter) {
                statusFilter.addEventListener('change', () => {
                    if (state.newsList !== list) return;
                    list.filters.status = statusFilter.value;
                    list.filters.page = 1;
                    loadNewsListResults(token);
                });
            }
            if (categoryFilter) {
                categoryFilter.addEventListener('change', () => {
                    if (state.newsList !== list) return;
                    list.filters.category = categoryFilter.value;
                    list.filters.page = 1;
                    loadNewsListResults(token);
                });
            }
            await loadNewsListResults(token);
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('News list could not be loaded', error.message);
        }
    }

    function clearNewsFilters() {
        const list = state.newsList;
        if (!list) return;
        list.filters = { status: '', category: '', search: '', page: 1 };
        const searchInput = $('#newsSearch');
        const statusFilter = $('#newsStatusFilter');
        const categoryFilter = $('#newsCategoryFilter');
        if (searchInput) searchInput.value = '';
        if (statusFilter) statusFilter.value = '';
        if (categoryFilter) categoryFilter.value = '';
        loadNewsListResults(state.viewToken);
    }

    async function handleNewsRowAction(action, item, button) {
        const list = state.newsList;
        if (!list || !item) return;
        const id = Number(item.id);
        const title = item.title || 'this article';

        if (action === 'preview') {
            previewArticleById(id);
            return;
        }

        if (action === 'publish') {
            const ok = await confirmDialog({
                title: 'Publish this article?',
                message: `“${title}” will appear on the public news feed immediately. It must be complete in Dari, Pashto and English, with a category and cover image.`,
                confirmLabel: 'Publish article',
                icon: 'send',
            });
            if (!ok) return;
            await runWithBusy(button, async () => {
                try {
                    await api(`/api/admin/news/${id}/publish`, { method: 'POST', json: {} });
                    toast('Article published — it is now live on the website.', 'success');
                    if (state.newsList === list) await loadNewsListResults(state.viewToken);
                } catch (error) {
                    if (error.status === 401) return;
                    if (error.status === 422) {
                        toast(`${error.message} Open the article to complete the highlighted fields.`, 'error');
                    } else {
                        toast(error.message || 'The article could not be published.', 'error');
                    }
                }
            });
            return;
        }

        if (action === 'unpublish') {
            const ok = await confirmDialog({
                title: 'Move this article back to drafts?',
                message: `“${title}” will be hidden from the public website immediately. You can publish it again at any time.`,
                confirmLabel: 'Unpublish',
                icon: 'file-text',
            });
            if (!ok) return;
            await runWithBusy(button, async () => {
                try {
                    await api(`/api/admin/news/${id}/unpublish`, { method: 'POST', json: {} });
                    toast('Article moved to drafts and hidden from the website.', 'success');
                    if (state.newsList === list) await loadNewsListResults(state.viewToken);
                } catch (error) {
                    if (error.status === 401) return;
                    toast(error.message || 'The article could not be unpublished.', 'error');
                }
            });
            return;
        }

        if (action === 'delete') {
            if (!isAdmin()) {
                toast('Only administrators can delete articles.', 'error');
                return;
            }
            const ok = await confirmDialog({
                title: 'Delete this article permanently?',
                message: `“${title}” and all of its language versions will be removed. The cover image stays in the media library. This cannot be undone.`,
                confirmLabel: 'Delete article',
                cancelLabel: 'Keep article',
                danger: true,
                icon: 'trash',
            });
            if (!ok) return;
            await runWithBusy(button, async () => {
                try {
                    await api(`/api/admin/news/${id}`, { method: 'DELETE' });
                    toast('Article deleted.', 'success');
                    if (state.newsList !== list) return;
                    if (list.filters.page > 1 && list.items.length === 1) list.filters.page -= 1;
                    await loadNewsListResults(state.viewToken);
                } catch (error) {
                    if (error.status === 401) return;
                    toast(error.message || 'The article could not be deleted.', 'error');
                }
            });
        }
    }

    /* ======================================================================
       News editor
       ====================================================================== */

    function normalizeArticleTranslation(translation) {
        const t = translation && typeof translation === 'object' ? translation : {};
        return {
            title: t.title || '',
            shortDescription: t.shortDescription || '',
            fullContent: t.fullContent || '',
            sourceName: t.sourceName || '',
            sourceUrl: t.sourceUrl || '',
        };
    }

    function translationComplete(translation) {
        const t = translation || {};
        return Boolean(t.title && t.title.trim().length >= 3
            && t.shortDescription && t.shortDescription.trim().length >= 10
            && t.fullContent && t.fullContent.trim().length >= 20);
    }

    function newEditorState() {
        return {
            id: null,
            slug: '',
            categoryId: '',
            coverImage: '',
            primaryLanguage: 'fa',
            publishedAt: toLocalDateTime(new Date()),
            status: 'draft',
            translations: emptyTranslations(),
            activeLang: 'fa',
            errors: {},
            coverError: '',
            saving: false,
            coverUploading: false,
            dirty: false,
        };
    }

    function editorStateFromArticle(article, activeLang) {
        const translations = {};
        for (const lang of LANGUAGES) {
            translations[lang] = normalizeArticleTranslation(article.translations && article.translations[lang]);
        }
        return {
            id: article.id ? Number(article.id) : null,
            slug: article.slug || '',
            categoryId: article.categoryId == null || article.categoryId === '' ? '' : Number(article.categoryId),
            coverImage: article.coverImage || '',
            primaryLanguage: LANGUAGES.includes(article.primaryLanguage) ? article.primaryLanguage : 'fa',
            publishedAt: toLocalDateTime(article.publishedAt),
            status: article.status === 'published' ? 'published' : 'draft',
            translations,
            activeLang: LANGUAGES.includes(activeLang) ? activeLang : 'fa',
            errors: {},
            coverError: '',
            saving: false,
            coverUploading: false,
            dirty: false,
        };
    }

    function buildEditorPayload(ed, status) {
        const translations = {};
        for (const lang of LANGUAGES) translations[lang] = { ...ed.translations[lang] };
        return {
            slug: (ed.slug || '').trim(),
            categoryId: ed.categoryId === '' || ed.categoryId == null ? null : Number(ed.categoryId),
            coverImage: ed.coverImage || '',
            primaryLanguage: ed.primaryLanguage,
            publishedAt: fromLocalDateTime(ed.publishedAt),
            status: status === 'published' ? 'published' : 'draft',
            translations,
        };
    }

    async function renderNewsEditor(token, id) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel(id ? 'Loading article…' : 'Preparing editor…');
        try {
            const articlePromise = id ? api(`/api/admin/news/${id}`) : Promise.resolve(null);
            const results = await Promise.all([
                loadCategories().catch(() => null),
                ensureUploadLimits().catch(() => null),
                articlePromise,
            ]);
            if (token !== state.viewToken) return;
            const articleRes = results[2];
            if (id) {
                if (!articleRes || !articleRes.article) throw new ApiError(404, 'Article not found.');
                state.editor = editorStateFromArticle(articleRes.article, 'fa');
            } else {
                state.editor = newEditorState();
            }
            state.editorDirty = false;
            paintEditor();
        } catch (error) {
            if (token !== state.viewToken) return;
            if (error.status === 404) {
                content.innerHTML = `
                    <div class="panel error-panel" role="alert">
                        <span class="error-panel-icon">${icon('file-text', 24)}</span>
                        <h2>Article not found</h2>
                        <p>This article may have been deleted or the link is incorrect.</p>
                        <div class="error-actions"><a class="btn btn-primary" href="#/news">${icon('arrow-left', 16)} Back to news</a></div>
                    </div>`;
            } else if (error.status !== 401) {
                content.innerHTML = errorPanelHtml('The editor could not be loaded', error.message);
            }
        }
    }

    function paintEditor() {
        const ed = state.editor;
        if (!ed) return;
        const content = $('#pageContent');
        const isNew = !ed.id;
        const isPublished = ed.status === 'published';
        const categories = state.categories || [];
        const limits = state.uploadLimits;
        const directory = '/uploads/';

        content.innerHTML = `
            <form id="newsEditorForm" class="editor-form" novalidate autocomplete="off">
                ${pageHead({
                    eyebrow: isNew ? 'New article' : (isPublished ? 'Published article' : 'Draft article'),
                    title: isNew ? 'Create a new article' : 'Edit article',
                    subtitle: isNew
                        ? 'Write the story in Dari, Pashto and English, upload a cover image, preview it and publish when ready.'
                        : 'Update the content, cover image or publishing settings. Save your changes before leaving this page.',
                    actions: `<a class="btn btn-ghost" href="#/news">${icon('arrow-left', 16)} Back to news</a>`,
                })}
                <div class="editor-layout">
                    <div class="editor-main">
                        <section class="panel editor-panel" aria-labelledby="contentHeading">
                            <div class="panel-head panel-head-compact">
                                <div>
                                    <h2 class="panel-title" id="contentHeading">Article content</h2>
                                    <p class="panel-subtitle">Each language has its own title, summary and full content. All three are required to publish.</p>
                                </div>
                                <div class="editor-status">${statusBadge(ed.status)}</div>
                            </div>
                            <div class="lang-tabs" role="tablist" aria-label="Article language">
                                ${LANG_META.map((lang) => `
                                    <button type="button" role="tab" class="lang-tab" id="langTab-${lang.code}" data-lang-tab="${lang.code}" aria-controls="langFields" aria-selected="false">
                                        <span class="lang-tab-native" dir="${lang.dir}">${esc(lang.native)}</span>
                                        <span class="lang-tab-label">${esc(lang.label)}</span>
                                        <span class="lang-tab-state" data-lang-state="${lang.code}"></span>
                                    </button>`).join('')}
                            </div>
                            <div class="lang-fields" id="langFields" role="tabpanel" aria-labelledby="langTab-${ed.activeLang}">
                                <div class="lang-fields-head">
                                    <p class="lang-fields-title" id="langFieldsTitle"></p>
                                    <p class="lang-fields-hint" id="langFieldsHint"></p>
                                </div>
                                <div class="field">
                                    <div class="field-label-row">
                                        <label class="field-label" for="trTitle">Title <span class="req" aria-hidden="true">*</span></label>
                                        <span class="field-hint is-count" id="trTitleCount">0 / 160</span>
                                    </div>
                                    <input id="trTitle" name="title" class="input input-lg" type="text" maxlength="160" autocapitalize="sentences">
                                    <p class="field-error" data-error-for="title" role="alert"></p>
                                </div>
                                <div class="field">
                                    <div class="field-label-row">
                                        <label class="field-label" for="trShort">Short description <span class="req" aria-hidden="true">*</span></label>
                                        <span class="field-hint is-count" id="trShortCount">0 / 300</span>
                                    </div>
                                    <textarea id="trShort" name="shortDescription" class="input textarea" rows="3" maxlength="300"></textarea>
                                    <div class="field-foot">
                                        <p class="field-hint">Shown on the news card. Between 10 and 300 characters.</p>
                                        <p class="field-error" data-error-for="shortDescription" role="alert"></p>
                                    </div>
                                </div>
                                <div class="field">
                                    <div class="field-label-row">
                                        <label class="field-label" for="trContent">Full content <span class="req" aria-hidden="true">*</span></label>
                                        <span class="field-hint is-count" id="trContentCount">0 / 20,000</span>
                                    </div>
                                    <textarea id="trContent" name="fullContent" class="input textarea textarea-content" rows="12" maxlength="20000"></textarea>
                                    <p class="field-hint">Separate paragraphs with a blank line. They appear as separate paragraphs on the website. Between 20 and 20,000 characters.</p>
                                    <p class="field-error" data-error-for="fullContent" role="alert"></p>
                                </div>
                                <div class="field-grid-2">
                                    <div class="field">
                                        <label class="field-label" for="trSourceName">Source name <span class="optional">Optional</span></label>
                                        <input id="trSourceName" name="sourceName" class="input" type="text" maxlength="120">
                                        <p class="field-error" data-error-for="sourceName" role="alert"></p>
                                    </div>
                                    <div class="field">
                                        <label class="field-label" for="trSourceUrl">Source URL <span class="optional">Optional</span></label>
                                        <input id="trSourceUrl" name="sourceUrl" class="input" type="url" inputmode="url" maxlength="500" placeholder="https://example.com/official-statement" spellcheck="false" autocapitalize="none">
                                        <p class="field-error" data-error-for="sourceUrl" role="alert"></p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    <aside class="editor-side">
                        <div class="editor-side-inner">
                            <section class="panel editor-panel" aria-labelledby="settingsHeading">
                                <div class="panel-head panel-head-compact">
                                    <h2 class="panel-title" id="settingsHeading">Publishing settings</h2>
                                </div>
                                <div class="status-info ${isPublished ? 'is-live' : 'is-draft'}">
                                    ${isPublished
                                        ? `${icon('check-circle', 16)}<span>Live on the website${ed.publishedAt ? ` · ${esc(formatDate(ed.publishedAt))}` : ''}. Changes appear as soon as you save.</span>`
                                        : `${icon('clock', 16)}<span>Draft — only signed-in staff can see this article.</span>`}
                                </div>
                                <div class="field">
                                    <label class="field-label" for="edPrimaryLang">Primary language</label>
                                    <select id="edPrimaryLang" class="input select">
                                        ${LANG_META.map((lang) => `<option value="${lang.code}" ${ed.primaryLanguage === lang.code ? 'selected' : ''}>${esc(lang.label)} — ${esc(lang.native)}</option>`).join('')}
                                    </select>
                                    <p class="field-hint">Used as a fallback when a translation is missing and when generating the slug.</p>
                                </div>
                                <div class="field">
                                    <label class="field-label" for="edCategory">Category <span class="req" aria-hidden="true">*</span></label>
                                    <select id="edCategory" class="input select">
                                        <option value="">Select a category…</option>
                                        ${categories.map((category) => `<option value="${esc(category.id)}" ${String(category.id) === String(ed.categoryId) ? 'selected' : ''}>${esc(category.name)}</option>`).join('')}
                                    </select>
                                    <p class="field-error" data-error-for="categoryId" role="alert"></p>
                                </div>
                                <div class="field">
                                    <label class="field-label" for="edPublishedAt">Publication date <span class="req" aria-hidden="true">*</span></label>
                                    <input id="edPublishedAt" class="input" type="datetime-local" value="${esc(ed.publishedAt)}">
                                    <p class="field-hint">Shown on the news card and used to order articles (newest first).</p>
                                    <p class="field-error" data-error-for="publishedAt" role="alert"></p>
                                </div>
                                <div class="field">
                                    <label class="field-label" for="edSlug">Slug <span class="optional">Optional</span></label>
                                    <input id="edSlug" class="input" type="text" maxlength="120" value="${esc(ed.slug)}" placeholder="generated-from-the-title" autocapitalize="none" spellcheck="false">
                                    <p class="field-hint">Lowercase letters, numbers and single hyphens. Leave blank to generate it automatically.</p>
                                    <p class="field-error" data-error-for="slug" role="alert"></p>
                                </div>
                                <div class="publish-checklist" id="publishChecklist" aria-live="polite"></div>
                            </section>

                            <section class="panel editor-panel" aria-labelledby="coverHeading">
                                <div class="panel-head panel-head-compact">
                                    <h2 class="panel-title" id="coverHeading">Cover image <span class="req" aria-hidden="true">*</span></h2>
                                </div>
                                <div id="coverBox" class="cover-box"></div>
                                <p class="field-error" data-error-for="coverImage" role="alert"></p>
                            </section>

                            <div class="editor-actions panel editor-actions-panel" id="editorActions">
                                <button type="button" class="btn btn-outline btn-block" data-editor-action="preview">${icon('eye', 16)} Preview</button>
                                <div class="editor-actions-row">
                                    ${isPublished
                                        ? `<button type="button" class="btn btn-outline" data-editor-action="unpublish">${icon('file-text', 16)} Unpublish</button>
                                           <button type="button" class="btn btn-primary" data-editor-action="save">${icon('save', 16)} Save changes</button>`
                                        : `<button type="button" class="btn btn-outline" data-editor-action="save">${icon('save', 16)} Save draft</button>
                                           <button type="button" class="btn btn-primary" data-editor-action="publish">${icon('send', 16)} Publish</button>`}
                                </div>
                                <p class="editor-actions-note">${isPublished
                                    ? 'Changes to a live article appear on the website as soon as you save.'
                                    : `JPG, PNG, WebP or GIF cover images up to ${esc(limits.maxUploadMb)} MB. Publishing makes this article visible on the website immediately.`}</p>
                            </div>
                        </div>
                    </aside>
                </div>
            </form>`;

        hydrateIcons(content);
        bindEditorEvents();
        fillLanguageFields(ed.activeLang);
        renderCoverBox();
        updateChecklist();
        renderEditorErrors();
    }

    function bindEditorEvents() {
        const form = $('#newsEditorForm');
        if (!form) return;

        const fieldIdMap = {
            trTitle: 'title',
            trShort: 'shortDescription',
            trContent: 'fullContent',
            trSourceName: 'sourceName',
            trSourceUrl: 'sourceUrl',
        };

        form.addEventListener('submit', (event) => event.preventDefault());

        form.addEventListener('input', (event) => {
            const ed = state.editor;
            if (!ed) return;
            const target = event.target;
            if (target.id === 'edSlug') {
                ed.slug = target.value;
                markEditorDirty();
                clearFieldError('slug', 'slug');
                return;
            }
            const field = fieldIdMap[target.id];
            if (!field) return;
            ed.translations[ed.activeLang][field] = target.value;
            markEditorDirty();
            clearFieldError(field, `translations.${ed.activeLang}.${field}`);
            if (field === 'fullContent') autoGrow(target);
            updateCounters();
            updateLangTabs();
            updateChecklist();
        });

        form.addEventListener('change', (event) => {
            const ed = state.editor;
            if (!ed) return;
            const target = event.target;
            if (target.id === 'edPrimaryLang') {
                ed.primaryLanguage = target.value;
                markEditorDirty();
            } else if (target.id === 'edCategory') {
                ed.categoryId = target.value ? Number(target.value) : '';
                markEditorDirty();
                clearFieldError('categoryId', 'categoryId');
                updateChecklist();
            } else if (target.id === 'edPublishedAt') {
                ed.publishedAt = target.value;
                markEditorDirty();
                clearFieldError('publishedAt', 'publishedAt');
                updateChecklist();
            }
        });

        form.addEventListener('click', (event) => {
            const ed = state.editor;
            if (!ed) return;
            const tab = event.target.closest('[data-lang-tab]');
            if (tab) {
                event.preventDefault();
                const lang = tab.dataset.langTab;
                if (!LANGUAGES.includes(lang) || lang === ed.activeLang) return;
                fillLanguageFields(lang);
                renderEditorErrors();
                return;
            }
            const coverButton = event.target.closest('[data-cover-action]');
            if (coverButton) {
                event.preventDefault();
                handleCoverAction(coverButton.dataset.coverAction, coverButton);
                return;
            }
            const actionButton = event.target.closest('[data-editor-action]');
            if (actionButton) {
                event.preventDefault();
                handleEditorAction(actionButton.dataset.editorAction, actionButton);
            }
        });
    }

    function markEditorDirty() {
        const ed = state.editor;
        if (ed) ed.dirty = true;
        state.editorDirty = true;
    }

    function autoGrow(element) {
        if (!element || !element.style) return;
        if (!element.scrollHeight) return;
        element.style.height = 'auto';
        const next = Math.min(Math.max(element.scrollHeight + 2, 220), 560);
        element.style.height = `${next}px`;
    }

    function fillLanguageFields(lang) {
        const ed = state.editor;
        const form = $('#newsEditorForm');
        if (!ed || !form) return;
        if (LANGUAGES.includes(lang)) ed.activeLang = lang;
        const meta = LANG_META.find((item) => item.code === ed.activeLang) || LANG_META[0];
        const translation = ed.translations[ed.activeLang];
        const map = {
            trTitle: 'title',
            trShort: 'shortDescription',
            trContent: 'fullContent',
            trSourceName: 'sourceName',
            trSourceUrl: 'sourceUrl',
        };
        for (const [id, field] of Object.entries(map)) {
            const el = form.querySelector(`#${id}`);
            if (!el) continue;
            el.value = translation[field] || '';
            const placeholder = PLACEHOLDERS[ed.activeLang] && PLACEHOLDERS[ed.activeLang][field];
            if (placeholder) el.placeholder = placeholder;
            if (field !== 'sourceUrl') {
                const rtl = meta.dir === 'rtl';
                el.classList.toggle('is-rtl', rtl);
                el.setAttribute('dir', meta.dir);
                el.setAttribute('lang', ed.activeLang);
            }
        }
        const contentField = form.querySelector('#trContent');
        if (contentField) {
            contentField.style.height = '';
            autoGrow(contentField);
        }
        updateCounters();
        updateLangTabs();
    }

    function updateCounters() {
        const ed = state.editor;
        if (!ed) return;
        const translation = ed.translations[ed.activeLang];
        const title = $('#trTitleCount');
        const short = $('#trShortCount');
        const full = $('#trContentCount');
        if (title) title.textContent = `${translation.title.length} / 160`;
        if (short) short.textContent = `${translation.shortDescription.length} / 300`;
        if (full) full.textContent = `${translation.fullContent.length.toLocaleString('en-US')} / 20,000`;
    }

    function updateLangTabs() {
        const ed = state.editor;
        const form = $('#newsEditorForm');
        if (!ed || !form) return;
        const errors = ed.errors || {};
        for (const meta of LANG_META) {
            const button = form.querySelector(`[data-lang-tab="${meta.code}"]`);
            if (!button) continue;
            const active = meta.code === ed.activeLang;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-selected', String(active));
            const hasError = Object.keys(errors).some((key) => key.startsWith(`translations.${meta.code}.`));
            const complete = translationComplete(ed.translations[meta.code]);
            button.classList.toggle('has-error', hasError);
            button.classList.toggle('is-complete', complete && !hasError);
            const stateHost = button.querySelector('[data-lang-state]');
            if (stateHost) {
                const stateIcon = hasError ? 'alert-circle' : (complete ? 'check-circle' : 'circle');
                if (stateHost.dataset.stateIcon !== stateIcon) {
                    stateHost.innerHTML = icon(stateIcon, 15);
                    stateHost.dataset.stateIcon = stateIcon;
                }
            }
        }
        const fields = form.querySelector('#langFields');
        if (fields) fields.setAttribute('aria-labelledby', `langTab-${ed.activeLang}`);
        const meta = LANG_META.find((item) => item.code === ed.activeLang) || LANG_META[0];
        const heading = form.querySelector('#langFieldsTitle');
        if (heading) {
            heading.innerHTML = `Writing in <strong>${esc(meta.label)}</strong> <span class="lang-native" dir="${meta.dir}">${esc(meta.native)}</span>`;
        }
        const hint = form.querySelector('#langFieldsHint');
        if (hint) hint.textContent = `${meta.dir === 'rtl' ? 'Right-to-left' : 'Left-to-right'} text · Required to publish`;
    }

    function updateChecklist() {
        const ed = state.editor;
        const box = $('#publishChecklist');
        if (!ed || !box) return;
        const items = LANG_META.map((meta) => ({
            ok: translationComplete(ed.translations[meta.code]),
            label: `${meta.label} (${meta.native}) content complete`,
        }));
        items.push({ ok: Boolean(ed.categoryId), label: 'Category selected' });
        items.push({ ok: Boolean(ed.coverImage), label: 'Cover image uploaded' });
        items.push({ ok: Boolean(ed.publishedAt), label: 'Publication date set' });
        const allOk = items.every((item) => item.ok);
        box.innerHTML = `
            <p class="checklist-title">${icon(allOk ? 'check-circle' : 'file-text', 14)} ${allOk ? 'Ready to publish' : 'Publishing checklist'}</p>
            <ul class="checklist">
                ${items.map((item) => `<li class="${item.ok ? 'is-ok' : 'is-missing'}">${icon(item.ok ? 'check' : 'circle', 14)}<span>${esc(item.label)}</span></li>`).join('')}
            </ul>`;
    }

    function renderCoverBox() {
        const ed = state.editor;
        const box = $('#coverBox');
        if (!ed || !box) return;
        if (ed.coverUploading) {
            box.innerHTML = `
                <div class="cover-drop is-uploading" role="status">
                    <span class="spinner spinner-brand" aria-hidden="true"></span>
                    <p class="cover-drop-title">Uploading cover image…</p>
                    <p class="cover-drop-text">Please keep this page open.</p>
                </div>`;
            return;
        }
        if (ed.coverImage) {
            const src = safeImageUrl(ed.coverImage);
            box.innerHTML = `
                <div class="cover-preview">
                    <img class="cover-preview-img" src="${esc(src)}" data-fallback="news" alt="Article cover preview">
                    <div class="cover-preview-meta">${esc(src.split('/').pop())}</div>
                </div>
                <div class="cover-actions">
                    <button type="button" class="btn btn-outline btn-sm" data-cover-action="replace"${ed.saving ? ' disabled' : ''}>${icon('refresh', 14)} Replace image</button>
                    <button type="button" class="btn btn-ghost btn-sm btn-ghost-danger" data-cover-action="remove"${ed.saving ? ' disabled' : ''}>${icon('x', 14)} Remove</button>
                </div>`;
            return;
        }
        box.innerHTML = `
            <div class="cover-drop">
                <span class="cover-drop-icon">${icon('image', 22)}</span>
                <p class="cover-drop-title">No cover image yet</p>
                <p class="cover-drop-text">JPG, PNG, WebP or GIF · up to ${esc(state.uploadLimits.maxUploadMb)} MB</p>
                <button type="button" class="btn btn-primary btn-sm" data-cover-action="upload"${ed.saving ? ' disabled' : ''}>${icon('upload', 15)} Upload cover image</button>
            </div>`;
    }

    function setFieldError(form, field, inputId, message) {
        const paragraph = form.querySelector(`.field-error[data-error-for="${field}"]`);
        if (paragraph) {
            paragraph.textContent = message;
            const wrap = paragraph.closest('.field');
            if (wrap) wrap.classList.add('has-error');
        }
        const input = form.querySelector(`#${inputId}`);
        if (input) {
            input.classList.add('has-error');
            input.setAttribute('aria-invalid', 'true');
        }
    }

    function renderEditorErrors() {
        const ed = state.editor;
        const form = $('#newsEditorForm');
        if (!ed || !form) return;
        const errors = ed.errors || {};

        form.querySelectorAll('.field-error').forEach((paragraph) => { paragraph.textContent = ''; });
        form.querySelectorAll('.field.has-error').forEach((field) => field.classList.remove('has-error'));
        form.querySelectorAll('.input.has-error, .input[aria-invalid="true"]').forEach((input) => {
            input.classList.remove('has-error');
            input.removeAttribute('aria-invalid');
        });
        const coverBox = form.querySelector('#coverBox');
        if (coverBox) coverBox.classList.remove('has-error');

        const lang = ed.activeLang;
        const languageFields = {
            title: 'trTitle',
            shortDescription: 'trShort',
            fullContent: 'trContent',
            sourceName: 'trSourceName',
            sourceUrl: 'trSourceUrl',
        };
        for (const [field, inputId] of Object.entries(languageFields)) {
            const message = errors[`translations.${lang}.${field}`];
            if (message) setFieldError(form, field, inputId, message);
        }
        const plainFields = [
            ['categoryId', 'edCategory'],
            ['publishedAt', 'edPublishedAt'],
            ['slug', 'edSlug'],
        ];
        for (const [key, inputId] of plainFields) {
            if (errors[key]) setFieldError(form, key, inputId, errors[key]);
        }

        const coverMessage = errors.coverImage || ed.coverError;
        if (coverMessage) {
            const paragraph = form.querySelector('.field-error[data-error-for="coverImage"]');
            if (paragraph) paragraph.textContent = coverMessage;
            if (coverBox) coverBox.classList.add('has-error');
        }
        updateLangTabs();
    }

    function clearFieldError(field, errorKey) {
        const ed = state.editor;
        if (!ed) return;
        if (ed.errors && errorKey) delete ed.errors[errorKey];
        const form = $('#newsEditorForm');
        if (!form) return;
        const paragraph = form.querySelector(`.field-error[data-error-for="${field}"]`);
        const wrap = paragraph ? paragraph.closest('.field') : null;
        if (wrap) {
            wrap.classList.remove('has-error');
            const input = wrap.querySelector('.input');
            if (input) {
                input.classList.remove('has-error');
                input.removeAttribute('aria-invalid');
            }
        }
        if (paragraph) paragraph.textContent = '';
        updateLangTabs();
    }

    function clearCoverError() {
        const ed = state.editor;
        if (ed) {
            if (ed.errors) delete ed.errors.coverImage;
            ed.coverError = '';
        }
        const form = $('#newsEditorForm');
        if (!form) return;
        const paragraph = form.querySelector('.field-error[data-error-for="coverImage"]');
        if (paragraph) paragraph.textContent = '';
        const box = form.querySelector('#coverBox');
        if (box) box.classList.remove('has-error');
    }

    function showCoverError(message) {
        const ed = state.editor;
        if (!ed) return;
        ed.coverError = message || '';
        if (ed.errors) delete ed.errors.coverImage;
        const form = $('#newsEditorForm');
        if (!form) return;
        const paragraph = form.querySelector('.field-error[data-error-for="coverImage"]');
        if (paragraph) paragraph.textContent = message || '';
        const box = form.querySelector('#coverBox');
        if (box) box.classList.toggle('has-error', Boolean(message));
    }

    function setEditorBusy(busy, button) {
        const form = $('#newsEditorForm');
        if (!form) return;
        form.querySelectorAll('[data-editor-action], [data-cover-action]').forEach((el) => {
            el.disabled = Boolean(busy);
        });
        form.querySelectorAll('.is-busy').forEach((el) => el.classList.remove('is-busy'));
        if (busy && button && button.classList && button.classList.contains('btn')) button.classList.add('is-busy');
    }

    async function handleEditorAction(action, button) {
        const ed = state.editor;
        if (!ed || ed.saving || ed.coverUploading) return;
        if (action === 'preview') {
            openEditorPreview();
            return;
        }
        if (action === 'unpublish') {
            await unpublishEditor(button);
            return;
        }
        const targetStatus = action === 'publish' ? 'published' : (ed.status === 'published' ? 'published' : 'draft');
        await saveEditor(targetStatus, button);
    }

    function openEditorPreview() {
        const ed = state.editor;
        if (!ed) return;
        openPreviewModal({
            getPayload: async () => buildEditorPayload(state.editor || ed, state.editor ? state.editor.status : ed.status),
            initialLang: ed.activeLang,
            title: ed.id ? 'Preview article' : 'Preview before publishing',
            note: 'Nothing is published from this preview. This is how the article card looks on the website.',
        });
    }

    async function handleCoverAction(action, button) {
        const ed = state.editor;
        if (!ed || ed.coverUploading || ed.saving) return;
        if (action === 'remove') {
            ed.coverImage = '';
            markEditorDirty();
            clearCoverError();
            renderCoverBox();
            updateChecklist();
            return;
        }
        if (action !== 'upload' && action !== 'replace') return;
        pickImage(async (file) => {
            if (state.route.name !== 'news-editor' || state.editor !== ed) return;
            const problem = validateImageFile(file);
            if (problem) {
                showCoverError(problem);
                toast(problem, 'error');
                return;
            }
            ed.coverUploading = true;
            ed.coverError = '';
            clearCoverError();
            renderCoverBox();
            setEditorBusy(true, button);
            try {
                const formData = new FormData();
                formData.append('image', file, file.name || 'cover.png');
                const res = await api('/api/admin/images', { method: 'POST', formData });
                if (state.editor !== ed) return;
                ed.coverImage = res.image && res.image.url ? res.image.url : '';
                if (!ed.coverImage) throw new ApiError(500, 'The server did not return the uploaded image.');
                ed.coverUploading = false;
                markEditorDirty();
                clearCoverError();
                renderCoverBox();
                setEditorBusy(false, button);
                updateChecklist();
                toast('Cover image uploaded. Remember to save the article.', 'success');
            } catch (error) {
                if (state.editor !== ed) return;
                ed.coverUploading = false;
                renderCoverBox();
                setEditorBusy(false, button);
                if (error.status !== 401) {
                    showCoverError(error.message || 'The cover image could not be uploaded.');
                    toast(error.message || 'The cover image could not be uploaded.', 'error');
                }
            }
        });
    }

    async function saveEditor(targetStatus, button) {
        const ed = state.editor;
        if (!ed || ed.saving) return;
        ed.errors = {};
        ed.coverError = '';
        const payload = buildEditorPayload(ed, targetStatus);
        const wasNew = !ed.id;
        const wasPublished = ed.status === 'published';
        const activeLang = ed.activeLang;
        ed.saving = true;
        setEditorBusy(true, button);
        try {
            const res = wasNew
                ? await api('/api/admin/news', { method: 'POST', json: payload })
                : await api(`/api/admin/news/${ed.id}`, { method: 'PUT', json: payload });
            const article = res.article;
            if (!article) throw new ApiError(500, 'The server returned an unexpected response.');
            state.editor = editorStateFromArticle(article, activeLang);
            state.editorDirty = false;
            if (wasNew) {
                try { history.replaceState(null, '', `#/news/${article.id}/edit`); } catch (error) { /* ignore */ }
                state.route = { name: 'news-editor', id: Number(article.id) };
                const topTitle = $('#topbarTitle');
                if (topTitle) topTitle.textContent = `Edit Article #${article.id}`;
            }
            state.categoriesLoaded = false;
            paintEditor();
            if (article.status === 'published' && !wasPublished) {
                toast('Article published — it is now live on the website.', 'success');
            } else if (article.status === 'published') {
                toast('Changes saved. The live article has been updated.', 'success');
            } else {
                toast('Draft saved. Only signed-in staff can see it until you publish.', 'success');
            }
            loadCategories(true).catch(() => {});
        } catch (error) {
            if (state.editor !== ed) return;
            ed.saving = false;
            setEditorBusy(false, button);
            if (error.status === 401) return;
            if (error.status === 422 && error.details) {
                ed.errors = error.details;
                const langWithError = LANG_META.find((lang) => Object.keys(ed.errors).some((key) => key.startsWith(`translations.${lang.code}.`)));
                if (langWithError && langWithError.code !== ed.activeLang) fillLanguageFields(langWithError.code);
                renderEditorErrors();
                toast(error.message || 'Please fix the highlighted fields.', 'error');
                const firstInvalid = document.querySelector('#newsEditorForm .field.has-error .input, #newsEditorForm .input.has-error');
                if (firstInvalid) {
                    if (typeof firstInvalid.scrollIntoView === 'function') {
                        try { firstInvalid.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { /* ignore */ }
                    }
                    if (firstInvalid.focus) {
                        try { firstInvalid.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
                    }
                }
            } else {
                toast(error.message || 'The article could not be saved. Please try again.', 'error');
            }
        }
    }

    async function unpublishEditor(button) {
        const ed = state.editor;
        if (!ed || !ed.id || ed.saving) return;
        const ok = await confirmDialog({
            title: 'Unpublish this article?',
            message: 'It will be moved back to drafts and hidden from the public website immediately. Unsaved changes in this editor will be discarded.',
            confirmLabel: 'Unpublish',
            cancelLabel: 'Keep live',
            icon: 'file-text',
        });
        if (!ok || state.editor !== ed) return;
        ed.saving = true;
        setEditorBusy(true, button);
        try {
            const res = await api(`/api/admin/news/${ed.id}/unpublish`, { method: 'POST', json: {} });
            if (state.editor !== ed) return;
            state.editor = editorStateFromArticle(res.article, ed.activeLang);
            state.editorDirty = false;
            paintEditor();
            toast('Article moved to drafts and hidden from the website.', 'success');
        } catch (error) {
            if (state.editor === ed) {
                ed.saving = false;
                setEditorBusy(false, button);
            }
            if (error.status !== 401) toast(error.message || 'The article could not be unpublished.', 'error');
        }
    }

    /* ======================================================================
       Categories
       ====================================================================== */

    function categoryRowsHtml(categories) {
        const admin = isAdmin();
        const rows = categories.map((category) => {
            const total = Number(category.articleCount) || 0;
            const published = Number(category.publishedCount) || 0;
            const trans = [
                ['Dari', category.nameFa],
                ['Pashto', category.namePs],
                ['English', category.nameEn],
            ].filter(([, value]) => Boolean(value));
            return `
                <tr data-category-row="${esc(category.id)}">
                    <td data-label="Category">
                        <div class="cat-cell">
                            <span class="cat-icon">${icon('folder', 17)}</span>
                            <div>
                                <div class="cat-name" dir="auto">${esc(category.name)}</div>
                                <div class="cat-slug">/${esc(category.slug)}</div>
                            </div>
                        </div>
                    </td>
                    <td data-label="Translations">
                        <div class="cat-trans">
                            ${trans.map(([label, value]) => `
                                <div class="cat-trans-row">
                                    <span class="cat-trans-lang">${esc(label.slice(0, 2))}</span>
                                    <span class="cat-trans-name" dir="auto">${esc(value)}</span>
                                </div>`).join('')}
                        </div>
                    </td>
                    <td data-label="Articles">
                        <div class="cat-count">
                            ${esc(total)} article${total === 1 ? '' : 's'}
                            <span class="cat-count-sub">${esc(published)} published · ${esc(total - published)} draft${(total - published) === 1 ? '' : 's'}</span>
                        </div>
                    </td>
                    <td data-label="Created" class="cell-date">${esc(formatDate(category.createdAt))}</td>
                    ${admin ? `
                        <td class="cell-actions" data-label="Actions">
                            <div class="row-actions">
                                <button type="button" class="icon-btn" data-category-action="edit" data-id="${esc(category.id)}" title="Edit category" aria-label="Edit ${esc(category.name)}">${icon('pencil', 15)}</button>
                                <button type="button" class="icon-btn icon-btn-danger" data-category-action="delete" data-id="${esc(category.id)}" title="Delete category" aria-label="Delete ${esc(category.name)}">${icon('trash', 15)}</button>
                            </div>
                        </td>` : ''}
                </tr>`;
        }).join('');

        return `
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Category</th>
                        <th scope="col">Translations</th>
                        <th scope="col">Articles</th>
                        <th scope="col">Created</th>
                        ${admin ? '<th scope="col" class="th-actions">Actions</th>' : ''}
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>`;
    }

    async function renderCategories(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading categories…');
        try {
            const categories = await loadCategories(true);
            if (token !== state.viewToken) return;
            const admin = isAdmin();
            const newButton = `<button type="button" class="btn btn-primary" data-action="new-category">${icon('plus', 17)} New category</button>`;
            content.innerHTML = `
                ${pageHead({
                    eyebrow: 'Taxonomy',
                    title: 'Categories',
                    subtitle: 'Organize news updates so visitors can filter the homepage feed by topic.',
                    actions: admin ? newButton : '',
                })}
                ${admin ? '' : `
                    <div class="notice notice-info" role="note">
                        ${icon('info', 16)}
                        <span>Only administrators can create, edit or delete categories. You can still assign existing categories when writing articles.</span>
                    </div>`}
                <section class="panel panel-table">
                    ${categories.length
                        ? `<div class="table-wrap">${categoryRowsHtml(categories)}</div>`
                        : `<div class="empty-state">
                               <span class="empty-state-icon">${icon('folder', 24)}</span>
                               <h2 class="empty-state-title">No categories yet</h2>
                               <p class="empty-state-text">${admin
                                    ? 'Create your first category so articles can be organised and filtered on the website.'
                                    : 'An administrator needs to create categories before articles can be published.'}</p>
                               ${admin ? `<div class="empty-state-actions">${newButton}</div>` : ''}
                           </div>`}
                </section>`;
            hydrateIcons(content);
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Categories could not be loaded', error.message);
        }
    }

    function categoryModalSetError(form, field, message) {
        const paragraph = form.querySelector(`.field-error[data-error-for="${field}"]`);
        if (paragraph) paragraph.textContent = message || '';
        const input = form.querySelector(`#cat_${field}`);
        if (input) {
            input.classList.toggle('has-error', Boolean(message));
            if (message) input.setAttribute('aria-invalid', 'true');
            else input.removeAttribute('aria-invalid');
            const wrap = input.closest('.field');
            if (wrap) wrap.classList.toggle('has-error', Boolean(message));
        }
    }

    function openCategoryModal(category) {
        if (!isAdmin()) {
            toast('Only administrators can manage categories.', 'error');
            return;
        }
        const isEdit = Boolean(category);
        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon('folder', 14)} ${isEdit ? 'Edit category' : 'New category'}</p>
                    <h2 id="categoryModalTitle">${isEdit ? 'Edit category' : 'Create a category'}</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <form id="categoryForm" class="modal-form" novalidate autocomplete="off">
                <div class="field">
                    <div class="field-label-row">
                        <label class="field-label" for="cat_name">Category name <span class="req" aria-hidden="true">*</span></label>
                        <span class="field-hint is-count" id="catNameCount">0 / 80</span>
                    </div>
                    <input id="cat_name" class="input" name="name" type="text" maxlength="80" value="${esc(category ? category.name : '')}" placeholder="e.g. Immigration News" required>
                    <p class="field-hint">The default name, used when a language name below is left blank.</p>
                    <p class="field-error" data-error-for="name" role="alert"></p>
                </div>
                <div class="field">
                    <label class="field-label" for="cat_slug">Slug <span class="optional">Optional</span></label>
                    <input id="cat_slug" class="input" name="slug" type="text" maxlength="80" value="${esc(category ? category.slug : '')}" placeholder="generated-from-the-name" autocapitalize="none" spellcheck="false">
                    <p class="field-hint">Lowercase letters, numbers and single hyphens. Used for the homepage category filter.</p>
                    <p class="field-error" data-error-for="slug" role="alert"></p>
                </div>
                <div class="field-grid-3">
                    <div class="field">
                        <label class="field-label" for="cat_nameFa">Dari <span class="optional">Optional</span></label>
                        <input id="cat_nameFa" class="input is-rtl" name="nameFa" type="text" dir="rtl" lang="fa" maxlength="80" value="${esc(category ? category.nameFa : '')}" placeholder="نام دسته‌بندی">
                        <p class="field-error" data-error-for="nameFa" role="alert"></p>
                    </div>
                    <div class="field">
                        <label class="field-label" for="cat_namePs">Pashto <span class="optional">Optional</span></label>
                        <input id="cat_namePs" class="input is-rtl" name="namePs" type="text" dir="rtl" lang="ps" maxlength="80" value="${esc(category ? category.namePs : '')}" placeholder="د کټګورۍ نوم">
                        <p class="field-error" data-error-for="namePs" role="alert"></p>
                    </div>
                    <div class="field">
                        <label class="field-label" for="cat_nameEn">English <span class="optional">Optional</span></label>
                        <input id="cat_nameEn" class="input" name="nameEn" type="text" maxlength="80" value="${esc(category ? category.nameEn : '')}" placeholder="Category name">
                        <p class="field-error" data-error-for="nameEn" role="alert"></p>
                    </div>
                </div>
                <div class="form-alert" id="categoryFormError" role="alert" hidden></div>
                <div class="modal-foot">
                    <button type="button" class="btn btn-outline" data-modal-close>Cancel</button>
                    <button type="submit" class="btn btn-primary" id="categorySaveBtn">${icon('save', 16)} ${isEdit ? 'Save changes' : 'Create category'}</button>
                </div>
            </form>`, {
            className: 'modal',
            labelledBy: 'categoryModalTitle',
        });
        if (!modal) return;

        const form = modal.querySelector('#categoryForm');
        const nameInput = modal.querySelector('#cat_name');
        const slugInput = modal.querySelector('#cat_slug');
        const faInput = modal.querySelector('#cat_nameFa');
        const psInput = modal.querySelector('#cat_namePs');
        const enInput = modal.querySelector('#cat_nameEn');
        const saveButton = modal.querySelector('#categorySaveBtn');
        const formError = modal.querySelector('#categoryFormError');
        const countLabel = modal.querySelector('#catNameCount');
        const fieldInputs = { name: nameInput, slug: slugInput, nameFa: faInput, namePs: psInput, nameEn: enInput };
        let saving = false;

        function updateCount() {
            if (countLabel) countLabel.textContent = `${nameInput.value.length} / 80`;
        }
        function showFormError(message) {
            if (!formError) return;
            formError.textContent = message || '';
            formError.hidden = !message;
        }
        function clearErrors() {
            showFormError('');
            for (const field of Object.keys(fieldInputs)) categoryModalSetError(form, field, '');
        }

        updateCount();
        Object.entries(fieldInputs).forEach(([field, input]) => {
            if (!input) return;
            input.addEventListener('input', () => {
                if (field === 'name') updateCount();
                categoryModalSetError(form, field, '');
                showFormError('');
            });
        });
        if (nameInput) {
            requestAnimationFrame(() => {
                if (!form.isConnected) return;
                try { nameInput.focus({ preventScroll: true }); nameInput.select(); } catch (error) { /* ignore */ }
            });
        }

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (saving) return;
            clearErrors();
            const name = nameInput.value.replace(/\s+/g, ' ').trim();
            const slug = slugInput.value.trim().toLowerCase();
            const nameFa = faInput.value.replace(/\s+/g, ' ').trim();
            const namePs = psInput.value.replace(/\s+/g, ' ').trim();
            const nameEn = enInput.value.replace(/\s+/g, ' ').trim();

            const errors = {};
            if (!name) errors.name = 'Category name is required.';
            else if (name.length < 2 || name.length > 80) errors.name = 'Category name must be between 2 and 80 characters.';
            if (slug && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 2 || slug.length > 80)) {
                errors.slug = 'Slug may contain lowercase letters, numbers and single hyphens (2-80 characters).';
            }
            for (const [field, value, label] of [['nameFa', nameFa, 'Dari name'], ['namePs', namePs, 'Pashto name'], ['nameEn', nameEn, 'English name']]) {
                if (value.length > 80) errors[field] = `${label} must be at most 80 characters.`;
            }
            const errorFields = Object.keys(errors);
            if (errorFields.length) {
                errorFields.forEach((field) => categoryModalSetError(form, field, errors[field]));
                const firstInput = fieldInputs[errorFields[0]];
                if (firstInput) firstInput.focus();
                return;
            }

            saving = true;
            saveButton.disabled = true;
            saveButton.classList.add('is-busy');
            try {
                const payload = { name, slug, nameFa, namePs, nameEn };
                if (isEdit) {
                    await api(`/api/admin/categories/${category.id}`, { method: 'PUT', json: payload });
                } else {
                    await api('/api/admin/categories', { method: 'POST', json: payload });
                }
                closeModal();
                state.categoriesLoaded = false;
                toast(isEdit ? 'Category updated.' : 'Category created.', 'success');
                if (state.route.name === 'categories') {
                    state.viewToken += 1;
                    renderCategories(state.viewToken);
                } else {
                    loadCategories(true).catch(() => {});
                }
            } catch (error) {
                saving = false;
                if (saveButton.isConnected) {
                    saveButton.disabled = false;
                    saveButton.classList.remove('is-busy');
                }
                if (error.status === 401) return;
                if (error.status === 422 && error.details) {
                    const keys = ['name', 'slug', 'nameFa', 'namePs', 'nameEn'].filter((key) => error.details[key]);
                    if (keys.length) {
                        keys.forEach((key) => categoryModalSetError(form, key, error.details[key]));
                        const firstInput = fieldInputs[keys[0]];
                        if (firstInput) firstInput.focus();
                        return;
                    }
                }
                if (error.status === 409 && error.details && error.details.slug) {
                    categoryModalSetError(form, 'slug', error.details.slug);
                    slugInput.focus();
                    slugInput.select();
                    return;
                }
                showFormError(error.message || 'The category could not be saved. Please try again.');
            }
        });
    }

    async function handleCategoryDelete(category) {
        if (!isAdmin()) {
            toast('Only administrators can delete categories.', 'error');
            return;
        }
        const isUsed = Number(category.articleCount) > 0;
        const ok = await confirmDialog({
            title: 'Delete this category?',
            message: isUsed
                ? `“${category.name}” is assigned to ${category.articleCount} article${category.articleCount === 1 ? '' : 's'}. Categories that are in use cannot be deleted until those articles are reassigned.`
                : `“${category.name}” will be removed permanently. This cannot be undone.`,
            confirmLabel: 'Delete category',
            cancelLabel: 'Keep category',
            danger: true,
            icon: 'trash',
        });
        if (!ok) return;
        try {
            await api(`/api/admin/categories/${category.id}`, { method: 'DELETE' });
            state.categoriesLoaded = false;
            toast('Category deleted.', 'success');
            if (state.route.name === 'categories') {
                state.viewToken += 1;
                renderCategories(state.viewToken);
            }
        } catch (error) {
            if (error.status === 401) return;
            toast(error.message || 'The category could not be deleted.', 'error');
        }
    }

    /* ======================================================================
       Media library
       ====================================================================== */

    const MIME_LABELS = {
        'image/png': 'PNG',
        'image/jpeg': 'JPG',
        'image/webp': 'WebP',
        'image/gif': 'GIF',
    };

    function mimeShortLabel(mime) {
        return MIME_LABELS[String(mime || '').toLowerCase()] || 'Image';
    }

    function validateImageFile(file) {
        if (!file) return 'Choose an image file.';
        const limits = state.uploadLimits;
        const type = String(file.type || '').toLowerCase();
        if (type && !limits.allowedMimes.includes(type)) {
            return 'Unsupported image type. Use a JPG, PNG, WebP or GIF image.';
        }
        if (!file.size) return 'The selected file is empty.';
        if (file.size > limits.maxUploadBytes) {
            return `Image is too large (${formatBytes(file.size)}). Maximum size is ${limits.maxUploadMb} MB.`;
        }
        return '';
    }

    function pickImage(callback) {
        const input = $('#globalImageInput');
        if (!input) {
            toast('The file picker is not available on this page.', 'error');
            return;
        }
        filePickerHandler = callback;
        try { input.value = ''; } catch (error) { /* ignore */ }
        try { input.click(); } catch (error) { /* the picker can be blocked by the browser; the change handler still works */ }
    }

    function mediaCardHtml(image) {
        const filename = image.filename || '';
        const url = safeImageUrl(image.url || `/uploads/${filename}`);
        const usedBy = Array.isArray(image.usedBy) ? image.usedBy : [];
        const used = usedBy.length > 0;
        const meta = [
            mimeShortLabel(image.mime),
            image.width && image.height ? `${image.width} × ${image.height}` : '',
            formatBytes(image.size),
            formatDate(image.createdAt),
        ].filter(Boolean);
        const usageList = usedBy.slice(0, 3).map((item) => `
            <li>${icon('file-text', 12)}<a href="#/news/${esc(item.id)}/edit">${esc(item.title || 'Untitled draft')}</a></li>`).join('');
        const moreCount = usedBy.length - 3;
        return `
            <article class="media-card" data-image-card="${esc(filename)}">
                <div class="media-thumb">
                    <img src="${esc(url)}" data-fallback="news" alt="Cover image ${esc(filename)}" loading="lazy">
                </div>
                <div class="media-body">
                    <div class="media-name" title="${esc(filename)}">${esc(filename)}</div>
                    <div class="media-meta">${meta.map((item) => `<span>${esc(item)}</span>`).join('')}</div>
                    <div class="media-usage ${used ? 'is-used' : 'is-free'}">
                        ${icon(used ? 'check-circle' : 'circle', 14)}
                        <span>${used ? `Used by ${usedBy.length} article${usedBy.length === 1 ? '' : 's'}` : 'Not used by any article'}</span>
                    </div>
                    ${used ? `
                        <ul class="media-used-list">
                            ${usageList}
                            ${moreCount > 0 ? `<li class="media-used-more">+${esc(moreCount)} more article${moreCount === 1 ? '' : 's'}</li>` : ''}
                        </ul>` : ''}
                    <div class="media-actions">
                        <button type="button" class="btn btn-outline btn-sm" data-image-action="copy" data-filename="${esc(filename)}" title="Copy the public URL of this image">${icon('link', 14)} Copy URL</button>
                        <button type="button" class="btn btn-outline btn-sm" data-image-action="replace" data-filename="${esc(filename)}" title="Replace this image everywhere it is used">${icon('refresh', 14)} Replace</button>
                        ${isAdmin() ? `<button type="button" class="icon-btn icon-btn-danger" data-image-action="delete" data-filename="${esc(filename)}" title="Delete image" aria-label="Delete ${esc(filename)}">${icon('trash', 15)}</button>` : ''}
                    </div>
                </div>
            </article>`;
    }

    async function renderImages(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading media library…');
        try {
            const data = await api('/api/admin/images');
            if (token !== state.viewToken) return;
            state.media = data;
            state.uploadLimits = normalizeUploadLimits(data.limits, state.uploadLimits);
            state.limitsLoaded = true;
            const images = Array.isArray(data.images) ? data.images : [];
            const limits = state.uploadLimits;
            const storage = data.storage || { imageCount: images.length, totalBytes: 0 };
            const admin = isAdmin();
            const formats = limits.allowedMimes.map(mimeShortLabel).join(', ');
            const uploadButton = `<button type="button" class="btn btn-primary" data-action="upload-image">${icon('upload', 17)} Upload image</button>`;

            content.innerHTML = `
                ${pageHead({
                    eyebrow: 'Media',
                    title: 'Media Library',
                    subtitle: 'Upload cover images from your device, see where each image is used, and replace or remove files.',
                    actions: uploadButton,
                })}
                ${admin ? '' : `
                    <div class="notice notice-info" role="note">
                        ${icon('info', 16)}
                        <span>Editors can upload and replace images. Only administrators can delete images from the library.</span>
                    </div>`}
                <div class="media-summary" aria-label="Media library summary">
                    <span class="media-summary-item">${icon('image', 14)} <strong>${esc(images.length)}</strong> image${images.length === 1 ? '' : 's'}</span>
                    <span class="media-summary-item">${icon('save', 14)} <strong>${esc(formatBytes(storage.totalBytes || images.reduce((sum, image) => sum + (Number(image.size) || 0), 0)))}</strong> stored</span>
                    <span class="media-summary-item">${icon('shield', 14)} ${esc(formats)} · max ${esc(limits.maxUploadMb)} MB per image</span>
                </div>
                ${images.length
                    ? `<section class="media-grid" aria-label="Uploaded images">${images.map(mediaCardHtml).join('')}</section>`
                    : `<section class="panel">
                           <div class="empty-state">
                               <span class="empty-state-icon">${icon('image', 24)}</span>
                               <h2 class="empty-state-title">No images uploaded yet</h2>
                               <p class="empty-state-text">Upload a JPG, PNG, WebP or GIF cover image (up to ${esc(limits.maxUploadMb)} MB). Images are validated on the server and can be reused across articles.</p>
                               <div class="empty-state-actions">${uploadButton}</div>
                           </div>
                       </section>`}`;
            hydrateIcons(content);
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Media library could not be loaded', error.message);
        }
    }

    function reloadImages() {
        if (state.route.name !== 'images') return;
        state.viewToken += 1;
        renderImages(state.viewToken);
    }

    function handleLibraryUpload(button) {
        pickImage((file) => {
            const problem = validateImageFile(file);
            if (problem) {
                toast(problem, 'error');
                return;
            }
            runWithBusy(button, async () => {
                try {
                    const formData = new FormData();
                    formData.append('image', file, file.name || 'image');
                    await api('/api/admin/images', { method: 'POST', formData });
                    toast(`“${file.name || 'Image'}” uploaded to the media library.`, 'success');
                    reloadImages();
                } catch (error) {
                    if (error.status === 401) return;
                    toast(error.message || 'The image could not be uploaded.', 'error');
                }
            });
        });
    }

    function handleLibraryReplace(filename, button) {
        pickImage((file) => {
            const problem = validateImageFile(file);
            if (problem) {
                toast(problem, 'error');
                return;
            }
            runWithBusy(button, async () => {
                try {
                    const formData = new FormData();
                    formData.append('image', file, file.name || 'image');
                    const res = await api(`/api/admin/images/${encodeURIComponent(filename)}/replace`, { method: 'POST', formData });
                    const updatedCount = res && res.image ? Number(res.image.replacedArticles) || 0 : 0;
                    const detail = updatedCount > 0
                        ? ` It was updated on ${updatedCount} article${updatedCount === 1 ? '' : 's'}.`
                        : '';
                    toast(`Image replaced.${detail}`, 'success');
                    reloadImages();
                } catch (error) {
                    if (error.status === 401) return;
                    toast(error.message || 'The image could not be replaced.', 'error');
                }
            });
        });
    }

    async function handleLibraryDelete(filename) {
        if (!isAdmin()) {
            toast('Only administrators can delete images.', 'error');
            return;
        }
        const ok = await confirmDialog({
            title: 'Delete this image permanently?',
            message: `“${filename}” will be removed from the media library. Images that are used by an article cannot be deleted until the article's cover is changed. This cannot be undone.`,
            confirmLabel: 'Delete image',
            cancelLabel: 'Keep image',
            danger: true,
            icon: 'trash',
        });
        if (!ok) return;
        try {
            await api(`/api/admin/images/${encodeURIComponent(filename)}`, { method: 'DELETE' });
            toast('Image deleted from the media library.', 'success');
            reloadImages();
        } catch (error) {
            if (error.status === 401) return;
            toast(error.message || 'The image could not be deleted.', 'error');
        }
    }

    async function copyImageUrl(url) {
        let absolute = url;
        try { absolute = new URL(url, location.origin).href; } catch (error) { /* keep relative */ }
        try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                await navigator.clipboard.writeText(absolute);
                toast('Image URL copied to clipboard.', 'success', 2600);
                return;
            }
        } catch (error) { /* fall through to showing the URL */ }
        toast(`Image URL: ${absolute}`, 'info', 9000);
    }

    /* ======================================================================
       Global events and initialisation
       ====================================================================== */

    function findNewsListItem(id) {
        const list = state.newsList;
        if (!list || !Array.isArray(list.items)) return null;
        return list.items.find((item) => Number(item.id) === Number(id)) || null;
    }

    function findCategory(id) {
        return (state.categories || []).find((category) => Number(category.id) === Number(id)) || null;
    }

    function handleGlobalClick(event) {
        const raw = event.target;
        const target = raw && raw.nodeType === 1 ? raw : raw && raw.parentElement;
        if (!target || typeof target.closest !== 'function') return;

        const modalClose = target.closest('[data-modal-close]');
        if (modalClose) {
            event.preventDefault();
            closeModal();
            return;
        }

        const actionEl = target.closest('[data-action]');
        if (actionEl) {
            const action = actionEl.dataset.action;
            if (action === 'toggle-password') { toggleLoginPassword(); return; }
            if (action === 'toggle-sidebar') {
                const shell = $('#adminShell');
                if (shell) shell.classList.add('sidebar-open');
                return;
            }
            if (action === 'close-sidebar') { closeSidebar(); return; }
            if (action === 'logout') { doLogout().catch(() => {}); return; }
            if (action === 'retry-view') { renderRoute(); return; }
            if (action === 'refresh-news') {
                if (state.newsList) loadNewsListResults(state.viewToken);
                return;
            }
            if (action === 'news-clear-filters') { clearNewsFilters(); return; }
            if (action === 'new-category') { openCategoryModal(null); return; }
            if (action === 'upload-image') { handleLibraryUpload(actionEl); return; }
        }

        const newsActionEl = target.closest('[data-news-action]');
        if (newsActionEl) {
            const item = findNewsListItem(newsActionEl.dataset.id);
            if (item) {
                handleNewsRowAction(newsActionEl.dataset.newsAction, item, newsActionEl)
                    .catch((error) => toast((error && error.message) || 'The action could not be completed.', 'error'));
            }
            return;
        }

        const pageEl = target.closest('[data-news-page]');
        if (pageEl) {
            if (pageEl.disabled) return;
            const list = state.newsList;
            const page = Number(pageEl.dataset.newsPage);
            if (list && Number.isInteger(page) && page >= 1) {
                list.filters.page = page;
                const results = $('#newsListResults');
                if (results) results.innerHTML = loadingInline('Loading articles…');
                loadNewsListResults(state.viewToken);
            }
            return;
        }

        const categoryActionEl = target.closest('[data-category-action]');
        if (categoryActionEl) {
            const category = findCategory(categoryActionEl.dataset.id);
            if (!category) return;
            const action = categoryActionEl.dataset.categoryAction;
            if (action === 'edit') openCategoryModal(category);
            else if (action === 'delete') {
                handleCategoryDelete(category).catch((error) => toast((error && error.message) || 'The category could not be deleted.', 'error'));
            }
            return;
        }

        const imageActionEl = target.closest('[data-image-action]');
        if (imageActionEl) {
            const filename = imageActionEl.dataset.filename || '';
            const action = imageActionEl.dataset.imageAction;
            if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/.test(filename)) return;
            if (action === 'copy') copyImageUrl(`/uploads/${filename}`);
            else if (action === 'replace') handleLibraryReplace(filename, imageActionEl);
            else if (action === 'delete') {
                handleLibraryDelete(filename).catch((error) => toast((error && error.message) || 'The image could not be deleted.', 'error'));
            }
        }
    }

    function trapModalFocus(event) {
        if (!activeModal || !activeModal.modal) return;
        const modal = activeModal.modal;
        const focusables = Array.from(modal.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => !el.disabled && el.getAttribute('aria-hidden') !== 'true');
        if (!focusables.length) {
            event.preventDefault();
            try { modal.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
            return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
            if (active === first || !modal.contains(active)) {
                event.preventDefault();
                last.focus();
            }
        } else if (active === last || !modal.contains(active)) {
            event.preventDefault();
            first.focus();
        }
    }

    function handleGlobalKeydown(event) {
        if (!activeModal) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal();
            return;
        }
        if (event.key === 'Tab') trapModalFocus(event);
    }

    function handleImageError(event) {
        const target = event.target;
        if (!target || target.tagName !== 'IMG') return;
        if (target.dataset.fallback !== 'news' || target.dataset.fallbackApplied === '1') return;
        target.dataset.fallbackApplied = '1';
        target.classList.add('img-fallback');
        target.src = '/images/news.png';
    }

    function handleGlobalFileChange() {
        const input = $('#globalImageInput');
        if (!input) return;
        const files = input.files;
        const file = files && files.length ? files[0] : null;
        const handler = filePickerHandler;
        filePickerHandler = null;
        try { input.value = ''; } catch (error) { /* ignore */ }
        if (file && typeof handler === 'function') {
            try {
                handler(file);
            } catch (error) {
                toast('The selected image could not be processed.', 'error');
            }
        }
    }

    function bindGlobalEvents() {
        hydrateIcons(document);

        const loginForm = $('#loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', handleLoginSubmit);
            loginForm.addEventListener('input', () => {
                const errorBox = $('#loginError');
                if (errorBox && !errorBox.hidden) hideLoginError();
            });
        }

        document.addEventListener('click', handleGlobalClick);
        document.addEventListener('keydown', handleGlobalKeydown);
        document.addEventListener('error', handleImageError, true);

        const fileInput = $('#globalImageInput');
        if (fileInput) fileInput.addEventListener('change', handleGlobalFileChange);

        window.addEventListener('beforeunload', (event) => {
            if (state.user && state.route && state.route.name === 'news-editor' && state.editorDirty) {
                event.preventDefault();
                event.returnValue = '';
            }
        });
    }

    async function init() {
        bindGlobalEvents();
        await checkSession();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
