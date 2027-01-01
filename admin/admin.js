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
        download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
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
        mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
        'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
        'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
        'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
        'chevron-left': '<path d="m15 18-6-6 6-6"/>',
        'chevron-right': '<path d="m9 18 6-6-6-6"/>',
        link: '<path d="M10 13a5 5 0 0 0 7.1.1l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1-.1l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/>',
        copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
        'wifi-off': '<path d="m2 2 20 20M8.5 16.5a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5-2.7M19 12.9a10 10 0 0 0-4-2.5M2 8.8a15 15 0 0 1 4.5-2.8M22 8.8a15 15 0 0 0-11-3.7"/><path d="M12 20h.01"/>',
        maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
        plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.4-.1.8.3 1L9 12l-3 3-2.5-.5c-.4-.1-.8.1-1 .5l-.2.4c-.1.4 0 .8.4 1L6 18l1.6 3.3c.2.4.6.5 1 .4l.4-.2c.4-.2.6-.6.5-1L9 18l3-3 4.3 5.3c.2.3.6.5 1 .3l.5-.3c.4-.2.6-.6.5-1.1Z"/>',
        'graduation-cap': '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/>',
        briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
        code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
        'shopping-bag': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
        'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
        wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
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
        if (/^https:\/\/kupggbtpgpggeqziajkh\.supabase\.co\/storage\/v1\/object\/public\/(news-covers|site-media)\/[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/.test(text)) return text;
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
        customersView: null,
        editor: null,
        editorDirty: false,
        visaGlobals: null,
        pendingNewsDraft: null,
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
        const auth = options.auth !== false;
        if (!window.VGAFBackend || typeof window.VGAFBackend.request !== 'function') {
            throw new ApiError(500, 'Could not start a secure session. Refresh the page and try again.');
        }
        try {
            return await window.VGAFBackend.request(path, options);
        } catch (error) {
            const status = error && Number.isInteger(error.status) ? error.status : 500;
            const message = (error && error.message) || 'Something went wrong. Please try again.';
            const err = new ApiError(status, message, error && error.details ? error.details : null);
            if (status === 401 && auth && state.user) handleSessionExpired();
            throw err;
        }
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
        document.documentElement.classList.add('modal-open');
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
        if (!activeModal) {
            document.documentElement.classList.remove('modal-open');
            document.body.classList.remove('modal-open');
        }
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
        const admin = state.user.role === 'admin';
        $$('[data-admin-only]').forEach((el) => { el.hidden = !admin; });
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
        document.documentElement.classList.remove('modal-open');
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
        if (parts.length === 2 && parts[0] === 'items' && ['visa', 'scholarship', 'job', 'software'].includes(parts[1])) {
            return { name: 'items', kind: parts[1], id: null, nav: 'items-' + parts[1] };
        }
        if (parts.length === 1 && ['messages', 'customers', 'applications', 'payments', 'hesabpay', 'settings', 'staff'].includes(parts[0])) {
            return { name: parts[0], id: null, adminOnly: true };
        }
        return { name: 'dashboard', id: null, unknown: true };
    }

    const ROUTE_TITLES = {
        dashboard: 'Dashboard',
        news: 'News Management',
        'news-editor': 'Article Editor',
        categories: 'News Categories',
        images: 'Media Library',
        messages: 'Contact Messages',
        customers: 'Customers',
        applications: 'Applications & Orders',
        payments: 'Payment Management',
        hesabpay: 'HesabPay Settings',
        settings: 'Website Settings',
        staff: 'Administrator Management',
    };

    const NAV_ALIASES = { 'news-editor': 'news' };

    function updateNav(route) {
        const active = NAV_ALIASES[route.name] || route.nav || route.name;
        $$('.nav-link[data-nav]').forEach((link) => {
            const on = link.dataset.nav === active;
            link.classList.toggle('is-active', on);
            if (on) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    }

    function renderRoute() {
        if (!state.user) return;
        let route = parseRoute();
        if (route.unknown) {
            route.unknown = false;
            route.name = 'dashboard';
            try { history.replaceState(null, '', '#/dashboard'); } catch (error) { /* ignore */ }
        }
        if (route.adminOnly && !isAdmin()) {
            route = { name: 'dashboard', id: null };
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
            else if (route.name === 'items') title.textContent = (ITEM_KIND_META[route.kind] && ITEM_KIND_META[route.kind].navTitle) || 'Content Management';
            else title.textContent = ROUTE_TITLES[route.name] || 'Dashboard';
        }
        try { window.scrollTo(0, 0); } catch (error) { /* ignore */ }
        if (route.name === 'dashboard') renderDashboard(token);
        else if (route.name === 'news') renderNewsList(token);
        else if (route.name === 'news-editor') renderNewsEditor(token, route.id);
        else if (route.name === 'categories') renderCategories(token);
        else if (route.name === 'images') renderImages(token);
        else if (route.name === 'items') renderItemsView(token, route.kind);
        else if (route.name === 'messages') renderMessagesView(token);
        else if (route.name === 'customers') renderCustomersView(token);
        else if (route.name === 'applications') renderApplicationsView(token);
        else if (route.name === 'payments') renderPaymentsView(token);
        else if (route.name === 'hesabpay') renderHesabpaySettings(token);
        else if (route.name === 'settings') renderWebsiteSettings(token);
        else if (route.name === 'staff') renderStaffView(token);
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
                { href: '#/items/visa', iconName: 'plane', title: 'Humanitarian Visa', text: 'Add countries and visa programs' },
                { href: '#/items/scholarship', iconName: 'graduation-cap', title: 'Scholarships', text: 'Manage scholarship opportunities' },
                { href: '#/items/job', iconName: 'briefcase', title: 'Job Opportunities', text: 'Publish and archive job announcements' },
                { href: '#/items/software', iconName: 'code', title: 'Software Services', text: 'Manage software development services' },
                { href: '#/images', iconName: 'image', title: 'Open media library', text: 'Upload, replace and manage cover images' },
                { href: '#/categories', iconName: 'folder', title: admin ? 'Manage categories' : 'View categories', text: admin ? 'Add, edit or remove news categories' : 'See the categories used for news filtering' },
            ];
            if (admin) {
                quickActions.splice(1, 0, { href: '#/applications', iconName: 'shopping-bag', title: 'Applications & Orders', text: 'Review and update submitted applications' });
            }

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

                <section class="stat-grid" aria-label="Dashboard overview">
                    ${statCardHtml({ label: 'Published articles', value: stats.published || 0, iconName: 'check-circle', href: '#/news', primary: true })}
                    ${statCardHtml({ label: 'Draft articles', value: stats.drafts || 0, iconName: 'file-text', href: '#/news' })}
                    ${statCardHtml({ label: 'Total news articles', value: stats.total || 0, iconName: 'newspaper', href: '#/news' })}
                    ${statCardHtml({ label: 'Visa programs', value: stats.visaPrograms || 0, iconName: 'plane', href: '#/items/visa' })}
                    ${statCardHtml({ label: 'Scholarships', value: stats.scholarships || 0, iconName: 'graduation-cap', href: '#/items/scholarship' })}
                    ${statCardHtml({ label: 'Job announcements', value: stats.jobs || 0, iconName: 'briefcase', href: '#/items/job' })}
                    ${statCardHtml({ label: 'Software services', value: stats.softwareServices || 0, iconName: 'code', href: '#/items/software' })}
                    ${statCardHtml({ label: 'Categories', value: stats.categories || 0, iconName: 'folder', href: '#/categories' })}
                    ${statCardHtml({ label: 'Images in library', value: stats.images || 0, iconName: 'image', href: '#/images' })}
                    ${admin ? statCardHtml({ label: 'Applications', value: stats.applications || 0, iconName: 'shopping-bag', href: '#/applications' }) : ''}
                    ${admin ? statCardHtml({ label: 'Pending applications', value: stats.pendingApplications || 0, iconName: 'clock', href: '#/applications' }) : ''}
                    ${admin ? statCardHtml({ label: 'Completed applications', value: stats.completedApplications || 0, iconName: 'check-circle', href: '#/applications' }) : ''}
                    ${admin ? statCardHtml({ label: 'Paid orders', value: stats.paidOrders || 0, iconName: 'credit-card', href: '#/payments' }) : ''}
                    ${admin ? statCardHtml({ label: 'Pending payments', value: stats.pendingPayments || 0, iconName: 'wallet', href: '#/payments' }) : ''}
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
                    actions: `<button type="button" class="btn btn-outline" data-action="import-news-pdf">${icon('upload', 17)} Import PDF (AI)</button><a class="btn btn-primary" href="#/news/new">${icon('plus', 17)} New article</a>`,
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
                message: `“${title}” will appear on the public news feed immediately. It must be complete in Dari, Pashto and English, with a category. A cover image is optional.`,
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

    function applyPendingNewsDraft(ed, draft) {
        if (!ed || !draft || typeof draft !== 'object') return false;
        let hasAny = false;
        for (const lang of LANGUAGES) {
            const src = draft.translations && draft.translations[lang];
            if (!src || typeof src !== 'object') continue;
            const normalized = normalizeArticleTranslation(src);
            if (normalized.title || normalized.shortDescription || normalized.fullContent || normalized.sourceName || normalized.sourceUrl) {
                ed.translations[lang] = normalized;
                if (normalized.title || normalized.shortDescription || normalized.fullContent) hasAny = true;
            }
        }
        if (!hasAny) return false;
        if (draft.primaryLanguage && LANGUAGES.includes(draft.primaryLanguage)) {
            ed.primaryLanguage = draft.primaryLanguage;
        }
        const preferred = [draft.primaryLanguage, ed.primaryLanguage, 'fa', 'ps', 'en']
            .find((lang) => lang && LANGUAGES.includes(lang) && ed.translations[lang] && ed.translations[lang].title);
        ed.activeLang = preferred || 'fa';
        return true;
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
            const pendingDraft = !id ? state.pendingNewsDraft : null;
            if (pendingDraft) state.pendingNewsDraft = null;
            const results = await Promise.all([
                loadCategories().catch(() => null),
                ensureUploadLimits().catch(() => null),
                articlePromise,
            ]);
            if (token !== state.viewToken) return;
            const articleRes = results[2];
            let importedDraft = false;
            if (id) {
                if (!articleRes || !articleRes.article) throw new ApiError(404, 'Article not found.');
                state.editor = editorStateFromArticle(articleRes.article, 'fa');
            } else {
                state.editor = newEditorState();
                if (pendingDraft) importedDraft = applyPendingNewsDraft(state.editor, pendingDraft);
            }
            state.editorDirty = importedDraft;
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

        content.innerHTML = `
            <form id="newsEditorForm" class="editor-form" novalidate autocomplete="off">
                ${pageHead({
                    eyebrow: isNew ? 'New article' : (isPublished ? 'Published article' : 'Draft article'),
                    title: isNew ? 'Create a new article' : 'Edit article',
                    subtitle: isNew
                        ? 'Write the story in Dari, Pashto and English, optionally upload a cover image, preview it and publish when ready.'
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
                                    <h2 class="panel-title" id="coverHeading">Cover image <span class="optional">Optional</span></h2>
                                </div>
                                <div id="coverBox" class="cover-box"></div>
                                <p class="field-hint">Optional — upload a banner/cover image or leave it empty.</p>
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
                <p class="cover-drop-title">No cover image yet (optional)</p>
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
        const url = safeImageUrl(image.url || '');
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
                        <button type="button" class="btn btn-outline btn-sm" data-image-action="copy" data-filename="${esc(filename)}" data-url="${esc(url)}" title="Copy the public URL of this image">${icon('link', 14)} Copy URL</button>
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

    async function copyToClipboard(value, successMessage) {
        const text = String(value == null ? '' : value);
        let ok = false;
        try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                await navigator.clipboard.writeText(text);
                ok = true;
            }
        } catch (error) { /* fall through to legacy copy */ }
        if (!ok) {
            try {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.position = 'fixed';
                ta.style.top = '0';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.focus();
                ta.select();
                ok = document.execCommand('copy');
                ta.remove();
            } catch (error) { ok = false; }
        }
        if (ok) toast(successMessage || 'Link copied to clipboard.', 'success', 2600);
        else toast(`Copy this link manually: ${text}`, 'info', 9000);
        return ok;
    }

    async function copyImageUrl(url) {
        let absolute = url;
        try { absolute = new URL(url, location.origin).href; } catch (error) { /* keep relative */ }
        const ok = await copyToClipboard(absolute, 'Image URL copied to clipboard.');
        if (!ok) toast(`Image URL: ${absolute}`, 'info', 9000);
    }

    function itemPublicPath(kind, id) {
        const pages = {
            visa: 'visa-program.html',
            scholarship: 'scholarship.html',
            job: 'job.html',
            software: 'software-service.html',
        };
        return `/${pages[kind] || ''}?id=${encodeURIComponent(String(id))}`;
    }

    function itemPublicUrl(kind, id) {
        const path = itemPublicPath(kind, id);
        try { return new URL(path, location.origin).href; } catch (error) { return path; }
    }

    function itemLinkBoxHtml(kind, id, options = {}) {
        if (!id) return '';
        const url = itemPublicUrl(kind, id);
        const path = itemPublicPath(kind, id);
        const note = options.note || '';
        return `<div class="item-pub-link${options.compact ? ' is-compact' : ''}">
            <div class="item-pub-link-head">
                <span class="item-pub-link-icon">${icon('link', 16)}</span>
                <div class="item-pub-link-text">
                    <strong>${esc(options.title || 'Permanent public link')}</strong>
                    <code dir="ltr">${esc(url)}</code>
                    ${note ? `<span class="item-pub-note">${esc(note)}</span>` : ''}
                </div>
            </div>
            <div class="item-pub-link-actions">
                <button type="button" class="btn btn-outline btn-sm" data-item-copy-link="${esc(url)}">${icon('copy', 14)} Copy link</button>
                <a class="btn btn-outline btn-sm" href="${esc(path)}" target="_blank" rel="noopener">${icon('external', 14)} Open page</a>
            </div>
        </div>`;
    }

    /* ======================================================================
       Extended services, applications, payments, settings & staff
       ====================================================================== */

    const ITEM_KIND_META = {
        visa: {
            navTitle: 'Humanitarian Visa Management',
            title: 'Humanitarian Visa Management',
            singular: 'Visa Program',
            eyebrow: 'Services',
            subtitle: 'Manage destination countries and humanitarian visa programs. Published programs appear automatically on the Humanitarian Visa page.',
            emptyTitle: 'No visa programs yet',
            emptyText: 'Click "Add New" to create the first humanitarian visa program.',
            icon: 'plane',
        },
        scholarship: {
            navTitle: 'Scholarship Management',
            title: 'Scholarship Management',
            singular: 'Scholarship',
            eyebrow: 'Services',
            subtitle: 'Manage education levels, deadlines, requirements and registration fees. Published scholarships appear automatically on the Scholarships page.',
            emptyTitle: 'No scholarships yet',
            emptyText: 'Click "Add New" to create the first scholarship opportunity.',
            icon: 'graduation-cap',
        },
        job: {
            navTitle: 'Job Management',
            title: 'Job Announcement Management',
            singular: 'Job Announcement',
            eyebrow: 'Services',
            subtitle: 'Manage job announcements, deadlines, requirements and optional paid registration services. Published jobs appear automatically on the Job Opportunities page.',
            emptyTitle: 'No job announcements yet',
            emptyText: 'Click "Add New" to publish the first job announcement.',
            icon: 'briefcase',
        },
        software: {
            navTitle: 'Software Development Management',
            title: 'Software Development Management',
            singular: 'Software Service',
            eyebrow: 'Services',
            subtitle: 'Manage software development categories, prices, delivery times and details. Published services appear automatically on the Software Development page.',
            emptyTitle: 'No software services yet',
            emptyText: 'Click "Add New" to create the first software service.',
            icon: 'code',
        },
    };

    const SW_CATEGORY_OPTIONS = [
        ['website', 'Website Development'],
        ['android', 'Android App Development'],
        ['ios', 'iOS App Development'],
        ['webapp', 'Web Applications'],
        ['uiux', 'UI/UX Design'],
        ['custom', 'Custom Software'],
        ['backend', 'Database & Backend Development'],
        ['consultation', 'Technical Consultation'],
    ];

    const EDUCATION_LEVEL_OPTIONS = [
        ['high_school', 'High School Graduates (Grade 12)'],
        ['bachelor', "Bachelor's Degree"],
        ['master', "Master's Degree"],
        ['phd', 'PhD'],
        ['other', 'Other Opportunities'],
    ];

    const DEFAULT_FEE_PRESETS = { individual: 2000, family: 2500, scholarship: 3000, job: 1500 };

    const ITEM_FIELDS = {
        visa: [
            { section: 'Basic information' },
            { key: 'country_name', label: 'Country name', type: 'i18n-text', required: true },
            { key: 'country_code', label: 'Country code (e.g. de)', type: 'text', placeholder: 'de' },
            { key: 'title', label: 'Program title', type: 'i18n-text' },
            { key: 'flag_url', label: 'Country flag image', type: 'image' },
            { key: 'cover_image_url', label: 'Cover image', type: 'image' },
            { key: 'fee_individual', label: 'Individual fee', type: 'number' },
            { key: 'fee_family', label: 'Family fee', type: 'number' },
            { key: 'fee_type', label: 'Default cart fee type', type: 'select', options: [['individual', 'Individual'], ['family', 'Family']] },
            { key: 'currency', label: 'Currency', type: 'text', placeholder: 'AFN' },
            { key: 'short_description', label: 'Short description', type: 'i18n-textarea' },
            { section: 'Program details' },
            { key: 'description', label: 'Program information', type: 'i18n-textarea' },
            { key: 'eligibility', label: 'Eligibility requirements', type: 'i18n-textarea' },
            { key: 'conditions', label: 'Application conditions', type: 'i18n-textarea' },
            { key: 'documents', label: 'Required documents', type: 'i18n-textarea' },
            { key: 'instructions', label: 'Application instructions', type: 'i18n-textarea' },
            { key: 'featured', label: 'Featured opportunity', type: 'checkbox' },
            { key: 'payment_url', label: 'Payment URL (optional)', type: 'url' },
        ],
        scholarship: [
            { section: 'Basic information' },
            { key: 'title', label: 'Scholarship title', type: 'i18n-text', required: true },
            { key: 'institution', label: 'University / Institution', type: 'text' },
            { key: 'department', label: 'Department', type: 'text' },
            { key: 'logo_url', label: 'Institution logo', type: 'image' },
            { key: 'image_url', label: 'Cover image', type: 'image' },
            { key: 'country_name', label: 'Country', type: 'i18n-text' },
            { key: 'country_code', label: 'Country code (e.g. tr)', type: 'text', placeholder: 'ie' },
            { key: 'city', label: 'City', type: 'text' },
            { key: 'study_location', label: 'Study location', type: 'text' },
            { key: 'category', label: 'Scholarship category', type: 'select', allowEmpty: true, options: [['Scholarship', 'Scholarship'], ['Fellowship', 'Fellowship'], ['Grant', 'Grant'], ['Award', 'Award'], ['Other', 'Other']] },
            { key: 'reference_id', label: 'Opportunity reference ID', type: 'text' },
            { key: 'opportunity_type', label: 'Opportunity type', type: 'text' },
            { key: 'flag_url', label: 'Country flag image', type: 'image' },
            { key: 'publication_date', label: 'Publication date', type: 'date' },
            { key: 'deadline', label: 'Application deadline', type: 'date' },
            { key: 'fee', label: 'Visa Guide registration fee', type: 'number' },
            { key: 'currency', label: 'Currency', type: 'text', placeholder: 'AFN' },
            { key: 'payment_url', label: 'Payment URL (optional)', type: 'url' },
            { key: 'featured', label: 'Featured opportunity', type: 'checkbox' },
            { key: 'short_description', label: 'Short description', type: 'i18n-textarea' },
            { section: 'Academic information' },
            { key: 'level', label: 'Study level', type: 'select', allowEmpty: true, options: [['high_school', 'High School'], ['diploma', 'Diploma'], ['bachelor', "Bachelor's Degree"], ['master', "Master's Degree"], ['phd', 'PhD'], ['postdoctoral', 'Postdoctoral'], ['other', 'Other']] },
            { key: 'academic_field', label: 'Academic field', type: 'text' },
            { key: 'available_programs', label: 'Available programs', type: 'i18n-textarea' },
            { key: 'degree_requirements', label: 'Degree requirements', type: 'i18n-textarea' },
            { key: 'gpa_requirements', label: 'GPA requirements', type: 'text' },
            { key: 'academic_qualifications', label: 'Academic qualifications', type: 'i18n-textarea' },
            { key: 'language_requirements', label: 'Language requirements', type: 'i18n-textarea' },
            { key: 'ielts_toefl', label: 'IELTS / TOEFL requirement', type: 'text' },
            { key: 'medium_of_instruction', label: 'Medium of instruction', type: 'text' },
            { key: 'gender_eligibility', label: 'Gender eligibility', type: 'text' },
            { key: 'nationality_eligibility', label: 'Nationality eligibility', type: 'text' },
            { key: 'eligible_countries', label: 'Eligible countries', type: 'text' },
            { section: 'Funding information' },
            { key: 'funding_type', label: 'Funding type', type: 'select', allowEmpty: true, options: [['Fully Funded', 'Fully Funded'], ['Partially Funded', 'Partially Funded'], ['Self-Funded', 'Self-Funded']] },
            { key: 'tuition_coverage', label: 'Tuition coverage', type: 'text' },
            { key: 'monthly_stipend', label: 'Monthly stipend', type: 'text' },
            { key: 'annual_funding', label: 'Annual funding', type: 'text' },
            { key: 'accommodation', label: 'Accommodation', type: 'text' },
            { key: 'travel_expenses', label: 'Travel expenses', type: 'text' },
            { key: 'health_insurance', label: 'Health insurance', type: 'text' },
            { key: 'benefits', label: 'Other benefits / funding details', type: 'i18n-textarea' },
            { section: 'Scholarship details' },
            { key: 'description', label: 'Scholarship description', type: 'i18n-textarea' },
            { key: 'eligibility', label: 'Eligibility criteria', type: 'i18n-textarea' },
            { key: 'documents', label: 'Required documents', type: 'i18n-textarea' },
            { key: 'instructions', label: 'Application steps', type: 'i18n-textarea' },
            { key: 'important_notes', label: 'Important notes', type: 'i18n-textarea' },
            { key: 'faq', label: 'Frequently asked questions (FAQ)', type: 'i18n-textarea' },
            { section: 'Application information' },
            { key: 'opening_date', label: 'Application opening date', type: 'date' },
            { key: 'program_start_date', label: 'Program start date', type: 'date' },
            { key: 'program_duration', label: 'Program duration', type: 'text' },
            { key: 'application_url', label: 'Official application link', type: 'url', placeholder: 'https://…' },
            { key: 'official_website', label: 'Official scholarship website', type: 'url', placeholder: 'https://…' },
            { key: 'official_source', label: 'Official source', type: 'url', placeholder: 'https://…' },
            { key: 'contact_email', label: 'Contact email', type: 'text' },
            { key: 'whatsapp_contact', label: 'WhatsApp contact', type: 'text' },
            { key: 'similar_scholarships', label: 'Similar scholarships', type: 'text' },
            { key: 'related_fields', label: 'Related academic fields', type: 'text' },
            { key: 'last_verified_date', label: 'Last verification date', type: 'date' },
        ],
        job: [
            { section: 'Basic information' },
            { key: 'title', label: 'Job title', type: 'i18n-text', required: true },
            { key: 'organization', label: 'Organization / Company', type: 'text' },
            { key: 'logo_url', label: 'Organization logo', type: 'image' },
            { key: 'image_url', label: 'Cover image', type: 'image' },
            { key: 'country', label: 'Country', type: 'text' },
            { key: 'country_code', label: 'Country code (e.g. de)', type: 'text', placeholder: 'af' },
            { key: 'city', label: 'City', type: 'text' },
            { key: 'location', label: 'Location', type: 'text' },
            { key: 'reference_number', label: 'Job reference number', type: 'text' },
            { key: 'announcement_type', label: 'Announcement type', type: 'select', allowEmpty: true, options: [['New Announcement', 'New Announcement'], ['Re-announcement', 'Re-announcement'], ['Other', 'Other']] },
            { key: 'category', label: 'Job category', type: 'text' },
            { key: 'functional_area', label: 'Functional area', type: 'text' },
            { key: 'flag_url', label: 'Country flag image', type: 'image' },
            { key: 'publication_date', label: 'Publication date', type: 'date' },
            { key: 'deadline', label: 'Application deadline', type: 'date' },
            { key: 'fee', label: 'Visa Guide registration fee (0 = no paid service)', type: 'number' },
            { key: 'currency', label: 'Currency', type: 'text', placeholder: 'AFN' },
            { key: 'payment_url', label: 'Payment URL (optional)', type: 'url' },
            { key: 'featured', label: 'Featured opportunity', type: 'checkbox' },
            { key: 'short_description', label: 'Short description', type: 'i18n-textarea' },
            { key: 'job_summary', label: 'Job summary', type: 'i18n-textarea' },
            { key: 'description', label: 'Job description', type: 'i18n-textarea' },
            { section: 'Employment details' },
            { key: 'employment_type', label: 'Employment type', type: 'select', allowEmpty: true, options: [['Full Time', 'Full-time'], ['Part Time', 'Part-time'], ['Contract', 'Contract'], ['Internship', 'Internship'], ['Remote', 'Remote']] },
            { key: 'vacancies', label: 'Number of vacancies', type: 'number' },
            { key: 'salary', label: 'Salary / Salary range', type: 'text' },
            { key: 'experience_required', label: 'Experience required', type: 'text' },
            { key: 'education_required', label: 'Education required', type: 'text' },
            { key: 'contract_type', label: 'Contract type', type: 'text' },
            { key: 'contract_duration', label: 'Contract duration', type: 'text' },
            { key: 'probation_period', label: 'Probation period', type: 'text' },
            { key: 'contract_extension', label: 'Contract extension', type: 'select', allowEmpty: true, options: [['Yes', 'Yes'], ['No', 'No']] },
            { key: 'travel_required', label: 'Travel required', type: 'select', allowEmpty: true, options: [['Yes', 'Yes'], ['No', 'No']] },
            { key: 'nationality', label: 'Nationality requirements', type: 'text' },
            { key: 'gender', label: 'Gender requirements', type: 'select', allowEmpty: true, options: [['Male', 'Male'], ['Female', 'Female'], ['Any', 'Any']] },
            { section: 'Qualifications' },
            { key: 'academic_qualifications', label: 'Academic qualifications', type: 'i18n-textarea' },
            { key: 'experience_details', label: 'Required experience', type: 'i18n-textarea' },
            { key: 'technical_skills', label: 'Technical skills', type: 'i18n-textarea' },
            { key: 'language_requirements', label: 'Language requirements', type: 'i18n-textarea' },
            { key: 'communication_skills', label: 'Communication skills', type: 'i18n-textarea' },
            { key: 'other_requirements', label: 'Other requirements', type: 'i18n-textarea' },
            { key: 'qualifications', label: 'Qualifications and requirements', type: 'i18n-textarea' },
            { section: 'Application details' },
            { key: 'application_url', label: 'Official application link', type: 'url', placeholder: 'https://…' },
            { key: 'official_website', label: 'Official website', type: 'url', placeholder: 'https://…' },
            { key: 'contact_email', label: 'Contact email', type: 'text' },
            { key: 'whatsapp_contact', label: 'WhatsApp contact', type: 'text' },
            { key: 'instructions', label: 'Application instructions / Submission guidelines', type: 'i18n-textarea' },
            { key: 'additional_instructions', label: 'Additional instructions', type: 'i18n-textarea' },
            { section: 'Additional sections' },
            { key: 'responsibilities', label: 'Key responsibilities', type: 'i18n-textarea' },
            { key: 'benefits', label: 'Benefits', type: 'i18n-textarea' },
            { key: 'documents', label: 'Required documents', type: 'i18n-textarea' },
            { key: 'important_notes', label: 'Important notes', type: 'i18n-textarea' },
            { key: 'organization_information', label: 'Organization information', type: 'i18n-textarea' },
            { key: 'additional_information', label: 'Additional information', type: 'i18n-textarea' },
        ],
        software: [
            { section: 'Basic information' },
            { key: 'title', label: 'Service title', type: 'i18n-text', required: true },
            { key: 'category', label: 'Service category', type: 'select', options: SW_CATEGORY_OPTIONS },
            { key: 'image_url', label: 'Service image', type: 'image' },
            { key: 'price', label: 'Price', type: 'number' },
            { key: 'currency', label: 'Currency', type: 'text', placeholder: 'AFN' },
            { key: 'delivery_time', label: 'Estimated delivery time', type: 'text', placeholder: '2 weeks' },
            { key: 'featured', label: 'Featured service', type: 'checkbox' },
            { key: 'short_description', label: 'Short description', type: 'i18n-textarea' },
            { section: 'Service details' },
            { key: 'description', label: 'Service description', type: 'i18n-textarea' },
            { key: 'features', label: 'Available features', type: 'i18n-textarea' },
            { key: 'process', label: 'Project process', type: 'i18n-textarea' },
        ],
    };

    const APP_STATUS_LABELS = {
        new: 'New', pending: 'Pending', pending_payment: 'Pending Payment', paid: 'Paid',
        under_review: 'Under Review', approved: 'Approved', rejected: 'Rejected', completed: 'Completed',
    };
    const PAYMENT_STATUS_LABELS = {
        pending: 'Pending', paid: 'Paid', failed: 'Failed', refunded: 'Refunded',
    };
    const I18N_LANGS = [['fa', 'Persian'], ['en', 'English']];

    function i18nAny(value) {
        if (value == null) return '';
        if (typeof value === 'string') return value;
        if (typeof value !== 'object') return '';
        const order = ['en', 'fa', 'ps'];
        for (const lang of order) {
            if (typeof value[lang] === 'string' && value[lang].trim()) return value[lang].trim();
        }
        for (const key of Object.keys(value)) {
            if (typeof value[key] === 'string' && value[key].trim()) return value[key].trim();
        }
        return '';
    }

    function itemDisplayTitle(item) {
        const d = item.data || {};
        if (item.kind === 'visa') {
            const country = i18nAny(d.country_name);
            const title = i18nAny(d.title);
            if (country && title && title !== country) return `${country} — ${title}`;
            return country || title || 'Untitled';
        }
        return i18nAny(d.title) || 'Untitled';
    }

    async function loadFeesPresets() {
        if (!isAdmin()) return DEFAULT_FEE_PRESETS;
        try {
            const data = await api('/api/admin/settings');
            state.settingsCache = data;
            const fees = data && data.website && data.website.fees ? data.website.fees : {};
            return {
                individual: Number.isFinite(Number(fees.visa_individual)) ? Number(fees.visa_individual) : DEFAULT_FEE_PRESETS.individual,
                family: Number.isFinite(Number(fees.visa_family)) ? Number(fees.visa_family) : DEFAULT_FEE_PRESETS.family,
                scholarship: Number.isFinite(Number(fees.scholarship)) ? Number(fees.scholarship) : DEFAULT_FEE_PRESETS.scholarship,
                job: Number.isFinite(Number(fees.job)) ? Number(fees.job) : DEFAULT_FEE_PRESETS.job,
            };
        } catch (error) {
            const fees = state.settingsCache && state.settingsCache.website && state.settingsCache.website.fees ? state.settingsCache.website.fees : {};
            return {
                individual: Number.isFinite(Number(fees.visa_individual)) ? Number(fees.visa_individual) : DEFAULT_FEE_PRESETS.individual,
                family: Number.isFinite(Number(fees.visa_family)) ? Number(fees.visa_family) : DEFAULT_FEE_PRESETS.family,
                scholarship: Number.isFinite(Number(fees.scholarship)) ? Number(fees.scholarship) : DEFAULT_FEE_PRESETS.scholarship,
                job: Number.isFinite(Number(fees.job)) ? Number(fees.job) : DEFAULT_FEE_PRESETS.job,
            };
        }
    }

    function itemMetaLine(item) {
        const d = item.data || {};
        const bits = [];
        if (item.kind === 'visa') {
            const cur = d.currency || 'AFN';
            const hasInd = d.fee_individual != null && d.fee_individual !== '' && Number.isFinite(Number(d.fee_individual));
            const hasFam = d.fee_family != null && d.fee_family !== '' && Number.isFinite(Number(d.fee_family));
            if (hasInd) bits.push(`Individual: ${Number(d.fee_individual).toLocaleString('en-US')} ${cur}`);
            if (hasFam) bits.push(`Family: ${Number(d.fee_family).toLocaleString('en-US')} ${cur}`);
            if (!hasInd && !hasFam && d.fee != null) bits.push(`${Number(d.fee).toLocaleString('en-US')} ${cur}`);
        } else if (item.kind === 'scholarship') {
            const lvl = EDUCATION_LEVEL_OPTIONS.find((o) => o[0] === d.level);
            if (d.institution) bits.push(String(d.institution));
            if (lvl) bits.push(lvl[1]);
            if (d.country_name) bits.push(i18nAny(d.country_name));
            if (d.reference_id) bits.push(`Ref: ${d.reference_id}`);
            if (d.deadline) bits.push(`Deadline: ${d.deadline}`);
            if (d.fee != null) bits.push(`${Number(d.fee).toLocaleString('en-US')} ${d.currency || 'AFN'}`);
        } else if (item.kind === 'job') {
            if (d.organization) bits.push(String(d.organization));
            if (d.location) bits.push(String(d.location));
            if (d.reference_number) bits.push(`Ref: ${d.reference_number}`);
            if (d.deadline) bits.push(`Deadline: ${d.deadline}`);
            if (Number(d.fee) > 0) bits.push(`${Number(d.fee).toLocaleString('en-US')} ${d.currency || 'AFN'}`);
            else bits.push('No fee');
        } else if (item.kind === 'software') {
            const cat = SW_CATEGORY_OPTIONS.find((o) => o[0] === d.category);
            if (cat) bits.push(cat[1]);
            if (d.price != null && d.price !== '') bits.push(`${Number(d.price).toLocaleString('en-US')} ${d.currency || 'AFN'}`);
            else bits.push('Price on request');
        }
        return bits.filter(Boolean).join(' · ');
    }

    function isItemExpired(item) {
        if (!item || item.status !== 'published') return false;
        const d = item.data && typeof item.data === 'object' ? item.data : {};
        const deadline = d.deadline || '';
        if (!deadline) return false;
        const dt = new Date(String(deadline).length === 10 ? deadline + 'T23:59:59Z' : deadline);
        return !Number.isNaN(dt.getTime()) && dt.getTime() < Date.now();
    }

    function itemStatusBadge(status, data) {
        if (status === 'published') {
            if (isItemExpired({ status, data })) {
                return `<span class="status-badge status-expired">${icon('alert-circle', 13)} Expired</span>`;
            }
            return `<span class="status-badge status-published">${icon('check-circle', 13)} Published</span>`;
        }
        if (status === 'archived') return `<span class="status-badge status-archived">${icon('file-text', 13)} Archived</span>`;
        return `<span class="status-badge status-draft">${icon('clock', 13)} Draft</span>`;
    }

    async function renderItemsView(token, kind) {
        const meta = ITEM_KIND_META[kind];
        const content = $('#pageContent');
        if (!meta) { content.innerHTML = errorPanelHtml('Unknown content type', 'The requested management section does not exist.'); return; }
        content.innerHTML = loadingPanel(`Loading ${meta.title}…`);
        try {
            const [data, presets] = await Promise.all([
                api(`/api/admin/items?kind=${encodeURIComponent(kind)}`),
                kind === 'visa' ? loadFeesPresets() : Promise.resolve(null),
            ]);
            if (token !== state.viewToken) return;
            if (kind === 'visa') state.visaPresets = presets || DEFAULT_FEE_PRESETS;
            state.itemsView = {
                kind,
                items: Array.isArray(data.items) ? data.items : [],
                search: '',
                status: '',
            };
            paintItemsView();
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Content could not be loaded', error.message);
        }
    }

    function normalizeVisaSpecial(source) {
        return (Array.isArray(source) ? source : []).filter((x) => x && typeof x === 'object').map((x) => ({
            label: String(x.label || x.title || ''),
            value: x.value == null ? '' : String(x.value),
            options: x.options == null ? '' : String(x.options),
            icon: String(x.icon || 'sparkles') || 'sparkles',
        }));
    }

    function itemNormalizedVisaFees(d) {
        d = d && typeof d === 'object' ? d : {};
        const valid = (v) => v != null && v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0;
        let ind = valid(d.fee_individual) ? Number(d.fee_individual) : null;
        let fam = valid(d.fee_family) ? Number(d.fee_family) : null;
        const legacy = valid(d.fee) && Number(d.fee) > 0 ? Number(d.fee) : null;
        if (ind == null && fam == null && legacy != null) {
            if (d.fee_type === 'family') fam = legacy;
            else ind = legacy;
        }
        return { individual: ind, family: fam };
    }

    function computeVisaGlobals(items, presets) {
        const list = Array.isArray(items) ? items : [];
        const first = list.find((it) => it && it.data && typeof it.data === 'object') || null;
        const d0 = first ? first.data : {};
        const fees0 = itemNormalizedVisaFees(d0);
        const feeIndividual = fees0.individual != null ? fees0.individual : presets.individual;
        const feeFamily = fees0.family != null ? fees0.family : presets.family;
        const feeType = d0.fee_type === 'family' ? 'family' : 'individual';
        const currency = String(d0.currency || 'AFN').trim() || 'AFN';
        const seen = new Set();
        const specialOptions = [];
        list.forEach((it) => {
            const data = it && it.data && typeof it.data === 'object' ? it.data : {};
            const source = Array.isArray(data.special_options) && data.special_options.length
                ? data.special_options
                : (Array.isArray(data.custom_fields) ? data.custom_fields : []);
            normalizeVisaSpecial(source).forEach((so) => {
                if (!so.label && !so.value && !so.options) return;
                const key = [so.label, so.value, so.options].join('\u0001');
                if (seen.has(key)) return;
                seen.add(key);
                specialOptions.push(so);
            });
        });
        return { feeIndividual, feeFamily, feeType, currency, specialOptions };
    }

    function visaGlobalPanelHtml(items, presets) {
        const g = computeVisaGlobals(items, presets);
        state.visaGlobals = g;
        return `<section class="panel visa-global-panel" aria-labelledby="visaGlobalHeading">
            <div class="panel-head">
                <div>
                    <h2 class="panel-title" id="visaGlobalHeading">All countries — common fields</h2>
                    <p class="panel-subtitle">These fields are shown above all countries and apply the same values to every humanitarian visa program. Saving updates all countries together.</p>
                </div>
            </div>
            <form id="visaGlobalForm" class="settings-form" novalidate autocomplete="off">
                <div class="form-grid-2">
                    <div class="field">
                        <label class="field-label" for="visaGlobalFeeInd">Individual fee</label>
                        <input class="input" id="visaGlobalFeeInd" type="number" min="0" step="any" value="${esc(g.feeIndividual)}">
                    </div>
                    <div class="field">
                        <label class="field-label" for="visaGlobalFeeFam">Family fee</label>
                        <input class="input" id="visaGlobalFeeFam" type="number" min="0" step="any" value="${esc(g.feeFamily)}">
                    </div>
                    <div class="field">
                        <label class="field-label" for="visaGlobalFeeType">Default cart fee type</label>
                        <select class="input select" id="visaGlobalFeeType">
                            <option value="individual"${g.feeType !== 'family' ? ' selected' : ''}>Individual</option>
                            <option value="family"${g.feeType === 'family' ? ' selected' : ''}>Family</option>
                        </select>
                    </div>
                    <div class="field">
                        <label class="field-label" for="visaGlobalCurrency">Currency</label>
                        <input class="input" id="visaGlobalCurrency" type="text" maxlength="12" value="${esc(g.currency)}" placeholder="AFN">
                    </div>
                </div>
                <div class="item-form-section visa-global-specials">
                    <h3 class="item-form-section-title">Special options (all countries)</h3>
                    <div id="visaGlobalSpecialList"></div>
                    <button type="button" class="btn btn-outline btn-sm" id="visaGlobalAddSpecial">${icon('plus', 15)} Add special option</button>
                    <p class="field-hint">Add as many special options as needed. Each option can have a title, details/price and comma-separated choices. The same list is applied to every country.</p>
                </div>
                <div class="visa-global-actions">
                    <button type="submit" class="btn btn-primary" id="visaGlobalSaveBtn">${icon('save', 16)} Save for all countries</button>
                    <span class="field-hint" id="visaGlobalStatus" role="status" aria-live="polite"></span>
                </div>
            </form>
        </section>`;
    }

    function bindVisaGlobalPanel(form) {
        const view = state.itemsView;
        if (!form || !view || view.kind !== 'visa') return;
        const listBox = form.querySelector('#visaGlobalSpecialList');
        const addBtn = form.querySelector('#visaGlobalAddSpecial');
        const statusBox = form.querySelector('#visaGlobalStatus');
        const saveBtn = form.querySelector('#visaGlobalSaveBtn');
        let specials = normalizeVisaSpecial(state.visaGlobals ? state.visaGlobals.specialOptions : []);
        const rowHtml = (so, idx) => `<div class="cf-row cf-row-special" data-gso-idx="${idx}">
            <input class="input cf-label" data-gso-prop="label" type="text" maxlength="160" placeholder="Option title" value="${esc(so.label)}">
            <input class="input cf-value" data-gso-prop="value" type="text" maxlength="500" placeholder="Price / details" value="${esc(so.value)}">
            <input class="input cf-special-options" data-gso-prop="options" type="text" maxlength="500" placeholder="Choices (comma separated)" value="${esc(so.options)}">
            <div class="cf-row-actions">
                <button type="button" class="icon-btn" data-gso-action="up" title="Move up" aria-label="Move option up"${idx === 0 ? ' disabled' : ''}>${icon('chevron-left', 14)}</button>
                <button type="button" class="icon-btn" data-gso-action="down" title="Move down" aria-label="Move option down"${idx === specials.length - 1 ? ' disabled' : ''}>${icon('chevron-right', 14)}</button>
                <button type="button" class="icon-btn icon-btn-danger" data-gso-action="remove" title="Remove option" aria-label="Remove option">${icon('trash', 14)}</button>
            </div>
        </div>`;
        const renderSpecials = () => {
            if (!listBox) return;
            listBox.innerHTML = specials.length ? specials.map(rowHtml).join('') : '<p class="field-hint">No special options yet.</p>';
            hydrateIcons(listBox);
        };
        renderSpecials();
        if (addBtn) addBtn.addEventListener('click', () => {
            specials.push({ label: '', value: '', options: '', icon: 'sparkles' });
            renderSpecials();
        });
        if (listBox) {
            listBox.addEventListener('input', (event) => {
                const row = event.target.closest('[data-gso-idx]');
                if (!row) return;
                const idx = Number(row.getAttribute('data-gso-idx'));
                const prop = event.target.getAttribute('data-gso-prop');
                if (!prop || !specials[idx]) return;
                specials[idx][prop] = event.target.value;
            });
            listBox.addEventListener('click', (event) => {
                const btn = event.target.closest('[data-gso-action]');
                if (!btn) return;
                const row = btn.closest('[data-gso-idx]');
                if (!row) return;
                const idx = Number(row.getAttribute('data-gso-idx'));
                const act = btn.getAttribute('data-gso-action');
                if (act === 'remove') specials.splice(idx, 1);
                else if (act === 'up' && idx > 0) { const t = specials[idx - 1]; specials[idx - 1] = specials[idx]; specials[idx] = t; }
                else if (act === 'down' && idx < specials.length - 1) { const t = specials[idx + 1]; specials[idx + 1] = specials[idx]; specials[idx] = t; }
                renderSpecials();
            });
        }
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (saveBtn.disabled) return;
            const readNum = (sel) => {
                const raw = form.querySelector(sel).value.trim();
                if (raw === '') return null;
                const n = Number(raw);
                return Number.isFinite(n) && n >= 0 ? n : NaN;
            };
            const ind = readNum('#visaGlobalFeeInd');
            const fam = readNum('#visaGlobalFeeFam');
            if (Number.isNaN(ind) || Number.isNaN(fam)) {
                if (statusBox) statusBox.textContent = 'Fees must be valid positive numbers.';
                toast('Fees must be valid positive numbers.', 'error');
                return;
            }
            const feeTypeRaw = form.querySelector('#visaGlobalFeeType').value === 'family' ? 'family' : 'individual';
            const currency = form.querySelector('#visaGlobalCurrency').value.trim() || 'AFN';
            const specialsOut = specials
                .map((so, i) => ({
                    label: String(so.label || '').trim(),
                    value: String(so.value == null ? '' : so.value).trim(),
                    options: String(so.options == null ? '' : so.options).trim(),
                    icon: String(so.icon || 'sparkles').trim() || 'sparkles',
                    order: i,
                }))
                .filter((so) => so.label || so.value || so.options);
            const items = view.items || [];
            if (!items.length) {
                if (statusBox) statusBox.textContent = 'There are no visa countries to update yet.';
                toast('There are no visa countries to update yet.', 'info');
                return;
            }
            let pref = feeTypeRaw;
            if (pref === 'family' && fam == null && ind != null) pref = 'individual';
            if (pref === 'individual' && ind == null && fam != null) pref = 'family';
            const chosen = pref === 'family' ? fam : ind;
            const fee = chosen != null ? chosen : null;
            const customFields = specialsOut.map((so, i) => ({ label: so.label, type: 'text', value: so.value, icon: so.icon, options: so.options, order: i }));
            saveBtn.disabled = true;
            let done = 0;
            try {
                for (const item of items) {
                    if (statusBox) statusBox.textContent = `Saving all countries… ${done + 1} / ${items.length}`;
                    const data = JSON.parse(JSON.stringify(item.data || {}));
                    data.fee_individual = ind;
                    data.fee_family = fam;
                    data.fee_type = pref;
                    data.fee = fee;
                    data.currency = currency;
                    data.special_options = specialsOut;
                    data.custom_fields = customFields;
                    const res = await api(`/api/admin/items/${item.id}`, {
                        method: 'PUT',
                        json: { kind: 'visa', status: item.status, sort_order: item.sort_order, data },
                    });
                    const saved = res && res.item ? res.item : null;
                    if (saved) {
                        item.data = saved.data || data;
                        item.updated_at = saved.updated_at || new Date().toISOString();
                    } else {
                        item.data = data;
                        item.updated_at = new Date().toISOString();
                    }
                    done += 1;
                }
                state.visaGlobals = { feeIndividual: ind, feeFamily: fam, feeType: pref, currency, specialOptions: specialsOut };
                toast(`Common visa fields saved for all ${items.length} countries.`, 'success');
                paintItemsView();
            } catch (error) {
                if (statusBox) statusBox.textContent = done ? `Saved ${done} of ${items.length}. ${error.message || 'Could not save all countries.'}` : '';
                if (error.status !== 401) toast(error.message || 'The common visa fields could not be saved for all countries.', 'error');
                if (done > 0) {
                    try { paintItemsView(); } catch (e) { /* ignore */ }
                } else if (saveBtn.isConnected) {
                    saveBtn.disabled = false;
                }
            }
        });
    }

    function paintItemsView() {
        const view = state.itemsView;
        if (!view) return;
        const meta = ITEM_KIND_META[view.kind];
        const content = $('#pageContent');
        content.innerHTML = `
            ${pageHead({
                eyebrow: meta.eyebrow,
                title: meta.title,
                subtitle: meta.subtitle,
                actions: `<button type="button" class="btn btn-outline" data-action="import-pdf" data-kind="${esc(view.kind)}">${icon('upload', 17)} Import PDF (AI)</button><button type="button" class="btn btn-primary" data-action="new-item" data-kind="${esc(view.kind)}">${icon('plus', 17)} Add New</button>`,
            })}
            ${view.kind === 'visa' ? visaGlobalPanelHtml(view.items, state.visaPresets || DEFAULT_FEE_PRESETS) : ''}
            <section class="panel panel-table">
                <div class="toolbar" role="search">
                    <div class="search-box">
                        <span class="search-box-icon">${icon('search', 17)}</span>
                        <input id="itemsSearch" class="input search-input" type="search" placeholder="Search items…" maxlength="100" aria-label="Search items" autocomplete="off" value="${esc(view.search)}">
                    </div>
                    <div class="toolbar-selects">
                        <label class="select-wrap">
                            <span class="sr-only">Filter by status</span>
                            <select id="itemsStatusFilter" class="input select">
                                <option value="">All statuses</option>
                                <option value="published"${view.status === 'published' ? ' selected' : ''}>Published</option>
                                <option value="expired"${view.status === 'expired' ? ' selected' : ''}>Expired</option>
                                <option value="draft"${view.status === 'draft' ? ' selected' : ''}>Draft</option>
                                <option value="archived"${view.status === 'archived' ? ' selected' : ''}>Archived</option>
                            </select>
                        </label>
                        <button type="button" class="btn btn-outline btn-sm toolbar-refresh" data-action="refresh-items" title="Refresh list" aria-label="Refresh list">${icon('refresh', 15)}<span>Refresh</span></button>
                    </div>
                </div>
                <div id="itemsTableWrap" class="table-wrap"></div>
            </section>`;
        hydrateIcons(content);
        const visaGlobalForm = content.querySelector('#visaGlobalForm');
        if (visaGlobalForm) bindVisaGlobalPanel(visaGlobalForm);
        const searchInput = $('#itemsSearch');
        const statusFilter = $('#itemsStatusFilter');
        const tableWrap = $('#itemsTableWrap');
        const drawTable = () => {
            const search = (view.search || '').toLowerCase();
            const status = view.status || '';
            const items = view.items.filter((item) => {
                if (status === 'expired') { if (!isItemExpired(item)) return false; }
                else if (status && item.status !== status) return false;
                if (search && !(`${item.kind} ${itemDisplayTitle(item)} ${JSON.stringify(item.data || {})}`.toLowerCase().includes(search))) return false;
                return true;
            });
            if (!items.length) {
                tableWrap.innerHTML = `
                    <div class="empty-state">
                        <span class="empty-state-icon">${icon(meta.icon, 24)}</span>
                        <h3 class="empty-state-title">${view.items.length ? 'No items match these filters' : esc(meta.emptyTitle)}</h3>
                        <p class="empty-state-text">${view.items.length ? 'Try a different keyword or status.' : esc(meta.emptyText)}</p>
                        <div class="empty-state-actions">
                            ${view.items.length
                                ? `<button type="button" class="btn btn-outline" data-action="clear-item-filters">${icon('refresh', 15)} Clear filters</button>`
                                : `<button type="button" class="btn btn-primary" data-action="new-item" data-kind="${esc(view.kind)}">${icon('plus', 16)} Add New</button>`}
                        </div>
                    </div>`;
                hydrateIcons(tableWrap);
                return;
            }
            tableWrap.innerHTML = `
                <table class="data-table">
                    <thead><tr>
                        <th scope="col">${esc(meta.singular)}</th>
                        <th scope="col">Details</th>
                        <th scope="col">Status</th>
                        <th scope="col">Updated</th>
                        <th scope="col" class="th-actions">Actions</th>
                    </tr></thead>
                    <tbody>${items.map((item) => `
                        <tr data-item-row="${esc(item.id)}">
                            <td>
                                <div class="item-title-cell">
                                    <strong>${esc(itemDisplayTitle(item))}</strong>
                                    <span>${esc(meta.singular)} #${esc(item.id)}</span>
                                </div>
                            </td>
                            <td>${esc(itemMetaLine(item) || '—')}</td>
                            <td>${itemStatusBadge(item.status, item.data)}</td>
                            <td class="cell-date">${esc(formatDate(item.updated_at || item.created_at))}</td>
                            <td class="cell-actions">
                                <div class="row-actions">
                                    ${item.status === 'published'
                                        ? `<button type="button" class="icon-btn" data-item-action="copy-link" data-id="${esc(item.id)}" title="Copy public link" aria-label="Copy public link for ${esc(itemDisplayTitle(item))}">${icon('link', 15)}</button>
                                           <button type="button" class="icon-btn" data-item-action="open-page" data-id="${esc(item.id)}" title="Open public page" aria-label="Open public page for ${esc(itemDisplayTitle(item))}">${icon('external', 15)}</button>`
                                        : ''}
                                    <button type="button" class="icon-btn" data-item-action="preview" data-id="${esc(item.id)}" title="Preview" aria-label="Preview ${esc(itemDisplayTitle(item))}">${icon('eye', 15)}</button>
                                    <button type="button" class="icon-btn" data-item-action="edit" data-id="${esc(item.id)}" title="Edit ${esc(meta.singular)}" aria-label="Edit ${esc(itemDisplayTitle(item))}">${icon('pencil', 15)}</button>
                                    <button type="button" class="icon-btn" data-item-action="duplicate" data-id="${esc(item.id)}" title="Duplicate" aria-label="Duplicate ${esc(itemDisplayTitle(item))}">${icon('newspaper', 14)}</button>
                                    ${item.status === 'published'
                                        ? `<button type="button" class="icon-btn icon-btn-warn" data-item-action="unpublish" data-id="${esc(item.id)}" title="Unpublish" aria-label="Unpublish ${esc(itemDisplayTitle(item))}">${icon('file-text', 15)}</button>`
                                        : `<button type="button" class="icon-btn icon-btn-success" data-item-action="publish" data-id="${esc(item.id)}" title="Publish" aria-label="Publish ${esc(itemDisplayTitle(item))}">${icon('send', 15)}</button>`}
                                    ${item.status !== 'archived'
                                        ? `<button type="button" class="icon-btn" data-item-action="archive" data-id="${esc(item.id)}" title="Archive" aria-label="Archive ${esc(itemDisplayTitle(item))}">${icon('folder', 15)}</button>`
                                        : ''}
                                    ${isAdmin()
                                        ? `<button type="button" class="icon-btn icon-btn-danger" data-item-action="delete" data-id="${esc(item.id)}" title="Delete" aria-label="Delete ${esc(itemDisplayTitle(item))}">${icon('trash', 15)}</button>`
                                        : ''}
                                </div>
                            </td>
                        </tr>`).join('')}
                    </tbody>
                </table>`;
            hydrateIcons(tableWrap);
        };
        drawTable();
        searchInput.addEventListener('input', () => {
            view.search = searchInput.value.trim();
            drawTable();
        });
        statusFilter.addEventListener('change', () => {
            view.status = statusFilter.value;
            drawTable();
        });
    }

    function renderItemField(field, data, presets) {
        if (field.section) return `<div class="item-form-section"><h3 class="item-form-section-title">${esc(field.section)}</h3></div>`;
        const key = field.key;
        const label = esc(field.label);
        if (field.type === 'i18n-text' || field.type === 'i18n-textarea') {
            const obj = data[key] && typeof data[key] === 'object' ? data[key] : {};
            return `<div class="i18n-field">
                <div class="i18n-field-head"><label class="field-label">${label}${field.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label></div>
                <div class="i18n-grid">
                    ${I18N_LANGS.map(([lang, langLabel]) => `
                        <div>
                            <span class="i18n-lang-tag">${esc(langLabel)}</span>
                            ${field.type === 'i18n-textarea'
                                ? `<textarea class="input textarea" rows="3" data-i18n-field="${esc(key)}" data-lang="${lang}" maxlength="20000">${esc(obj[lang] || '')}</textarea>`
                                : `<input class="input" type="text" data-i18n-field="${esc(key)}" data-lang="${lang}" maxlength="240" value="${esc(obj[lang] || '')}">`}
                        </div>`).join('')}
                </div>
            </div>`;
        }
        if (field.type === 'image') {
            const value = data[key] || '';
            const previewSrc = safeImageUrl(value);
            return `<div class="field">
                <label class="field-label" for="item_${esc(key)}">${label}</label>
                <div class="image-field-row">
                    <img class="image-field-preview" data-image-preview="${esc(key)}" src="${esc(previewSrc)}" alt=""${value ? '' : ' hidden'}>
                    <input class="input" id="item_${esc(key)}" type="text" data-plain-field="${esc(key)}" maxlength="500" placeholder="https://…" value="${esc(value)}">
                    <input class="image-file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-image-file="${esc(key)}" aria-label="Upload ${label}">
                </div>
            </div>`;
        }
        if (field.type === 'checkbox') {
            const checked = data[key] === true || data[key] === 'true' || data[key] === 'Yes' || data[key] === 1 || data[key] === '1';
            return `<div class="field"><label class="checkbox-row"><input type="checkbox" data-plain-field="${esc(key)}"${checked ? ' checked' : ''}><span>${label}</span></label></div>`;
        }
        if (field.type === 'select') {
            const value = data[key] != null ? String(data[key]) : '';
            const options = field.options || [];
            return `<div class="field">
                <label class="field-label" for="item_${esc(key)}">${label}</label>
                <select class="input select" id="item_${esc(key)}" data-plain-field="${esc(key)}"${field.feeLinked ? ' data-fee-type-select="1"' : ''}>
                    ${field.allowEmpty ? '<option value="">— N/A (not specified) —</option>' : ''}
                    ${options.map(([val, text]) => `<option value="${esc(val)}"${val === value ? ' selected' : ''}>${esc(text)}</option>`).join('')}
                </select>
            </div>`;
        }
        const value = data[key] != null ? data[key] : '';
        if (field.type === 'textarea') {
            return `<div class="field">
                <label class="field-label" for="item_${esc(key)}">${label}</label>
                <textarea class="input textarea" id="item_${esc(key)}" data-plain-field="${esc(key)}" rows="3" maxlength="20000" placeholder="${esc(field.placeholder || 'Leave blank for N/A')}">${esc(value)}</textarea>
            </div>`;
        }
        const type = field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'url' ? 'url' : 'text';
        const ph = field.placeholder || (field.type === 'number' || field.type === 'date' ? '' : 'Leave blank for N/A');
        return `<div class="field">
            <label class="field-label" for="item_${esc(key)}">${label}</label>
            <input class="input" id="item_${esc(key)}" type="${type}" data-plain-field="${esc(key)}" value="${esc(value)}" placeholder="${esc(ph)}"${type === 'number' ? ' step="any" min="0"' : ''}>
        </div>`;
    }

    async function openItemModal(kind, item, prefillData) {
        const meta = ITEM_KIND_META[kind];
        if (!meta) return;
        const presets = await loadFeesPresets();
        const data = prefillData && typeof prefillData === 'object'
            ? JSON.parse(JSON.stringify(prefillData))
            : (item && item.data && typeof item.data === 'object' ? JSON.parse(JSON.stringify(item.data)) : {});
        if (!data.currency) data.currency = 'AFN';
        if (!item && !prefillData) {
            if (kind === 'visa') {
                const globalVisa = state.visaGlobals;
                if (!data.fee_type) data.fee_type = globalVisa ? globalVisa.feeType : 'individual';
                if (data.fee_individual == null || data.fee_individual === '') data.fee_individual = globalVisa && globalVisa.feeIndividual != null ? globalVisa.feeIndividual : presets.individual;
                if (data.fee_family == null || data.fee_family === '') data.fee_family = globalVisa && globalVisa.feeFamily != null ? globalVisa.feeFamily : presets.family;
                if (!data.currency && globalVisa && globalVisa.currency) data.currency = globalVisa.currency;
                if (globalVisa && Array.isArray(globalVisa.specialOptions) && globalVisa.specialOptions.length && !Array.isArray(data.special_options)) {
                    data.special_options = globalVisa.specialOptions.map((so, i) => ({ label: so.label, value: so.value, options: so.options, icon: so.icon || 'sparkles', order: i }));
                }
                if (data.fee == null) data.fee = data.fee_type === 'family' ? data.fee_family : data.fee_individual;
            } else if (kind === 'scholarship') {
                if (!data.level) data.level = 'high_school';
                if (data.fee == null) data.fee = presets.scholarship;
            } else if (kind === 'job') {
                if (!data.employment_type) data.employment_type = '';
                if (data.fee == null) data.fee = presets.job;
            } else if (kind === 'software') {
                if (!data.category) data.category = 'website';
            }
        }
        if (kind === 'visa' && !data.fee_type) data.fee_type = 'individual';
        if (kind === 'visa' && (item || prefillData)) {
            const hasInd = data.fee_individual != null && data.fee_individual !== '';
            const hasFam = data.fee_family != null && data.fee_family !== '';
            const legacyFee = data.fee != null && data.fee !== '' ? data.fee : null;
            if (!hasInd && !hasFam && legacyFee != null) {
                if (data.fee_type === 'family') data.fee_family = legacyFee;
                else data.fee_individual = legacyFee;
            } else if (legacyFee != null) {
                if (!hasInd && data.fee_type !== 'family') data.fee_individual = legacyFee;
                if (!hasFam && data.fee_type === 'family') data.fee_family = legacyFee;
            }
        }
        if (kind === 'software' && !data.category) data.category = 'website';

        const fields = ITEM_FIELDS[kind] || [];
        const currentStatus = item ? item.status : 'published';
        const currentSort = item ? item.sort_order : 0;
        let fieldsHtml = '';
        let openSection = false;
        for (const field of fields) {
            if (field.section) {
                if (openSection) fieldsHtml += '</div>';
                fieldsHtml += `<div class="item-form-section"><h3 class="item-form-section-title">${esc(field.section)}</h3>`;
                openSection = true;
            } else {
                if (!openSection) {
                    fieldsHtml += '<div class="item-form-section">';
                    openSection = true;
                }
                fieldsHtml += renderItemField(field, data, presets);
            }
        }
        if (openSection) fieldsHtml += '</div>';

        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon(meta.icon, 14)} ${esc(meta.title)}</p>
                    <h2 id="itemModalTitle">${item ? `Edit ${esc(meta.singular)} #${esc(item.id)}` : `Add New ${esc(meta.singular)}`}</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <form id="itemForm" class="modal-form" novalidate autocomplete="off">
                <div class="modal-body-scroll">
                    <div class="form-section-error" id="itemFormError" role="alert" hidden></div>
                    ${kind === 'visa' ? `<div class="help-box" style="margin-bottom:14px">${icon('info', 15)} Standard registration fees: Individual <strong>${esc(String(presets.individual))} AFN</strong> · Family <strong>${esc(String(presets.family))} AFN</strong>. Both fees are shown on the public visa page. The default cart fee type decides which fee is added to the cart; add special options below.</div>` : ''}
                    ${kind === 'scholarship' ? `<div class="help-box" style="margin-bottom:14px">${icon('info', 15)} Default registration fee per country: <strong>${esc(String(presets.scholarship))} AFN</strong> (editable per scholarship).</div>` : ''}
                    ${kind === 'job' ? `<div class="help-box" style="margin-bottom:14px">${icon('info', 15)} Default registration fee: <strong>${esc(String(presets.job))} AFN</strong>. Set fee to 0 to disable the paid registration icon for this job.</div>` : ''}
                    ${fieldsHtml}
                    ${kind === 'visa' ? `<div class="item-form-section">
                        <h3 class="item-form-section-title">Special options</h3>
                        <div id="specialOptionsList"></div>
                        <button type="button" class="btn btn-outline btn-sm" id="addSpecialOptionBtn">${icon('plus', 15)} Add special option</button>
                        <p class="field-hint">Add as many special options as needed (for example women's special category, price or notes). Each option is displayed on the public visa card and permanent page.</p>
                    </div>` : `<div class="item-form-section">
                        <h3 class="item-form-section-title">Custom fields</h3>
                        <div id="customFieldsList"></div>
                        <button type="button" class="btn btn-outline btn-sm" id="addCustomFieldBtn">${icon('plus', 15)} Add custom field</button>
                        <p class="field-hint">Add extra fields, remove or reorder them. Leave values empty or N/A to hide them on the public page.</p>
                    </div>`}
                    <div class="item-form-section">
                        <h3 class="item-form-section-title">Publishing</h3>
                        <div class="form-grid-2">
                            <div class="field">
                                <label class="field-label" for="itemStatus">Status</label>
                                <select class="input select" id="itemStatus" name="status">
                                    <option value="draft"${currentStatus === 'draft' ? ' selected' : ''}>Draft</option>
                                    <option value="published"${currentStatus === 'published' ? ' selected' : ''}>Published</option>
                                    <option value="archived"${currentStatus === 'archived' ? ' selected' : ''}>Archived</option>
                                </select>
                            </div>
                            <div class="field">
                                <label class="field-label" for="itemSortOrder">Sort order</label>
                                <input class="input" id="itemSortOrder" name="sort_order" type="number" step="1" value="${esc(currentSort)}">
                            </div>
                        </div>
                        <p class="field-hint">New items are published online immediately by default, with a permanent public link.</p>
                        ${item ? `<div class="item-modal-link-wrap">${itemLinkBoxHtml(kind, item.id, { note: currentStatus === 'published' ? '' : 'This item is not published yet. Set Status to Published and save to make the link live.' })}</div>` : ''}
                    </div>
                </div>
                <div class="modal-foot">
                    <button type="button" class="btn btn-outline" data-modal-close>Cancel</button>
                    <button type="button" class="btn btn-outline" id="itemPreviewBtn">${icon('eye', 16)} Preview</button>
                    <button type="submit" class="btn btn-primary" id="itemSaveBtn">${icon('save', 16)} ${item ? 'Save changes' : 'Create'}</button>
                </div>
            </form>`, {
            className: 'modal modal-xl',
            labelledBy: 'itemModalTitle',
        });
        if (!modal) return;
        const form = modal.querySelector('#itemForm');
        const errorBox = modal.querySelector('#itemFormError');
        modal.querySelectorAll('[data-image-file]').forEach((input) => {
            input.addEventListener('change', async () => {
                const file = input.files && input.files[0];
                if (!file) return;
                const key = input.getAttribute('data-image-file');
                const problem = validateImageFile(file);
                if (problem) { toast(problem, 'error'); input.value = ''; return; }
                input.disabled = true;
                try {
                    const formData = new FormData();
                    formData.append('image', file, file.name || 'image.png');
                    const res = await api('/api/admin/site-images', { method: 'POST', formData });
                    const url = res && res.url;
                    if (!url) throw new ApiError(500, 'The server did not return the uploaded image.');
                    const textInput = modal.querySelector(`[data-plain-field="${key}"]`);
                    const preview = modal.querySelector(`[data-image-preview="${key}"]`);
                    if (textInput) textInput.value = url;
                    if (preview) { preview.src = url; preview.hidden = false; }
                    toast('Image uploaded. Remember to save.', 'success');
                } catch (err) {
                    if (err.status !== 401) toast(err.message || 'The image could not be uploaded.', 'error');
                } finally {
                    input.disabled = false;
                    input.value = '';
                }
            });
        });
        modal.querySelectorAll('[data-plain-field]').forEach((input) => {
            if (input.getAttribute('data-plain-field') && input.closest('.image-field-row')) {
                input.addEventListener('input', () => {
                    const preview = modal.querySelector(`[data-image-preview="${input.getAttribute('data-plain-field')}"]`);
                    if (!preview) return;
                    const url = input.value.trim();
                    if (url) { preview.src = safeImageUrl(url); preview.hidden = false; }
                    else preview.hidden = true;
                });
            }
        });

        // Special options for humanitarian visa (multiple options)
        let specialOptions = [];
        const specialList = modal.querySelector('#specialOptionsList');
        if (specialList) {
            const source = Array.isArray(data.special_options) && data.special_options.length
                ? data.special_options
                : (Array.isArray(data.custom_fields) ? data.custom_fields : []);
            specialOptions = source.filter((x) => x && typeof x === 'object').map((x) => ({
                label: String(x.label || x.title || ''),
                value: x.value == null ? '' : String(x.value),
                options: x.options == null ? '' : String(x.options),
                icon: String(x.icon || 'sparkles') || 'sparkles',
            }));
            const soRowHtml = (so, idx) => `<div class="cf-row cf-row-special" data-so-idx="${idx}">
                <input class="input cf-label" data-so-prop="label" type="text" maxlength="160" placeholder="Option title" value="${esc(so.label)}">
                <input class="input cf-value" data-so-prop="value" type="text" maxlength="500" placeholder="Price / details" value="${esc(so.value)}">
                <input class="input cf-special-options" data-so-prop="options" type="text" maxlength="500" placeholder="Choices (comma separated)" value="${esc(so.options)}">
                <div class="cf-row-actions">
                    <button type="button" class="icon-btn" data-so-action="up" title="Move up" aria-label="Move option up"${idx === 0 ? ' disabled' : ''}>${icon('chevron-left', 14)}</button>
                    <button type="button" class="icon-btn" data-so-action="down" title="Move down" aria-label="Move option down"${idx === specialOptions.length - 1 ? ' disabled' : ''}>${icon('chevron-right', 14)}</button>
                    <button type="button" class="icon-btn icon-btn-danger" data-so-action="remove" title="Remove option" aria-label="Remove option">${icon('trash', 14)}</button>
                </div>
            </div>`;
            const renderSpecial = () => {
                specialList.innerHTML = specialOptions.length ? specialOptions.map(soRowHtml).join('') : '<p class="field-hint">No special options yet.</p>';
                hydrateIcons(specialList);
            };
            renderSpecial();
            const addSpecialBtn = modal.querySelector('#addSpecialOptionBtn');
            if (addSpecialBtn) addSpecialBtn.addEventListener('click', () => {
                specialOptions.push({ label: '', value: '', options: '', icon: 'sparkles' });
                renderSpecial();
            });
            specialList.addEventListener('input', (event) => {
                const row = event.target.closest('[data-so-idx]'); if (!row) return;
                const idx = Number(row.getAttribute('data-so-idx')); const prop = event.target.getAttribute('data-so-prop');
                if (!prop || !specialOptions[idx]) return;
                specialOptions[idx][prop] = event.target.value;
            });
            specialList.addEventListener('click', (event) => {
                const btn = event.target.closest('[data-so-action]'); if (!btn) return;
                const row = btn.closest('[data-so-idx]'); if (!row) return;
                const idx = Number(row.getAttribute('data-so-idx')); const act = btn.getAttribute('data-so-action');
                if (act === 'remove') specialOptions.splice(idx, 1);
                else if (act === 'up' && idx > 0) { const t = specialOptions[idx - 1]; specialOptions[idx - 1] = specialOptions[idx]; specialOptions[idx] = t; }
                else if (act === 'down' && idx < specialOptions.length - 1) { const t = specialOptions[idx + 1]; specialOptions[idx + 1] = specialOptions[idx]; specialOptions[idx] = t; }
                renderSpecial();
            });
        }

        // Custom fields (other item types: add / remove / reorder / dynamic types)
        let customFields = Array.isArray(data.custom_fields)
            ? data.custom_fields.filter((x) => x && typeof x === 'object').map((x, i) => ({
                label: String(x.label || ''), type: String(x.type || 'text'), value: x.value == null ? '' : String(x.value),
                icon: String(x.icon || 'info'), options: String(x.options || ''), order: i,
            }))
            : [];
        const customList = modal.querySelector('#customFieldsList');
        if (customList) {
            const cfRowHtml = (cf, idx) => `<div class="cf-row" data-cf-idx="${idx}">
                <input class="input cf-label" data-cf-prop="label" type="text" maxlength="120" placeholder="Field label" value="${esc(cf.label)}">
                <select class="input select cf-type" data-cf-prop="type">${['text','textarea','date','url','select','checkbox'].map((t) => `<option value="${t}"${cf.type === t ? ' selected' : ''}>${t}</option>`).join('')}</select>
                <input class="input cf-icon" data-cf-prop="icon" type="text" maxlength="30" placeholder="Icon" value="${esc(cf.icon || 'info')}">
                ${cf.type === 'textarea'
                    ? `<textarea class="input textarea cf-value" data-cf-prop="value" rows="2" maxlength="20000" placeholder="Value (or N/A)">${esc(cf.value)}</textarea>`
                    : `<input class="input cf-value" data-cf-prop="value" type="text" maxlength="500" placeholder="Value (or N/A)" value="${esc(cf.value)}">`}
                <input class="input cf-options" data-cf-prop="options" type="text" maxlength="300" placeholder="Options (comma separated, for select)" value="${esc(cf.options || '')}">
                <div class="cf-row-actions">
                    <button type="button" class="icon-btn" data-cf-action="up" title="Move up" aria-label="Move field up"${idx === 0 ? ' disabled' : ''}>${icon('chevron-left', 14)}</button>
                    <button type="button" class="icon-btn" data-cf-action="down" title="Move down" aria-label="Move field down"${idx === customFields.length - 1 ? ' disabled' : ''}>${icon('chevron-right', 14)}</button>
                    <button type="button" class="icon-btn icon-btn-danger" data-cf-action="remove" title="Remove field" aria-label="Remove field">${icon('trash', 14)}</button>
                </div>
            </div>`;
            const renderCustom = () => {
                customList.innerHTML = customFields.length ? customFields.map(cfRowHtml).join('') : '<p class="field-hint">No custom fields yet.</p>';
                hydrateIcons(customList);
            };
            renderCustom();
            const addBtn = modal.querySelector('#addCustomFieldBtn');
            if (addBtn) addBtn.addEventListener('click', () => {
                customFields.push({ label: '', type: 'text', value: '', icon: 'info', options: '', order: customFields.length });
                renderCustom();
            });
            customList.addEventListener('input', (event) => {
                const row = event.target.closest('[data-cf-idx]'); if (!row) return;
                const idx = Number(row.getAttribute('data-cf-idx')); const prop = event.target.getAttribute('data-cf-prop');
                if (!prop || !customFields[idx]) return;
                customFields[idx][prop] = event.target.value;
            });
            customList.addEventListener('change', (event) => {
                const row = event.target.closest('[data-cf-idx]'); if (!row) return;
                const idx = Number(row.getAttribute('data-cf-idx')); const prop = event.target.getAttribute('data-cf-prop');
                if (!prop || !customFields[idx]) return;
                customFields[idx][prop] = event.target.value;
                if (prop === 'type') renderCustom();
            });
            customList.addEventListener('click', (event) => {
                const btn = event.target.closest('[data-cf-action]'); if (!btn) return;
                const row = btn.closest('[data-cf-idx]'); if (!row) return;
                const idx = Number(row.getAttribute('data-cf-idx')); const act = btn.getAttribute('data-cf-action');
                if (act === 'remove') customFields.splice(idx, 1);
                else if (act === 'up' && idx > 0) { const t = customFields[idx - 1]; customFields[idx - 1] = customFields[idx]; customFields[idx] = t; }
                else if (act === 'down' && idx < customFields.length - 1) { const t = customFields[idx + 1]; customFields[idx + 1] = customFields[idx]; customFields[idx] = t; }
                renderCustom();
            });
        }

        const collectItemForm = () => {
            const out = {};
            let badNumber = null;
            for (const field of fields) {
                if (field.section) continue;
                const key = field.key;
                if (field.type === 'i18n-text' || field.type === 'i18n-textarea') {
                    const obj = {};
                    I18N_LANGS.forEach(([lang]) => {
                        const input = modal.querySelector(`[data-i18n-field="${key}"][data-lang="${lang}"]`);
                        obj[lang] = input ? input.value.trim() : '';
                    });
                    out[key] = obj;
                } else if (field.type === 'number') {
                    const input = modal.querySelector(`[data-plain-field="${key}"]`);
                    const raw = input ? input.value.trim() : '';
                    if (raw === '') out[key] = null;
                    else {
                        const num = Number(raw);
                        if (!Number.isFinite(num)) { badNumber = field.label; break; }
                        out[key] = num;
                    }
                } else if (field.type === 'checkbox') {
                    const input = modal.querySelector(`[data-plain-field="${key}"]`);
                    out[key] = Boolean(input && input.checked);
                } else {
                    const input = modal.querySelector(`[data-plain-field="${key}"]`);
                    out[key] = input ? input.value.trim() : '';
                }
            }
            if (!badNumber) {
                if (kind === 'visa') {
                    const specials = specialOptions
                        .map((so, i) => ({ label: String(so.label || '').trim(), value: String(so.value == null ? '' : so.value).trim(), options: String(so.options == null ? '' : so.options).trim(), icon: String(so.icon || 'sparkles').trim() || 'sparkles', order: i }))
                        .filter((so) => so.label || so.value || so.options);
                    out.special_options = specials;
                    out.custom_fields = specials.map((so, i) => ({ label: so.label, type: 'text', value: so.value, icon: so.icon, options: so.options, order: i }));
                    const hasInd = out.fee_individual != null && out.fee_individual !== '';
                    const hasFam = out.fee_family != null && out.fee_family !== '';
                    let pref = out.fee_type === 'family' ? 'family' : 'individual';
                    if (pref === 'family' && !hasFam && hasInd) pref = 'individual';
                    if (pref === 'individual' && !hasInd && hasFam) pref = 'family';
                    out.fee_type = pref;
                    const chosen = pref === 'family' ? out.fee_family : out.fee_individual;
                    if (chosen != null && chosen !== '' && Number.isFinite(Number(chosen))) out.fee = Number(chosen);
                    else if (data.fee != null && Number.isFinite(Number(data.fee))) out.fee = Number(data.fee);
                    else out.fee = null;
                } else {
                    const cfs = customFields
                        .map((cf, i) => ({ label: String(cf.label || '').trim(), type: String(cf.type || 'text'), value: String(cf.value == null ? '' : cf.value).trim(), icon: String(cf.icon || 'info').trim(), options: String(cf.options || '').trim(), order: i }))
                        .filter((cf) => cf.label || cf.value || cf.options);
                    if (cfs.length || (data.custom_fields && data.custom_fields.length)) out.custom_fields = cfs;
                }
            }
            return { out, badNumber };
        };

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            errorBox.hidden = true;
            const { out, badNumber } = collectItemForm();
            if (badNumber) { errorBox.textContent = `${badNumber} must be a valid number.`; errorBox.hidden = false; return; }
            const status = modal.querySelector('#itemStatus').value;
            const sortOrder = Number(modal.querySelector('#itemSortOrder').value) || 0;
            const payload = { kind, status, sort_order: sortOrder, data: out };
            const saveBtn = modal.querySelector('#itemSaveBtn');
            saveBtn.disabled = true;
            try {
                const res = item
                    ? await api(`/api/admin/items/${item.id}`, { method: 'PUT', json: payload })
                    : await api('/api/admin/items', { method: 'POST', json: payload });
                const savedItem = res && res.item ? res.item : null;
                closeModal();
                renderRoute();
                if (!item) {
                    if (savedItem && savedItem.status === 'published') {
                        toast('Item created and published online.', 'success');
                        openItemPublishedModal(savedItem);
                    } else {
                        toast(savedItem && savedItem.status === 'draft' ? 'Item saved as draft.' : 'Item created.', 'success');
                    }
                } else {
                    toast('Item updated.', 'success');
                    if (savedItem && savedItem.status === 'published' && item.status !== 'published') openItemPublishedModal(savedItem);
                }
            } catch (error) {
                if (error.status === 401) return;
                const detail = error.details && typeof error.details === 'object' ? Object.values(error.details).filter(Boolean)[0] : '';
                errorBox.textContent = detail ? `${error.message} ${detail}` : (error.message || 'The item could not be saved.');
                errorBox.hidden = false;
                toast(error.message || 'The item could not be saved.', 'error');
            } finally {
                if (saveBtn.isConnected) saveBtn.disabled = false;
            }
        });
        const previewBtn = modal.querySelector('#itemPreviewBtn');
        if (previewBtn) previewBtn.addEventListener('click', () => {
            const { out, badNumber } = collectItemForm();
            if (badNumber) { toast(`${badNumber} must be a valid number.`, 'error'); return; }
            openItemPreviewModal(kind, out, item);
        });
        hydrateIcons(modal);
    }

    function formatBytes(bytes) {
        const n = Number(bytes) || 0;
        if (n < 1024) return `${n} B`;
        if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
        return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    }

    async function openPdfImportModal(kind) {
        const meta = ITEM_KIND_META[kind];
        if (!meta) return;
        if (!window.VGAFPDFImport || typeof window.VGAFPDFImport.extract !== 'function') {
            toast('The PDF reader is not available. Refresh the page and try again.', 'error');
            return;
        }
        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon('upload', 14)} PDF Import</p>
                    <h2 id="pdfImportTitle">Import PDF — ${esc(meta.singular)}</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <div class="modal-body-scroll" style="padding:16px">
                <div class="help-box" style="margin-bottom:14px">
                    ${icon('info', 15)} Choose one or more PDF files. Text is extracted in your browser, including tables and lists. Scanned pages are processed with OCR when available. With <strong>AI extraction</strong> enabled, the extracted text is sent securely to DeepSeek to detect the category (visa, scholarship, job or software), fill every CMS field automatically and translate everything into English and Dari. Nothing is saved until you review the editable fields and click Create or Save changes.
                </div>
                <label class="pdf-dropzone" for="pdfFilesInput">
                    <span class="pdf-dropzone-icon">${icon('upload', 26)}</span>
                    <strong>Select PDF files</strong>
                    <span>Multi-PDF upload supported · text and scanned pages · max 15 MB per file</span>
                    <input id="pdfFilesInput" type="file" accept="application/pdf,.pdf" multiple hidden>
                </label>
                <label style="display:flex;align-items:flex-start;gap:9px;margin:12px 0;padding:10px 12px;border:1px solid #e2e5ea;border-radius:10px;background:#fff;cursor:pointer">
                    <input id="pdfUseAi" type="checkbox" checked style="margin-top:2px;width:17px;height:17px;flex:0 0 auto">
                    <span style="font-size:13px;line-height:1.55">
                        <strong>Use AI (DeepSeek V4.1 Flash 1214) — extract &amp; translate all fields</strong><br>
                        Detects the category automatically and fills every relevant field in English and Dari. Uncheck to use the basic offline parser instead.
                    </span>
                </label>
                <div id="pdfImportStatus" class="field-hint" role="status" aria-live="polite" style="margin:10px 0"></div>
                <div id="pdfFileList" class="pdf-file-list"></div>
            </div>
            <div class="modal-foot">
                <button type="button" class="btn btn-outline" data-modal-close>Cancel</button>
                <button type="button" class="btn btn-primary" id="pdfParseBtn" disabled>${icon('file-text', 16)} Continue to editable preview</button>
            </div>`, { className: 'modal modal-lg', labelledBy: 'pdfImportTitle' });
        if (!modal) return;
        const input = modal.querySelector('#pdfFilesInput');
        const statusBox = modal.querySelector('#pdfImportStatus');
        const listBox = modal.querySelector('#pdfFileList');
        const parseBtn = modal.querySelector('#pdfParseBtn');
        const entries = [];
        let selected = -1;
        let processing = false;

        const renderList = () => {
            if (!entries.length) { listBox.innerHTML = ''; parseBtn.disabled = true; return; }
            listBox.innerHTML = entries.map((entry, idx) => {
                const ok = !entry.error && entry.text && entry.text.trim().length > 0;
                const disabled = !ok;
                const excerpt = ok ? entry.text.replace(/\s+/g, ' ').trim().slice(0, 320) : '';
                return `<label class="pdf-file-card${idx === selected ? ' is-selected' : ''}${disabled ? ' is-error' : ''}">
                    <input type="radio" name="pdfImportChoice" value="${idx}"${idx === selected ? ' checked' : ''}${disabled ? ' disabled' : ''}>
                    <span class="pdf-file-main">
                        <strong>${esc(entry.name)}</strong>
                        <span class="pdf-file-meta">${entry.loading ? 'Extracting…' : entry.error ? esc(entry.error) : `${esc(entry.pageCount)} page(s) · ${esc(entry.text.trim().length.toLocaleString('en-US'))} characters${entry.ocrPages ? ` · OCR: ${esc(entry.ocrPages)} page(s)` : ''} · ${esc(formatBytes(entry.size))}`}</span>
                        ${excerpt ? `<span class="pdf-file-excerpt">${esc(excerpt)}${entry.text.trim().length > 320 ? '…' : ''}</span>` : ''}
                    </span>
                </label>`;
            }).join('');
        };
        listBox.addEventListener('change', (event) => {
            const radio = event.target.closest('input[name="pdfImportChoice"]');
            if (!radio) return;
            selected = Number(radio.value);
            renderList();
            parseBtn.disabled = selected < 0 || processing;
        });

        const handleFiles = async (fileList) => {
            const files = Array.from(fileList || []).filter((f) => /\.pdf$/i.test(f.name || '') || f.type === 'application/pdf');
            if (!files.length) { statusBox.textContent = 'Please choose PDF files.'; return; }
            if (processing) return;
            processing = true;
            parseBtn.disabled = true;
            for (const file of files) {
                const entry = { file, name: file.name || 'document.pdf', size: file.size || 0, loading: true, text: '', pageCount: 0, ocrPages: 0, error: '' };
                entries.push(entry);
                const idx = entries.length - 1;
                if (file.size > 15 * 1024 * 1024) {
                    entry.loading = false;
                    entry.error = 'File is larger than 15 MB.';
                    renderList();
                    continue;
                }
                renderList();
                statusBox.textContent = `Reading ${file.name} (${entries.filter((e) => !e.loading).length + 1} of ${entries.length})…`;
                try {
                    const result = await window.VGAFPDFImport.extract(file, {
                        onProgress: (message) => { statusBox.textContent = `${file.name}: ${message}`; },
                    });
                    entry.text = result.text || '';
                    entry.pageCount = result.pageCount || 0;
                    entry.ocrPages = result.ocrPages || 0;
                    entry.loading = false;
                    if (!entry.text.trim()) entry.error = 'No readable text found in this PDF.';
                } catch (error) {
                    entry.loading = false;
                    entry.error = (error && error.message) || 'Could not read this PDF.';
                }
                if (selected < 0 && !entry.error && entry.text.trim()) selected = idx;
                renderList();
            }
            processing = false;
            const okCount = entries.filter((e) => !e.loading && !e.error && e.text.trim()).length;
            statusBox.textContent = okCount ? `${okCount} PDF file(s) ready. Select a file and continue to the editable preview.` : 'No readable text could be extracted from the selected PDF files.';
            parseBtn.disabled = selected < 0;
        };

        input.addEventListener('change', () => { handleFiles(input.files).catch(() => {}); input.value = ''; });
        const aiToggle = modal.querySelector('#pdfUseAi');
        const parseLabel = 'Continue to editable preview';
        const aiLabel = 'Extract with AI & preview';
        if (aiToggle) {
            const syncLabel = () => { if (!processing) parseBtn.innerHTML = `${icon('file-text', 16)} ${aiToggle.checked ? aiLabel : parseLabel}`; hydrateIcons(parseBtn); };
            syncLabel();
            aiToggle.addEventListener('change', syncLabel);
        }
        parseBtn.addEventListener('click', async () => {
            const entry = entries[selected];
            if (!entry || !entry.text || !entry.text.trim()) return;
            const useAi = Boolean(aiToggle && aiToggle.checked);
            const originalHtml = parseBtn.innerHTML;
            parseBtn.disabled = true;
            statusBox.textContent = useAi
                ? `Sending ${entry.name} to DeepSeek for extraction and English/Dari translation… This can take 20–90 seconds.`
                : 'Parsing extracted text…';
            try {
                const presets = await loadFeesPresets();
                let targetKind = kind;
                let parsed;
                let usedOffline = !useAi;
                if (useAi) {
                    try {
                        if (typeof window.VGAFPDFImport.mapAiToItem !== 'function' || typeof window.VGAFPDFImport.mapCategoryToKind !== 'function') {
                            throw new Error('The AI PDF mapper is not available. Refresh the page and try again.');
                        }
                        const result = await api('/api/admin/ai-pdf-extract', {
                            method: 'POST',
                            json: { text: entry.text, kind, filename: entry.name },
                        });
                        const ai = result && result.data ? result.data : result;
                        if (!ai || typeof ai !== 'object') throw new Error('The AI service returned an invalid result.');
                        const detectedKind = window.VGAFPDFImport.mapCategoryToKind(ai.category) || kind;
                        targetKind = detectedKind;
                        parsed = window.VGAFPDFImport.mapAiToItem(detectedKind, ai);
                        if (detectedKind !== kind) {
                            toast(`Detected category: ${ai.category || detectedKind}. Opening the ${ITEM_KIND_META[detectedKind].singular} form.`, 'info', 6000);
                        }
                    } catch (aiError) {
                        console.warn('DeepSeek PDF extraction failed; using offline parser.', aiError);
                        usedOffline = true;
                        targetKind = kind;
                        parsed = window.VGAFPDFImport.parse(entry.text, kind);
                        toast('AI extraction failed — used the offline PDF parser instead.', 'info', 6500);
                    }
                } else {
                    parsed = window.VGAFPDFImport.parse(entry.text, kind);
                }
                parsed.source_pdf_name = entry.name;
                if (parsed.fee == null) {
                    if (targetKind === 'job') parsed.fee = presets.job;
                    else if (targetKind === 'scholarship') parsed.fee = presets.scholarship;
                    else if (targetKind === 'visa') {
                        parsed.fee_type = parsed.fee_type === 'family' ? 'family' : 'individual';
                        parsed.fee = parsed.fee_type === 'family' ? presets.family : presets.individual;
                    }
                }
                if (targetKind === 'visa' && !parsed.fee_type) parsed.fee_type = 'individual';
                if (!parsed.currency) parsed.currency = 'AFN';
                closeModal();
                openItemModal(targetKind, null, parsed).catch((error) => toast((error && error.message) || 'The item form could not be opened.', 'error'));
            } catch (error) {
                parseBtn.innerHTML = originalHtml;
                if (parseBtn.isConnected) hydrateIcons(parseBtn);
                parseBtn.disabled = false;
                statusBox.textContent = '';
                toast((error && error.message) || (useAi ? 'The AI extraction failed.' : 'The extracted text could not be parsed.'), 'error', 7000);
            }
        });
        hydrateIcons(modal);
    }

    async function openNewsPdfImportModal() {
        if (!window.VGAFPDFImport || typeof window.VGAFPDFImport.extract !== 'function'
            || typeof window.VGAFPDFImport.mapAiToNews !== 'function'
            || typeof window.VGAFPDFImport.parseNews !== 'function') {
            toast('The PDF reader is not available. Refresh the page and try again.', 'error');
            return;
        }
        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon('upload', 14)} PDF Import</p>
                    <h2 id="newsPdfImportTitle">Import PDF — News Article</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <div class="modal-body-scroll" style="padding:16px">
                <div class="help-box" style="margin-bottom:14px">
                    ${icon('info', 15)} Choose one or more PDF files. Text is extracted in your browser, including tables and lists. Scanned pages are processed with OCR when available. With <strong>AI extraction</strong> enabled, the extracted text is sent securely to DeepSeek to fill the article title, summary, full content and source, and translate the article into Dari, Pashto and English. The banner/cover image is optional and can be uploaded manually in the editor afterwards. Nothing is saved until you review the fields and save the article.
                </div>
                <label class="pdf-dropzone" for="newsPdfFilesInput">
                    <span class="pdf-dropzone-icon">${icon('upload', 26)}</span>
                    <strong>Select PDF files</strong>
                    <span>Multi-PDF upload supported · text and scanned pages · max 15 MB per file</span>
                    <input id="newsPdfFilesInput" type="file" accept="application/pdf,.pdf" multiple hidden>
                </label>
                <label style="display:flex;align-items:flex-start;gap:9px;margin:12px 0;padding:10px 12px;border:1px solid #e2e5ea;border-radius:10px;background:#fff;cursor:pointer">
                    <input id="newsPdfUseAi" type="checkbox" checked style="margin-top:2px;width:17px;height:17px;flex:0 0 auto">
                    <span style="font-size:13px;line-height:1.55">
                        <strong>Use AI (DeepSeek V4.1 Flash 1214) — extract &amp; translate all fields</strong><br>
                        Fills the article in Dari, Pashto and English from the PDF. Uncheck to use the basic offline parser instead.
                    </span>
                </label>
                <div id="newsPdfImportStatus" class="field-hint" role="status" aria-live="polite" style="margin:10px 0"></div>
                <div id="newsPdfFileList" class="pdf-file-list"></div>
            </div>
            <div class="modal-foot">
                <button type="button" class="btn btn-outline" data-modal-close>Cancel</button>
                <button type="button" class="btn btn-primary" id="newsPdfParseBtn" disabled>${icon('file-text', 16)} Continue to editable preview</button>
            </div>`, { className: 'modal modal-lg', labelledBy: 'newsPdfImportTitle' });
        if (!modal) return;
        const input = modal.querySelector('#newsPdfFilesInput');
        const statusBox = modal.querySelector('#newsPdfImportStatus');
        const listBox = modal.querySelector('#newsPdfFileList');
        const parseBtn = modal.querySelector('#newsPdfParseBtn');
        const entries = [];
        let selected = -1;
        let processing = false;

        const renderList = () => {
            if (!entries.length) { listBox.innerHTML = ''; parseBtn.disabled = true; return; }
            listBox.innerHTML = entries.map((entry, idx) => {
                const ok = !entry.error && entry.text && entry.text.trim().length > 0;
                const disabled = !ok;
                const excerpt = ok ? entry.text.replace(/\s+/g, ' ').trim().slice(0, 320) : '';
                return `<label class="pdf-file-card${idx === selected ? ' is-selected' : ''}${disabled ? ' is-error' : ''}">
                    <input type="radio" name="newsPdfImportChoice" value="${idx}"${idx === selected ? ' checked' : ''}${disabled ? ' disabled' : ''}>
                    <span class="pdf-file-main">
                        <strong>${esc(entry.name)}</strong>
                        <span class="pdf-file-meta">${entry.loading ? 'Extracting…' : entry.error ? esc(entry.error) : `${esc(entry.pageCount)} page(s) · ${esc(entry.text.trim().length.toLocaleString('en-US'))} characters${entry.ocrPages ? ` · OCR: ${esc(entry.ocrPages)} page(s)` : ''} · ${esc(formatBytes(entry.size))}`}</span>
                        ${excerpt ? `<span class="pdf-file-excerpt">${esc(excerpt)}${entry.text.trim().length > 320 ? '…' : ''}</span>` : ''}
                    </span>
                </label>`;
            }).join('');
        };
        listBox.addEventListener('change', (event) => {
            const radio = event.target.closest('input[name="newsPdfImportChoice"]');
            if (!radio) return;
            selected = Number(radio.value);
            renderList();
            parseBtn.disabled = selected < 0 || processing;
        });

        const handleFiles = async (fileList) => {
            const files = Array.from(fileList || []).filter((f) => /\.pdf$/i.test(f.name || '') || f.type === 'application/pdf');
            if (!files.length) { statusBox.textContent = 'Please choose PDF files.'; return; }
            if (processing) return;
            processing = true;
            parseBtn.disabled = true;
            for (const file of files) {
                const entry = { file, name: file.name || 'document.pdf', size: file.size || 0, loading: true, text: '', pageCount: 0, ocrPages: 0, error: '' };
                entries.push(entry);
                const idx = entries.length - 1;
                if (file.size > 15 * 1024 * 1024) {
                    entry.loading = false;
                    entry.error = 'File is larger than 15 MB.';
                    renderList();
                    continue;
                }
                renderList();
                statusBox.textContent = `Reading ${file.name} (${entries.filter((e) => !e.loading).length + 1} of ${entries.length})…`;
                try {
                    const result = await window.VGAFPDFImport.extract(file, {
                        onProgress: (message) => { statusBox.textContent = `${file.name}: ${message}`; },
                    });
                    entry.text = result.text || '';
                    entry.pageCount = result.pageCount || 0;
                    entry.ocrPages = result.ocrPages || 0;
                    entry.loading = false;
                    if (!entry.text.trim()) entry.error = 'No readable text found in this PDF.';
                } catch (error) {
                    entry.loading = false;
                    entry.error = (error && error.message) || 'Could not read this PDF.';
                }
                if (selected < 0 && !entry.error && entry.text.trim()) selected = idx;
                renderList();
            }
            processing = false;
            const okCount = entries.filter((e) => !e.loading && !e.error && e.text.trim()).length;
            statusBox.textContent = okCount ? `${okCount} PDF file(s) ready. Select a file and continue to the editable preview.` : 'No readable text could be extracted from the selected PDF files.';
            parseBtn.disabled = selected < 0;
        };

        input.addEventListener('change', () => { handleFiles(input.files).catch(() => {}); input.value = ''; });
        const aiToggle = modal.querySelector('#newsPdfUseAi');
        const parseLabel = 'Continue to editable preview';
        const aiLabel = 'Extract with AI & preview';
        if (aiToggle) {
            const syncLabel = () => { if (!processing) parseBtn.innerHTML = `${icon('file-text', 16)} ${aiToggle.checked ? aiLabel : parseLabel}`; hydrateIcons(parseBtn); };
            syncLabel();
            aiToggle.addEventListener('change', syncLabel);
        }
        parseBtn.addEventListener('click', async () => {
            const entry = entries[selected];
            if (!entry || !entry.text || !entry.text.trim()) return;
            const useAi = Boolean(aiToggle && aiToggle.checked);
            const originalHtml = parseBtn.innerHTML;
            parseBtn.disabled = true;
            statusBox.textContent = useAi
                ? `Sending ${entry.name} to DeepSeek for extraction and Dari/Pashto/English translation… This can take 20–90 seconds.`
                : 'Parsing extracted text…';
            try {
                let draft;
                let usedOffline = !useAi;
                if (useAi) {
                    try {
                        const result = await api('/api/admin/ai-pdf-extract', {
                            method: 'POST',
                            json: { text: entry.text, kind: 'news', filename: entry.name },
                        });
                        const ai = result && result.data ? result.data : result;
                        if (!ai || typeof ai !== 'object') throw new Error('The AI service returned an invalid result.');
                        draft = window.VGAFPDFImport.mapAiToNews(ai);
                        const hasAny = draft && draft.translations && Object.values(draft.translations).some((t) => t && (t.title || t.shortDescription || t.fullContent));
                        if (!hasAny) throw new Error('The AI did not return article fields for this PDF. Try again or use the offline parser.');
                        if (ai.category && ai.category !== 'news') {
                            toast(`Detected category: ${ai.category}. The fields were opened in a news article draft.`, 'info', 6000);
                        }
                    } catch (aiError) {
                        console.warn('DeepSeek PDF extraction failed; using offline parser.', aiError);
                        usedOffline = true;
                        draft = window.VGAFPDFImport.parseNews(entry.text);
                        toast('AI extraction failed — used the offline PDF parser instead.', 'info', 6500);
                    }
                } else {
                    draft = window.VGAFPDFImport.parseNews(entry.text);
                }
                state.pendingNewsDraft = draft;
                closeModal();
                if (location.hash === '#/news/new') renderRoute();
                else location.hash = '#/news/new';
                toast(usedOffline ? 'PDF text imported. Review and complete the article fields before publishing.' : 'PDF imported with AI. Review the article fields and add a banner image if you want.', 'success', 6000);
            } catch (error) {
                parseBtn.innerHTML = originalHtml;
                if (parseBtn.isConnected) hydrateIcons(parseBtn);
                parseBtn.disabled = false;
                statusBox.textContent = '';
                toast((error && error.message) || (useAi ? 'The AI extraction failed.' : 'The extracted text could not be parsed.'), 'error', 7000);
            }
        });
        hydrateIcons(modal);
    }

    function openItemPreviewModal(kind, data, item) {
        const meta = ITEM_KIND_META[kind];
        const skipKeys = new Set(['custom_fields']);
        const rows = [];
        for (const field of (ITEM_FIELDS[kind] || [])) {
            if (field.section || skipKeys.has(field.key)) continue;
            const v = data[field.key];
            let text = '';
            if (v && typeof v === 'object') text = I18N_LANGS.map(([l]) => v[l]).filter(Boolean).join(' / ');
            else if (v === true) text = 'Yes';
            else if (v != null) text = String(v);
            if (!text || /^(n\/a|na|none)$/i.test(text.trim())) continue;
            const short = text.length > 140 ? text.slice(0, 140) + '…' : text;
            const labelText = window.AdminI18n && typeof window.AdminI18n.t === 'function' ? window.AdminI18n.t(field.label) : field.label;
            rows.push(`<div class="preview-line"><strong>${esc(labelText)}:</strong> ${esc(short)}</div>`);
        }
        const extraFields = Array.isArray(data.special_options) && data.special_options.length
            ? data.special_options
            : (Array.isArray(data.custom_fields) ? data.custom_fields : []);
        if (Array.isArray(extraFields)) {
            extraFields.forEach((cf) => {
                if (cf && (cf.label || cf.value || cf.options) && !/^(n\/a|na)$/i.test(String(cf.value || '').trim())) {
                    const extra = cf.options ? ` (${String(cf.options).slice(0, 120)})` : '';
                    const head = cf.label ? `<strong>${esc(cf.label)}:</strong> ` : '';
                    rows.push(`<div class="preview-line">${head}${esc(String(cf.value || '').slice(0, 140))}${esc(extra)}</div>`);
                }
            });
        }
        const modal = openModal(`
            <div class="modal-head">
                <div><p class="modal-eyebrow">${icon(meta.icon, 14)} Preview</p><h2 id="itemPreviewTitle">${esc(itemDisplayTitle({ kind, data }))}</h2></div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <div class="modal-body-scroll" style="padding:16px">
                ${item && item.id ? `<div style="margin-bottom:12px">${itemLinkBoxHtml(kind, item.id, { compact: true, note: item.status === 'published' ? 'This link is live on the public website.' : 'This item is not published yet. Publish it to make this link live.' })}</div>` : ''}
                <div class="help-box" style="margin-bottom:12px">This is how the announcement information is organized. Empty or N/A fields are hidden on the public page.</div>
                ${rows.length ? rows.join('') : '<p>No information entered yet.</p>'}
            </div>
            <div class="modal-foot"><button type="button" class="btn btn-outline" data-modal-close>Close preview</button></div>`, {
            className: 'modal modal-lg', labelledBy: 'itemPreviewTitle',
        });
        if (modal) hydrateIcons(modal);
    }

    function openItemPublishedModal(item) {
        if (!item || !item.id) return;
        const meta = ITEM_KIND_META[item.kind] || {};
        const path = itemPublicPath(item.kind, item.id);
        const singular = meta.singular || 'Item';
        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon('check-circle', 14)} Live on the website</p>
                    <h2 id="itemPublishedTitle">${esc(singular)} published online</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <div class="modal-body-scroll" style="padding:16px">
                <div class="item-live-hero">
                    <span class="item-live-icon">${icon('check-circle', 32)}</span>
                    <h3>${esc(itemDisplayTitle(item))}</h3>
                    <p>This ${esc(singular.toLowerCase())} is now live on the public website. Its permanent link is ready to copy and share.</p>
                </div>
                ${itemLinkBoxHtml(item.kind, item.id, { title: 'Permanent online link', note: 'This link stays the same and can be shared anywhere.' })}
            </div>
            <div class="modal-foot">
                <button type="button" class="btn btn-outline" data-modal-close>Done</button>
                <a class="btn btn-primary" href="${esc(path)}" target="_blank" rel="noopener">${icon('external', 16)} Open public page</a>
            </div>`, {
            className: 'modal modal-md', labelledBy: 'itemPublishedTitle',
        });
        if (modal) hydrateIcons(modal);
    }

    function findLoadedItem(id) {
        const view = state.itemsView;
        if (!view) return null;
        return view.items.find((item) => Number(item.id) === Number(id)) || null;
    }


    /* ------------------------------ Customers ---------------------------- */

    const CUSTOMER_TYPE_LABELS = {
        visa: 'Humanitarian Visa',
        scholarship: 'Scholarship',
        job: 'Job Opportunity',
        software: 'Software Services',
        other: 'Other',
    };
    const CUSTOMER_TYPE_ICONS = {
        visa: 'plane', scholarship: 'graduation-cap', job: 'briefcase', software: 'code', other: 'file-text',
    };

    function customerTypeBadge(type) {
        const label = CUSTOMER_TYPE_LABELS[type] || type || '—';
        const iconName = CUSTOMER_TYPE_ICONS[type] || 'file-text';
        return `<span class="status-badge status-pending">${icon(iconName, 13)} ${esc(label)}</span>`;
    }

    async function renderCustomersView(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading customers…');
        try {
            const data = await api('/api/admin/customers');
            if (token !== state.viewToken) return;
            state.customersView = {
                items: Array.isArray(data.items) ? data.items : [],
                stats: data.stats || {},
                search: '',
                type: '',
                program: '',
                filtered: [],
            };
            paintCustomersView();
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Customers could not be loaded', error.message);
        }
    }

    function paintCustomersView() {
        const view = state.customersView;
        if (!view) return;
        const content = $('#pageContent');
        const s = view.stats || {};
        const typeKeys = Object.keys(CUSTOMER_TYPE_LABELS);
        const programKeyOf = (customer) => {
            if (customer && customer.program_id != null) return `p:${customer.program_id}`;
            return `o:${((customer && customer.program_other) || '').trim()}`;
        };
        const programDisplayOf = (customer) => (customer.program_title || '').trim() || (customer.program_other || '').trim() || 'Other / not specified';
        const programOptionMap = new Map();
        view.items.forEach((customer) => {
            const key = programKeyOf(customer);
            if (programOptionMap.has(key)) return;
            const title = programDisplayOf(customer);
            programOptionMap.set(key, { key, title });
        });
        const programOptions = Array.from(programOptionMap.values()).sort((a, b) => a.title.localeCompare(b.title));
        content.innerHTML = `
            ${pageHead({
                eyebrow: 'Requests & Payments',
                title: 'Customers',
                subtitle: 'Review customer registrations submitted from the More page (name, last name, email address, request type and program).',
                actions: `
                    <button type="button" class="btn btn-outline btn-sm" data-action="export-customers">${icon('download', 15)} Export CSV</button>
                    <button type="button" class="btn btn-outline btn-sm" data-action="refresh-customers">${icon('refresh', 15)} Refresh</button>`,
            })}
            <section class="stat-grid" aria-label="Customers overview">
                ${statCardHtml({ label: 'Total customers', value: s.total || 0, iconName: 'users', primary: true })}
                ${statCardHtml({ label: 'Registered today', value: s.today || 0, iconName: 'calendar' })}
                ${statCardHtml({ label: 'Last 7 days', value: s.week || 0, iconName: 'clock' })}
            </section>
            <section class="panel panel-table">
                <div class="toolbar" role="search">
                    <div class="search-box">
                        <span class="search-box-icon">${icon('search', 17)}</span>
                        <input id="customersSearch" class="input search-input" type="search" placeholder="Search name, last name, email, request type or program…" maxlength="120" aria-label="Search customers" autocomplete="off">
                    </div>
                    <div class="toolbar-selects">
                        <label class="select-wrap"><span class="sr-only">Filter by request type</span>
                            <select id="customersTypeFilter" class="input select">
                                <option value="">All request types</option>
                                ${typeKeys.map((k) => `<option value="${k}">${CUSTOMER_TYPE_LABELS[k]}</option>`).join('')}
                            </select>
                        </label>
                        <label class="select-wrap"><span class="sr-only">Filter by program</span>
                            <select id="customersProgramFilter" class="input select">
                                <option value="">All programs</option>
                                ${programOptions.map((p) => `<option value="${esc(p.key)}">${esc(p.title)}</option>`).join('')}
                            </select>
                        </label>
                    </div>
                </div>
                <div id="customersTableWrap" class="table-wrap"></div>
            </section>`;
        hydrateIcons(content);
        const searchInput = $('#customersSearch');
        const typeFilter = $('#customersTypeFilter');
        const programFilter = $('#customersProgramFilter');
        const wrap = $('#customersTableWrap');
        const draw = () => {
            const search = (view.search || '').toLowerCase();
            const list = view.items.filter((customer) => {
                if (view.type && customer.request_type !== view.type) return false;
                if (view.program && programKeyOf(customer) !== view.program) return false;
                if (search) {
                    const hay = `${customer.first_name} ${customer.last_name} ${customer.email} ${customer.request_type} ${CUSTOMER_TYPE_LABELS[customer.request_type] || ''} ${customer.program_title || ''} ${customer.program_other || ''} ${customer.program_kind || ''}`.toLowerCase();
                    if (!hay.includes(search)) return false;
                }
                return true;
            });
            view.filtered = list;
            if (!list.length) {
                wrap.innerHTML = `<div class="empty-state"><span class="empty-state-icon">${icon('users', 24)}</span><h3 class="empty-state-title">${view.items.length ? 'No customers match these filters' : 'No customers yet'}</h3><p class="empty-state-text">${view.items.length ? 'Try a different keyword, request type or program.' : 'Customers registered from the More page will appear here automatically.'}</p></div>`;
                hydrateIcons(wrap);
                return;
            }
            wrap.innerHTML = `<table class="data-table">
                <thead><tr>
                    <th scope="col">#</th><th scope="col">Customer</th><th scope="col">Email address</th><th scope="col">Request type</th><th scope="col">Program / Category</th><th scope="col">Registered</th><th scope="col" class="th-actions">Actions</th>
                </tr></thead>
                <tbody>${list.map((customer) => `
                    <tr data-customer-row="${esc(customer.id)}">
                        <td><strong>#${esc(customer.id)}</strong></td>
                        <td>${esc(customer.first_name)} ${esc(customer.last_name)}</td>
                        <td><a href="mailto:${esc(customer.email)}">${esc(customer.email)}</a></td>
                        <td>${customerTypeBadge(customer.request_type)}</td>
                        <td class="cell-program">${esc(programDisplayOf(customer))}</td>
                        <td class="cell-date">${esc(formatDate(customer.created_at))}</td>
                        <td class="cell-actions"><div class="row-actions">
                            <a class="icon-btn" href="mailto:${esc(customer.email)}" title="Send email" aria-label="Send email to ${esc(customer.email)}">${icon('mail', 16)}</a>
                            <button type="button" class="icon-btn icon-btn-danger" data-customer-action="delete" data-id="${esc(customer.id)}" title="Delete customer" aria-label="Delete customer #${esc(customer.id)}">${icon('trash', 15)}</button>
                        </div></td>
                    </tr>`).join('')}
                </tbody></table>`;
            hydrateIcons(wrap);
        };
        draw();
        searchInput.addEventListener('input', () => { view.search = searchInput.value.trim(); draw(); });
        typeFilter.addEventListener('change', () => { view.type = typeFilter.value; draw(); });
        programFilter.addEventListener('change', () => { view.program = programFilter.value; draw(); });
    }

    function findLoadedCustomer(id) {
        const view = state.customersView;
        if (!view) return null;
        return view.items.find((c) => Number(c.id) === Number(id)) || null;
    }

    function exportCustomersCsv() {
        const view = state.customersView;
        const list = view ? ((view.search || view.type || view.program) ? (view.filtered || []) : (view.items || [])) : [];
        if (!list.length) {
            toast('There are no customers to export.', 'info');
            return;
        }
        const csvCell = (value) => `"${String(value == null ? '' : value).replace(/"/g, '""')}"`;
        const rows = [['ID', 'First name', 'Last name', 'Email address', 'Request type', 'Program / Category', 'Other program / request', 'Registered at']].concat(
            list.map((c) => [c.id, c.first_name, c.last_name, c.email, CUSTOMER_TYPE_LABELS[c.request_type] || c.request_type, c.program_title || '', c.program_other || '', c.created_at || ''])
        );
        const csv = '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `visa-guide-customers-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast('Customers exported as CSV.', 'success');
    }

    /* -------------------------- Contact Messages ------------------------- */

    const MESSAGE_STATUS_LABELS = { new: 'New', read: 'Read', replied: 'Replied', archived: 'Archived' };

    function messageStatusBadge(status) {
        const label = MESSAGE_STATUS_LABELS[status] || status;
        const cls = status === 'new' ? 'status-new' : status === 'replied' ? 'status-approved' : status === 'archived' ? 'status-archived' : 'status-pending';
        return `<span class="status-badge ${cls}">${icon(status === 'new' ? 'mail' : status === 'replied' ? 'check-circle' : status === 'archived' ? 'folder' : 'eye', 13)} ${esc(label)}</span>`;
    }

    async function renderMessagesView(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading contact messages…');
        try {
            const data = await api('/api/admin/contact-messages');
            if (token !== state.viewToken) return;
            state.messagesView = {
                items: Array.isArray(data.items) ? data.items : [],
                stats: data.stats || {},
                search: '',
                status: '',
                filtered: [],
            };
            paintMessagesView();
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Contact messages could not be loaded', error.message);
        }
    }

    function paintMessagesView() {
        const view = state.messagesView;
        if (!view) return;
        const content = $('#pageContent');
        const s = view.stats || {};
        content.innerHTML = `
            ${pageHead({
                eyebrow: 'Requests & Payments',
                title: 'Contact Messages',
                subtitle: 'Review messages submitted from the public contact form, update their status and keep internal notes.',
                actions: `<button type="button" class="btn btn-outline btn-sm" data-action="refresh-messages">${icon('refresh', 15)} Refresh</button>`,
            })}
            <section class="stat-grid" aria-label="Contact messages overview">
                ${statCardHtml({ label: 'Total messages', value: s.total || 0, iconName: 'mail', primary: true })}
                ${statCardHtml({ label: 'New messages', value: s.new || 0, iconName: 'mail' })}
                ${statCardHtml({ label: 'Read', value: s.read || 0, iconName: 'eye' })}
                ${statCardHtml({ label: 'Replied', value: s.replied || 0, iconName: 'check-circle' })}
                ${statCardHtml({ label: 'Archived', value: s.archived || 0, iconName: 'folder' })}
            </section>
            <section class="panel panel-table">
                <div class="toolbar" role="search">
                    <div class="search-box">
                        <span class="search-box-icon">${icon('search', 17)}</span>
                        <input id="messagesSearch" class="input search-input" type="search" placeholder="Search reference, name, contact, subject or message…" maxlength="100" aria-label="Search contact messages" autocomplete="off">
                    </div>
                    <div class="toolbar-selects">
                        <label class="select-wrap"><span class="sr-only">Filter by message status</span>
                            <select id="messagesStatusFilter" class="input select">
                                <option value="">All statuses</option>
                                ${Object.keys(MESSAGE_STATUS_LABELS).map((k) => `<option value="${k}">${MESSAGE_STATUS_LABELS[k]}</option>`).join('')}
                            </select>
                        </label>
                    </div>
                </div>
                <div id="messagesTableWrap" class="table-wrap"></div>
            </section>`;
        hydrateIcons(content);
        const searchInput = $('#messagesSearch');
        const statusFilter = $('#messagesStatusFilter');
        const wrap = $('#messagesTableWrap');
        const draw = () => {
            const search = (view.search || '').toLowerCase();
            const list = view.items.filter((msg) => {
                if (view.status && msg.status !== view.status) return false;
                if (search) {
                    const hay = `${msg.reference} ${msg.full_name} ${msg.whatsapp} ${msg.email} ${msg.subject} ${msg.message}`.toLowerCase();
                    if (!hay.includes(search)) return false;
                }
                return true;
            });
            view.filtered = list;
            if (!list.length) {
                wrap.innerHTML = `<div class="empty-state"><span class="empty-state-icon">${icon('mail', 24)}</span><h3 class="empty-state-title">${view.items.length ? 'No messages match these filters' : 'No contact messages yet'}</h3><p class="empty-state-text">${view.items.length ? 'Try a different keyword or status.' : 'Messages submitted from the contact form will appear here automatically.'}</p></div>`;
                hydrateIcons(wrap);
                return;
            }
            wrap.innerHTML = `<table class="data-table">
                <thead><tr>
                    <th scope="col">Reference</th><th scope="col">Sender</th><th scope="col">Subject</th><th scope="col">Status</th><th scope="col">Received</th><th scope="col" class="th-actions">Actions</th>
                </tr></thead>
                <tbody>${list.map((msg) => `
                    <tr data-message-row="${esc(msg.id)}">
                        <td><strong>${esc(msg.reference)}</strong><span class="table-sub">#${esc(msg.id)}</span></td>
                        <td>${esc(msg.full_name)}<span class="table-sub">${esc(msg.whatsapp || '')}${msg.email ? (msg.whatsapp ? ' · ' : '') + esc(msg.email) : ''}</span></td>
                        <td>${esc(msg.subject || '—')}<span class="table-sub">${esc(String(msg.message || '').slice(0, 60))}${String(msg.message || '').length > 60 ? '…' : ''}</span></td>
                        <td>${messageStatusBadge(msg.status)}</td>
                        <td class="cell-date">${esc(formatDate(msg.created_at))}</td>
                        <td class="cell-actions"><div class="row-actions">
                            <button type="button" class="icon-btn" data-message-action="view" data-id="${esc(msg.id)}" title="View message" aria-label="View message ${esc(msg.reference)}">${icon('eye', 16)}</button>
                            <button type="button" class="icon-btn icon-btn-danger" data-message-action="delete" data-id="${esc(msg.id)}" title="Delete message" aria-label="Delete message ${esc(msg.reference)}">${icon('trash', 15)}</button>
                        </div></td>
                    </tr>`).join('')}
                </tbody></table>`;
            hydrateIcons(wrap);
        };
        draw();
        searchInput.addEventListener('input', () => { view.search = searchInput.value.trim(); draw(); });
        statusFilter.addEventListener('change', () => { view.status = statusFilter.value; draw(); });
    }

    function findLoadedMessage(id) {
        const view = state.messagesView;
        if (!view) return null;
        return view.items.find((m) => Number(m.id) === Number(id)) || null;
    }

    function openMessageModal(msg) {
        if (!msg) return;
        const waDigits = String(msg.whatsapp || '').replace(/[^0-9]/g, '');
        const waLink = waDigits ? 'https://wa.me/' + waDigits.replace(/^0/, '93') : '';
        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon('mail', 14)} Contact Message</p>
                    <h2 id="messageModalTitle">${esc(msg.reference)}</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <form id="messageEditForm" class="modal-form" novalidate>
                <div class="modal-body-scroll">
                    <div class="form-section-error" id="messageFormError" role="alert" hidden></div>
                    <div class="help-box" style="margin-bottom:14px">
                        <strong>Sender:</strong> ${esc(msg.full_name)}<br>
                        <strong>WhatsApp:</strong> ${esc(msg.whatsapp || '—')}${msg.email ? ' · <strong>Email:</strong> ' + esc(msg.email) : ''}<br>
                        <strong>Subject:</strong> ${esc(msg.subject || '—')} · <strong>Received:</strong> ${esc(formatDate(msg.created_at))}
                    </div>
                    <div class="field">
                        <label class="field-label">Message</label>
                        <div class="preview-line" style="white-space:pre-wrap">${esc(msg.message || '')}</div>
                    </div>
                    <div class="form-grid-2">
                        <div class="field">
                            <label class="field-label" for="messageStatusSelect">Status</label>
                            <select class="input select" id="messageStatusSelect">
                                ${Object.keys(MESSAGE_STATUS_LABELS).map((k) => `<option value="${k}"${k === msg.status ? ' selected' : ''}>${MESSAGE_STATUS_LABELS[k]}</option>`).join('')}
                            </select>
                        </div>
                        <div class="field">
                            <label class="field-label">Quick reply</label>
                            <div class="row-actions" style="padding-top:4px">
                                ${waLink ? `<a class="btn btn-outline btn-sm" href="${esc(waLink)}" target="_blank" rel="noopener">${icon('send', 14)} WhatsApp</a>` : ''}
                                ${msg.email ? `<a class="btn btn-outline btn-sm" href="mailto:${esc(msg.email)}?subject=${encodeURIComponent('Re: ' + (msg.subject || 'Visa Guide AF'))}">${icon('mail', 14)} Email</a>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="field">
                        <label class="field-label" for="messageAdminNote">Internal note</label>
                        <textarea class="input textarea" id="messageAdminNote" rows="3" maxlength="1500">${esc(msg.admin_note || '')}</textarea>
                    </div>
                </div>
                <div class="modal-foot">
                    <button type="button" class="btn btn-outline" data-modal-close>Cancel</button>
                    <button type="submit" class="btn btn-primary" id="messageSaveBtn">${icon('save', 16)} Save changes</button>
                </div>
            </form>`, { className: 'modal modal-lg', labelledBy: 'messageModalTitle' });
        if (!modal) return;
        const form = modal.querySelector('#messageEditForm');
        const errorBox = modal.querySelector('#messageFormError');
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            errorBox.hidden = true;
            const btn = modal.querySelector('#messageSaveBtn');
            btn.disabled = true;
            try {
                await api(`/api/admin/contact-messages/${msg.id}`, {
                    method: 'PUT',
                    json: {
                        status: modal.querySelector('#messageStatusSelect').value,
                        admin_note: modal.querySelector('#messageAdminNote').value.trim(),
                    },
                });
                closeModal();
                toast('Contact message updated.', 'success');
                renderRoute();
            } catch (error) {
                if (error.status === 401) return;
                errorBox.textContent = error.message || 'The message could not be updated.';
                errorBox.hidden = false;
                toast(error.message || 'The message could not be updated.', 'error');
            } finally {
                if (btn.isConnected) btn.disabled = false;
            }
        });
        hydrateIcons(modal);
    }

    /* ------------------------- Applications & Orders --------------------- */

    function applicationStatusBadge(status) {
        const label = APP_STATUS_LABELS[status] || status;
        return `<span class="status-badge status-${esc(status)}">${icon(status === 'completed' || status === 'approved' ? 'check-circle' : status === 'rejected' ? 'x-circle' : status === 'under_review' ? 'clock' : 'file-text', 13)} ${esc(label)}</span>`;
    }
    function paymentStatusBadge(status) {
        const label = PAYMENT_STATUS_LABELS[status] || status;
        return `<span class="status-badge status-${esc(status)}">${icon(status === 'paid' ? 'check-circle' : status === 'failed' ? 'x-circle' : status === 'refunded' ? 'refresh' : 'clock', 13)} ${esc(label)}</span>`;
    }

    async function renderApplicationsView(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading applications…');
        try {
            const data = await api('/api/admin/applications');
            if (token !== state.viewToken) return;
            state.appsView = { items: Array.isArray(data.items) ? data.items : [], stats: data.stats || {}, search: '', status: '', payment: '' };
            paintApplicationsView();
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Applications could not be loaded', error.message);
        }
    }

    function paintApplicationsView() {
        const view = state.appsView;
        if (!view) return;
        const content = $('#pageContent');
        const s = view.stats || {};
        content.innerHTML = `
            ${pageHead({
                eyebrow: 'Requests & Payments',
                title: 'Applications & Orders',
                subtitle: 'Review submitted applications, inspect selected services and update application and payment statuses.',
                actions: `<button type="button" class="btn btn-outline" data-action="export-applications">${icon('download', 16)} Export CSV</button><a class="btn btn-outline" href="#/payments">${icon('credit-card', 16)} Payment Management</a>`,
            })}
            <section class="stat-grid" aria-label="Applications overview">
                ${statCardHtml({ label: 'Total applications', value: s.total || 0, iconName: 'shopping-bag', primary: true })}
                ${statCardHtml({ label: 'New', value: s.new || 0, iconName: 'file-text' })}
                ${statCardHtml({ label: 'Pending Payment', value: s.pending_payment || 0, iconName: 'wallet' })}
                ${statCardHtml({ label: 'Paid', value: s.paid || 0, iconName: 'credit-card' })}
                ${statCardHtml({ label: 'Under Review', value: s.under_review || 0, iconName: 'clock' })}
                ${statCardHtml({ label: 'Completed', value: s.completed || 0, iconName: 'check-circle' })}
                ${statCardHtml({ label: 'Pending payments', value: s.payment_pending || 0, iconName: 'wallet' })}
                ${statCardHtml({ label: 'Paid orders', value: s.paid_orders != null ? s.paid_orders : (s.payment_paid || 0), iconName: 'check-circle' })}
            </section>
            <section class="panel panel-table">
                <div class="toolbar" role="search">
                    <div class="search-box">
                        <span class="search-box-icon">${icon('search', 17)}</span>
                        <input id="appsSearch" class="input search-input" type="search" placeholder="Search reference, opportunity, name, phone, email or country…" maxlength="100" aria-label="Search applications" autocomplete="off">
                    </div>
                    <div class="toolbar-selects">
                        <label class="select-wrap"><span class="sr-only">Filter by application status</span>
                            <select id="appsStatusFilter" class="input select">
                                <option value="">All application statuses</option>
                                ${Object.keys(APP_STATUS_LABELS).map((k) => `<option value="${k}">${APP_STATUS_LABELS[k]}</option>`).join('')}
                            </select>
                        </label>
                        <label class="select-wrap"><span class="sr-only">Filter by payment status</span>
                            <select id="appsPaymentFilter" class="input select">
                                <option value="">All payment statuses</option>
                                ${Object.keys(PAYMENT_STATUS_LABELS).map((k) => `<option value="${k}">${PAYMENT_STATUS_LABELS[k]}</option>`).join('')}
                            </select>
                        </label>
                        <button type="button" class="btn btn-outline btn-sm toolbar-refresh" data-action="refresh-applications" title="Refresh list" aria-label="Refresh list">${icon('refresh', 15)}<span>Refresh</span></button>
                    </div>
                </div>
                <div id="appsTableWrap" class="table-wrap"></div>
            </section>`;
        hydrateIcons(content);
        const searchInput = $('#appsSearch');
        const statusFilter = $('#appsStatusFilter');
        const paymentFilter = $('#appsPaymentFilter');
        const wrap = $('#appsTableWrap');
        const draw = () => {
            const search = view.search.toLowerCase();
            const list = view.items.filter((app) => {
                if (view.status && app.status !== view.status) return false;
                if (view.payment && app.payment_status !== view.payment) return false;
                const itemText = (app.items || []).map((it) => `${i18nAny(it.title)} ${JSON.stringify(it.meta || {})}`).join(' ');
                const hay = `${app.reference || ''} ${app.full_name || ''} ${app.phone || ''} ${app.email || ''} ${app.country_residence || ''} ${app.opportunity_reference || ''} ${app.opportunity_kind || ''} ${itemText}`;
                if (search && !hay.toLowerCase().includes(search)) return false;
                return true;
            });
            view.filtered = list;
            if (!list.length) {
                wrap.innerHTML = `<div class="empty-state"><span class="empty-state-icon">${icon('shopping-bag', 24)}</span><h3 class="empty-state-title">${view.items.length ? 'No applications match these filters' : 'No applications yet'}</h3><p class="empty-state-text">${view.items.length ? 'Try a different keyword or status.' : 'Submitted applications from the website will appear here automatically.'}</p></div>`;
                hydrateIcons(wrap);
                return;
            }
            wrap.innerHTML = `<table class="data-table">
                <thead><tr>
                    <th scope="col">Reference</th><th scope="col">Applicant</th><th scope="col">Items</th><th scope="col">Total</th>
                    <th scope="col">Application status</th><th scope="col">Payment</th><th scope="col">Created</th><th scope="col" class="th-actions">Actions</th>
                </tr></thead>
                <tbody>${list.map((app) => `
                    <tr data-application-row="${esc(app.id)}">
                        <td><strong>${esc(app.reference)}</strong><span class="table-sub">#${esc(app.id)}${app.opportunity_reference ? ' · Ref: ' + esc(app.opportunity_reference) : ''}</span></td>
                        <td>${esc(app.full_name)}<span class="table-sub">${esc(app.phone)}${app.email ? ' · ' + esc(app.email) : ''}${app.country_residence ? ' · ' + esc(app.country_residence) : ''}</span></td>
                        <td>${(app.items || []).length}${(app.items || [])[0] ? `<span class="table-sub">${esc(i18nAny(app.items[0].title) || app.items[0].service_type)}</span>` : ''}</td>
                        <td>${esc(Number(app.total_amount).toLocaleString('en-US'))} ${esc(app.currency || 'AFN')}</td>
                        <td>${applicationStatusBadge(app.status)}</td>
                        <td>${paymentStatusBadge(app.payment_status)}</td>
                        <td class="cell-date">${esc(formatDate(app.created_at))}</td>
                        <td class="cell-actions"><div class="row-actions">
                            <button type="button" class="icon-btn" data-app-action="view" data-id="${esc(app.id)}" title="View application" aria-label="View application ${esc(app.reference)}">${icon('eye', 16)}</button>
                            <button type="button" class="icon-btn icon-btn-danger" data-app-action="delete" data-id="${esc(app.id)}" title="Delete application" aria-label="Delete application ${esc(app.reference)}">${icon('trash', 15)}</button>
                        </div></td>
                    </tr>`).join('')}
                </tbody></table>`;
            hydrateIcons(wrap);
        };
        draw();
        searchInput.addEventListener('input', () => { view.search = searchInput.value.trim(); draw(); });
        statusFilter.addEventListener('change', () => { view.status = statusFilter.value; draw(); });
        paymentFilter.addEventListener('change', () => { view.payment = paymentFilter.value; draw(); });
    }

    function exportApplicationsCsv() {
        const view = state.appsView;
        const rows = (view && Array.isArray(view.filtered) ? view.filtered : (view && view.items) || []);
        if (!rows.length) { toast('There are no applications to export.', 'info'); return; }
        const headers = ['Reference', 'Application status', 'Payment status', 'Full name', 'WhatsApp', 'Email', 'Country of residence', 'Opportunity type', 'Opportunity title', 'Opportunity reference', 'Additional information', 'Total amount', 'Currency', 'Admin note', 'Created at'];
        const escCsv = (value) => {
            let text = value == null ? '' : String(value);
            if (/^[=+@-]/.test(text)) text = "'" + text;
            return '"' + text.replace(/"/g, '""') + '"';
        };
        const lines = [headers.map(escCsv).join(',')];
        rows.forEach((app) => {
            const item = (app.items || [])[0] || {};
            lines.push([
                app.reference, APP_STATUS_LABELS[app.status] || app.status, PAYMENT_STATUS_LABELS[app.payment_status] || app.payment_status,
                app.full_name, app.phone, app.email, app.country_residence,
                app.opportunity_kind || item.service_type || '', i18nAny(item.title) || '', app.opportunity_reference || '',
                app.additional_info, app.total_amount, app.currency || 'AFN', app.admin_note, app.created_at,
            ].map(escCsv).join(','));
        });
        const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const stamp = new Date().toISOString().slice(0, 10);
        link.href = url;
        link.download = `visa-guide-applications-${stamp}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 1500);
        toast(`${rows.length} application(s) exported.`, 'success');
    }

    function findLoadedApplication(id) {
        const view = state.appsView;
        if (!view) return null;
        return view.items.find((a) => Number(a.id) === Number(id)) || null;
    }

    function openApplicationModal(app) {
        if (!app) return;
        const itemsHtml = (app.items || []).map((it) => `
            <li><span>${esc(i18nAny(it.title) || it.service_type)} × ${esc(it.quantity || 1)}</span><span>${esc(Number(it.line_total || 0).toLocaleString('en-US'))} ${esc(app.currency || 'AFN')}</span></li>`).join('');
        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon('shopping-bag', 14)} Application</p>
                    <h2 id="appModalTitle">${esc(app.reference)}</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <form id="applicationEditForm" class="modal-form" novalidate>
                <div class="modal-body-scroll">
                    <div class="form-section-error" id="appFormError" role="alert" hidden></div>
                    <div class="help-box" style="margin-bottom:14px">
                        <strong>Applicant:</strong> ${esc(app.full_name)} · ${esc(app.phone)}${app.email ? ' · ' + esc(app.email) : ''}<br>
                        <strong>Country of residence:</strong> ${esc(app.country_residence || '—')} · <strong>Submitted:</strong> ${esc(formatDate(app.created_at))}<br>
                        <strong>Opportunity:</strong> ${esc((app.items || [])[0] ? i18nAny(app.items[0].title) : '—')} · <strong>Reference:</strong> ${esc(app.opportunity_reference || '—')}<br>
                        <strong>Payment reference:</strong> ${esc(app.payment_reference || '—')} · <strong>Notes:</strong> ${esc(app.notes || '—')}<br>
                        <strong>Additional information:</strong> ${esc(app.additional_info || '—')}
                    </div>
                    <div class="status-inline-form" style="margin-bottom:14px">
                        ${applicationStatusBadge(app.status)} ${paymentStatusBadge(app.payment_status)}
                        <span><strong>${esc(Number(app.total_amount).toLocaleString('en-US'))} ${esc(app.currency || 'AFN')}</strong></span>
                    </div>
                    <div class="field">
                        <label class="field-label">Selected services</label>
                        <ul class="application-items-list">${itemsHtml || '<li><span>No items</span></li>'}</ul>
                    </div>
                    <div class="form-grid-2">
                        <div class="field">
                            <label class="field-label" for="appStatusSelect">Application status</label>
                            <select class="input select" id="appStatusSelect">
                                ${Object.keys(APP_STATUS_LABELS).map((k) => `<option value="${k}"${k === app.status ? ' selected' : ''}>${APP_STATUS_LABELS[k]}</option>`).join('')}
                            </select>
                        </div>
                        <div class="field">
                            <label class="field-label" for="appPaymentSelect">Payment status</label>
                            <select class="input select" id="appPaymentSelect">
                                ${Object.keys(PAYMENT_STATUS_LABELS).map((k) => `<option value="${k}"${k === app.payment_status ? ' selected' : ''}>${PAYMENT_STATUS_LABELS[k]}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="field">
                        <label class="field-label" for="appAdminNote">Admin note</label>
                        <textarea class="input textarea" id="appAdminNote" rows="3" maxlength="1500">${esc(app.admin_note || '')}</textarea>
                    </div>
                    <div class="help-box">Changing the payment status here is a manual administrative action and creates an audit record. Real HesabPay payments must only be marked Paid after verified payment-provider confirmation.</div>
                </div>
                <div class="modal-foot">
                    <button type="button" class="btn btn-outline" data-modal-close>Cancel</button>
                    <button type="submit" class="btn btn-primary" id="appSaveBtn">${icon('save', 16)} Save changes</button>
                </div>
            </form>`, { className: 'modal modal-lg', labelledBy: 'appModalTitle' });
        if (!modal) return;
        const form = modal.querySelector('#applicationEditForm');
        const errorBox = modal.querySelector('#appFormError');
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            errorBox.hidden = true;
            const btn = modal.querySelector('#appSaveBtn');
            btn.disabled = true;
            try {
                await api(`/api/admin/applications/${app.id}`, {
                    method: 'PUT',
                    json: {
                        status: modal.querySelector('#appStatusSelect').value,
                        payment_status: modal.querySelector('#appPaymentSelect').value,
                        admin_note: modal.querySelector('#appAdminNote').value.trim(),
                    },
                });
                closeModal();
                toast('Application updated.', 'success');
                renderRoute();
            } catch (error) {
                if (error.status === 401) return;
                errorBox.textContent = error.message || 'The application could not be updated.';
                errorBox.hidden = false;
                toast(error.message || 'The application could not be updated.', 'error');
            } finally {
                if (btn.isConnected) btn.disabled = false;
            }
        });
        hydrateIcons(modal);
    }

    /* ------------------------- Payment Management ------------------------ */

    async function renderPaymentsView(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading payments…');
        try {
            const [payments, apps] = await Promise.all([
                api('/api/admin/payments'),
                api('/api/admin/applications?payment_status='),
            ]);
            if (token !== state.viewToken) return;
            state.paymentsView = {
                transactions: Array.isArray(payments.transactions) ? payments.transactions : [],
                stats: payments.stats || {},
            };
            state.appsView = { items: Array.isArray(apps.items) ? apps.items : [], stats: apps.stats || {}, search: '', status: '', payment: '' };
            const s = state.paymentsView.stats || {};
            content.innerHTML = `
                ${pageHead({
                    eyebrow: 'Requests & Payments',
                    title: 'Payment Management',
                    subtitle: 'Track order payment statuses and HesabPay transaction records. Online payments are enabled from HesabPay Settings once the secure Edge Function is configured.',
                    actions: `<a class="btn btn-outline" href="#/hesabpay">${icon('wallet', 16)} HesabPay Settings</a>`,
                })}
                <section class="stat-grid" aria-label="Payment overview">
                    ${statCardHtml({ label: 'Pending payments', value: s.payment_pending || 0, iconName: 'clock', primary: true })}
                    ${statCardHtml({ label: 'Paid orders', value: s.paid_orders != null ? s.paid_orders : (s.payment_paid || 0), iconName: 'check-circle' })}
                    ${statCardHtml({ label: 'Failed payments', value: s.payment_failed || 0, iconName: 'x-circle' })}
                    ${statCardHtml({ label: 'Refunded', value: s.payment_refunded || 0, iconName: 'refresh' })}
                    ${statCardHtml({ label: 'Paid amount', value: `${Number(s.paid_amount || 0).toLocaleString('en-US')} AFN`, iconName: 'credit-card' })}
                    ${statCardHtml({ label: 'Pending amount', value: `${Number(s.pending_amount || 0).toLocaleString('en-US')} AFN`, iconName: 'wallet' })}
                </section>
                <div class="dashboard-grid">
                    <section class="panel panel-table">
                        <div class="panel-head panel-head-compact"><div><h2 class="panel-title">Orders and payment status</h2><p class="panel-subtitle">Open an application to update its payment status or review details.</p></div></div>
                        <div class="table-wrap">${state.appsView.items.length ? `<table class="data-table">
                            <thead><tr><th scope="col">Reference</th><th scope="col">Applicant</th><th scope="col">Total</th><th scope="col">Payment</th><th scope="col">Application</th><th scope="col" class="th-actions">Actions</th></tr></thead>
                            <tbody>${state.appsView.items.map((app) => `<tr>
                                <td><strong>${esc(app.reference)}</strong></td>
                                <td>${esc(app.full_name)}<span class="table-sub">${esc(app.phone)}</span></td>
                                <td>${esc(Number(app.total_amount).toLocaleString('en-US'))} ${esc(app.currency || 'AFN')}</td>
                                <td>${paymentStatusBadge(app.payment_status)}</td>
                                <td>${applicationStatusBadge(app.status)}</td>
                                <td class="cell-actions"><div class="row-actions"><button type="button" class="icon-btn" data-app-action="view" data-id="${esc(app.id)}" title="View application" aria-label="View application ${esc(app.reference)}">${icon('eye', 16)}</button></div></td>
                            </tr>`).join('')}</tbody></table>` : '<div class="empty-state"><span class="empty-state-icon">' + icon('shopping-bag', 24) + '</span><h3 class="empty-state-title">No orders yet</h3><p class="empty-state-text">Submitted applications will appear here.</p></div>'}</div>
                    </section>
                    <section class="panel panel-table">
                        <div class="panel-head panel-head-compact"><div><h2 class="panel-title">Payment transactions</h2><p class="panel-subtitle">Provider records and manual audit entries.</p></div></div>
                        <div class="table-wrap">${state.paymentsView.transactions.length ? `<table class="data-table">
                            <thead><tr><th scope="col">Reference</th><th scope="col">Provider</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col" class="th-actions">Actions</th></tr></thead>
                            <tbody>${state.paymentsView.transactions.map((tx) => `<tr data-tx-row="${esc(tx.id)}">
                                <td><strong>${esc(tx.reference || '—')}</strong><span class="table-sub">${esc(tx.provider_reference || tx.session_id || '')}${tx.failure_reason ? ' · ' + esc(tx.failure_reason) : ''}</span></td>
                                <td>${esc(tx.provider || '')}${tx.provider_payload && tx.provider_payload.proof_path ? '<span class="table-sub">Receipt attached</span>' : ''}</td>
                                <td>${esc(Number(tx.amount || 0).toLocaleString('en-US'))} ${esc(tx.currency || 'AFN')}</td>
                                <td>${paymentStatusBadge(tx.status)}</td>
                                <td class="cell-date">${esc(formatDate(tx.created_at))}</td>
                                <td class="cell-actions"><div class="row-actions"><button type="button" class="icon-btn" data-tx-action="view" data-id="${esc(tx.id)}" title="View payment details" aria-label="View payment details ${esc(tx.reference || tx.id)}">${icon('eye', 16)}</button></div></td>
                            </tr>`).join('')}</tbody></table>` : '<div class="empty-state"><span class="empty-state-icon">' + icon('credit-card', 24) + '</span><h3 class="empty-state-title">No payment transactions yet</h3><p class="empty-state-text">Verified HesabPay transactions will appear here after integration.</p></div>'}</div>
                    </section>
                </div>`;
            hydrateIcons(content);
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Payments could not be loaded', error.message);
        }
    }

    function findLoadedTransaction(id) {
        const view = state.paymentsView;
        if (!view || !Array.isArray(view.transactions)) return null;
        return view.transactions.find((t) => Number(t.id) === Number(id)) || null;
    }

    function openPaymentTxModal(tx) {
        if (!tx) return;
        const payload = tx.provider_payload && typeof tx.provider_payload === 'object' ? tx.provider_payload : {};
        const methodLabels = { afpay_account: 'AfPay / HesabPay bank transfer', hesabpay_number: 'HesabPay wallet', atoma_account: 'ATOMA / Momo' };
        const rows = [
            ['Reference', tx.reference || '—'],
            ['Provider', tx.provider || '—'],
            ['Amount', `${Number(tx.amount || 0).toLocaleString('en-US')} ${tx.currency || 'AFN'}`],
            ['Status', tx.status || '—'],
            ['Transaction / reference', tx.provider_reference || '—'],
            ['Session ID', tx.session_id || '—'],
            ['Failure reason', tx.failure_reason || '—'],
            ['Created', formatDate(tx.created_at)],
            ['Paid at', tx.paid_at ? formatDate(tx.paid_at) : '—'],
        ];
        if (tx.provider === 'manual_transfer') {
            rows.push(['Payment method', methodLabels[payload.method] || payload.method || '—']);
            rows.push(['Payer name', payload.payer_name || '—']);
            rows.push(['Sender account / wallet', payload.sender_account || '—']);
            rows.push(['Transaction / receipt no.', payload.transaction_ref || tx.provider_reference || '—']);
            rows.push(['Applicant note', payload.note || '—']);
            rows.push(['Submitted at', payload.submitted_at || '—']);
        }
        const proofPath = typeof payload.proof_path === 'string' ? payload.proof_path : '';
        const app = state.appsView && Array.isArray(state.appsView.items) ? state.appsView.items.find((a) => Number(a.id) === Number(tx.application_id)) : null;
        const modal = openModal(`
            <div class="modal-head">
                <div><p class="modal-eyebrow">${icon('credit-card', 14)} Payment Transaction #${esc(tx.id)}</p><h2 id="txModalTitle">${esc(tx.reference || 'Payment details')}</h2></div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <div class="modal-body-scroll" style="padding:16px">
                <div class="help-box" style="margin-bottom:12px">${tx.provider === 'manual_transfer' ? 'Customer-submitted direct transfer details. Verify the receipt and the received amount before marking the application as Paid.' : tx.provider === 'manual_admin' ? 'Manual administrative payment-status change / audit record.' : 'HesabPay provider transaction record.'}</div>
                <div class="preview-line" style="display:grid;gap:7px">
                    ${rows.map(([label, value]) => `<div><strong>${esc(label)}:</strong> ${esc(value)}</div>`).join('')}
                </div>
                ${proofPath ? `<div class="field" style="margin-top:12px"><label class="field-label">Receipt image</label><button type="button" class="btn btn-outline" id="viewProofBtn">${icon('image', 15)} View receipt image</button><div id="proofPreview" style="margin-top:10px"></div></div>` : ''}
                <div class="modal-foot" style="border:0;padding:0;margin:12px 0 0;background:transparent">
                    ${app ? `<button type="button" class="btn btn-outline" id="openTxAppBtn">${icon('shopping-bag', 15)} Open application ${esc(app.reference)}</button>` : ''}
                    <button type="button" class="btn btn-primary" data-modal-close>Close</button>
                </div>
            </div>`, { className: 'modal modal-lg', labelledBy: 'txModalTitle' });
        if (!modal) return;
        const proofBtn = modal.querySelector('#viewProofBtn');
        if (proofBtn) proofBtn.addEventListener('click', async () => {
            if (!/^proof-[A-Za-z0-9._-]{3,150}$/.test(proofPath)) { toast('Invalid receipt path.', 'error'); return; }
            proofBtn.disabled = true;
            try {
                const res = await api(`/api/admin/payment-proof?path=${encodeURIComponent(proofPath)}`);
                if (!res || !res.url) throw new Error('Could not open receipt.');
                const preview = modal.querySelector('#proofPreview');
                if (preview) {
                    preview.innerHTML = `<a href="${esc(res.url)}" target="_blank" rel="noopener"><img src="${esc(res.url)}" alt="Payment receipt" style="max-width:100%;max-height:420px;border-radius:14px;border:1px solid #E6E7EB"></a><p class="field-hint">Link expires in 10 minutes.</p>`;
                }
                try { window.open(res.url, '_blank', 'noopener'); } catch (e) { /* inline preview still shown */ }
            } catch (error) {
                if (error.status !== 401) toast(error.message || 'The receipt could not be opened.', 'error');
            } finally {
                if (proofBtn.isConnected) proofBtn.disabled = false;
            }
        });
        const appBtn = modal.querySelector('#openTxAppBtn');
        if (appBtn && app) appBtn.addEventListener('click', () => { closeModal(); openApplicationModal(app); });
        hydrateIcons(modal);
    }

    /* ------------------------- HesabPay Settings ------------------------- */

    async function renderHesabpaySettings(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading HesabPay settings…');
        try {
            const results = await Promise.all([
                api('/api/admin/settings'),
                api('/api/admin/hesabpay-status').catch((error) => ({ ok: false, configured: false, error: error.message || 'Status unavailable', missing_env: [] })),
            ]);
            if (token !== state.viewToken) return;
            const data = results[0];
            const status = results[1] || {};
            state.settingsCache = data;
            const pay = (data && data.hesabpay) || {};
            const acc = pay.accounts && typeof pay.accounts === 'object' ? pay.accounts : {};
            const apiReady = status.configured === true;
            const envName = String(status.environment || pay.environment || 'sandbox');
            const webhookUrl = status.webhook_url || '/functions/v1/hesabpay/webhook';
            const siteUrl = status.site_url || pay.site_url || 'https://visaguide.abrdns.com';
            const missing = Array.isArray(status.missing_env) ? status.missing_env : [];
            const mode = pay.payment_mode === 'api_checkout' ? 'api_checkout' : 'manual_transfer';
            const isManual = mode === 'manual_transfer';
            const active = pay.enabled === true && (isManual || apiReady);
            const secrets = [
                ['HESABPAY_API_KEY', 'Required only for API checkout — API key from HesabPay Developer Portal.'],
                ['HESABPAY_ENV', 'Optional — sandbox or production for API checkout.'],
                ['HESABPAY_MERCHANT_ACCOUNT', 'Optional — receiver wallet number for Check Transaction reconciliation.'],
                ['VGAF_SITE_URL', 'Optional — public site URL for API redirects (default https://visaguide.abrdns.com).'],
            ];
            content.innerHTML = `
                ${pageHead({
                    eyebrow: 'System',
                    title: 'HesabPay & Direct Payment Settings',
                    subtitle: 'Manage direct wallet/bank transfer accounts (HesabPay, AfPay, ATOMA) and optional HesabPay API hosted checkout.',
                })}
                <section class="panel settings-panel">
                    <div class="settings-logo-row">
                        <img src="/images/hesabpay.png" alt="HesabPay" class="settings-logo">
                        <div>${active
                            ? `<span class="status-badge status-published">${icon('check-circle', 13)} ${isManual ? 'Direct transfer active' : `API checkout active · ${esc(envName)}`}</span>`
                            : `<span class="status-badge status-draft">${icon('clock', 13)} Payments disabled</span>`}</div>
                    </div>
                    <div class="help-box" style="margin-bottom:18px">
                        <strong>Direct transfer mode</strong> does not require a HesabPay merchant/business account. Customers transfer the exact fee to your HesabPay/AfPay account, HesabPay number or ATOMA/Momo account, then submit the transaction reference and receipt image. An administrator verifies the receipt in Payment Management and marks the application Paid.
                        <br><strong>HesabPay API checkout</strong> is optional and requires a business API key. Current API status: ${apiReady ? `configured (${esc(envName)})` : 'not configured'}${missing.length ? ` — missing ${missing.map((x) => `<code>${esc(x)}</code>`).join(' ')}` : ''}.
                    </div>
                    <form id="hesabpaySettingsForm" class="settings-form" novalidate>
                        <div class="form-section-error" id="settingsError" role="alert" hidden></div>
                        <div class="settings-section">
                            <h2>Direct transfer accounts (shown on the website)</h2>
                            <p>These non-secret account details and the QR image are shown to applicants in the Payments section and on opportunity detail pages.</p>
                            <div class="form-grid-2">
                                <div class="field">
                                    <label class="field-label" for="hpAfpayAccount">AfPay / HesabPay bank-transfer account</label>
                                    <input class="input" id="hpAfpayAccount" type="text" maxlength="60" dir="ltr" value="${esc(acc.afpay_account || '9004134538514047')}">
                                    <p class="field-hint">Accepts bank transfers (حواله بانکی).</p>
                                </div>
                                <div class="field">
                                    <label class="field-label" for="hpWalletNumber">HesabPay wallet number</label>
                                    <input class="input" id="hpWalletNumber" type="text" maxlength="60" dir="ltr" value="${esc(acc.hesabpay_number || '0783873265')}">
                                    <p class="field-hint">HesabPay account number for wallet transfers and QR name checks.</p>
                                </div>
                                <div class="field">
                                    <label class="field-label" for="hpAtomaAccount">ATOMA / Momo account <img src="/images/atoma-logo.png" alt="ATOMA" style="height:20px;vertical-align:middle;margin-inline-start:6px;border:1px solid #E6E7EB;border-radius:6px;padding:1px 4px;background:#fff"></label>
                                    <input class="input" id="hpAtomaAccount" type="text" maxlength="60" dir="ltr" value="${esc(acc.atoma_account || '0778501861')}">
                                    <p class="field-hint">ATOMA/Momo wallet number shown with the ATOMA logo.</p>
                                </div>
                                <div class="field">
                                    <label class="field-label" for="hpQrImage">HesabPay QR image URL</label>
                                    <input class="input" id="hpQrImage" type="text" maxlength="300" dir="ltr" value="${esc(acc.qr_image_url || '/images/hesabpay-qr.jpg')}">
                                    <p class="field-hint">Default: <code>/images/hesabpay-qr.jpg</code></p>
                                </div>
                            </div>
                            <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;margin:4px 0 12px">
                                <div><div class="field-label" style="margin-bottom:5px">HesabPay QR preview</div><img src="${esc(acc.qr_image_url || '/images/hesabpay-qr.jpg')}" alt="HesabPay QR" width="120" height="120" style="width:120px;height:120px;object-fit:contain;display:block;border-radius:12px;border:1px solid #E6E7EB;background:#fff;padding:4px"></div>
                                <div><div class="field-label" style="margin-bottom:5px">ATOMA / Momo logo preview</div><img src="/images/atoma-logo.png" alt="ATOMA" style="height:44px;border-radius:10px;border:1px solid #E6E7EB;background:#fff;padding:4px"></div>
                            </div>
                            <div class="field">
                                <label class="field-label" for="hpInstructions">Direct transfer instructions for applicants</label>
                                <textarea class="input textarea" id="hpInstructions" rows="3" maxlength="1000">${esc(pay.instructions || 'مبلغ فیس را به یکی از حساب‌های زیر انتقال دهید و سپس اطلاعات پرداخت و رسید را ثبت کنید.')}</textarea>
                            </div>
                        </div>
                        <div class="settings-section">
                            <h2>Payment mode &amp; activation</h2>
                            <div class="form-grid-2">
                                <div class="field">
                                    <label class="field-label" for="hpMode">Payment mode</label>
                                    <select class="input select" id="hpMode">
                                        <option value="manual_transfer"${mode === 'manual_transfer' ? ' selected' : ''}>Direct transfer + receipt verification (no merchant account required)</option>
                                        <option value="api_checkout"${mode === 'api_checkout' ? ' selected' : ''}>HesabPay API hosted checkout (requires business API key)</option>
                                    </select>
                                </div>
                                <div class="field">
                                    <label class="field-label" for="hpLabel">Provider label</label>
                                    <input class="input" id="hpLabel" type="text" maxlength="40" value="${esc(pay.provider_label || 'HesabPay')}">
                                </div>
                                <div class="field">
                                    <label class="field-label" for="hpCurrency">Currency</label>
                                    <input class="input" id="hpCurrency" type="text" maxlength="8" value="${esc(pay.currency || 'AFN')}">
                                </div>
                                <div class="field">
                                    <label class="field-label" for="hpNotes">Payment notes for applicants</label>
                                    <input class="input" id="hpNotes" type="text" maxlength="2000" value="${esc(pay.notes || '')}">
                                </div>
                            </div>
                            <label class="checkbox-row"><input type="checkbox" id="hpEnabled"${pay.enabled === true ? ' checked' : ''}><span>Enable payment section on the website</span></label>
                            <p class="field-hint" id="hpModeHint" style="margin-top:6px">${isManual ? 'Direct transfer mode works without an API key. Receipts are verified manually by an administrator.' : (apiReady ? 'API checkout is configured and ready.' : 'API checkout requires HESABPAY_API_KEY in Supabase Edge Function secrets before it can be enabled.')}</p>
                        </div>
                        <div class="settings-section">
                            <h2>HesabPay API checkout (optional)</h2>
                            <p>API status reported by <code>GET /functions/v1/hesabpay/status</code>. No secret is ever returned to the dashboard.</p>
                            <div class="help-box">
                                <strong>API configured:</strong> ${apiReady ? 'Yes' : 'No'} · <strong>Environment:</strong> <code>${esc(envName)}</code> · <strong>Provider API:</strong> <code>${esc(status.api_base_url || (envName === 'production' ? 'https://api.hesab.com' : 'https://api-sandbox.hesab.com'))}</code>
                                <br><strong>Webhook receiver URL:</strong> <code>${esc(webhookUrl)}</code> (events: <code>payment_success</code>, <code>payment_failure</code>)
                                <br><strong>Public site URL:</strong> <code>${esc(siteUrl)}</code>
                                <br>${secrets.map(([name, desc]) => `<div><code>${esc(name)}</code> — ${esc(desc)}</div>`).join('')}
                                <br><a href="https://docs.hesab.com/" target="_blank" rel="noopener"><strong>Official HesabPay API documentation</strong></a>
                            </div>
                        </div>
                        <div class="modal-foot" style="border:0;padding:0;margin:0;background:transparent">
                            <button type="submit" class="btn btn-primary" id="hpSaveBtn">${icon('save', 16)} Save settings</button>
                        </div>
                    </form>
                </section>`;
            hydrateIcons(content);
            const form = content.querySelector('#hesabpaySettingsForm');
            const modeSelect = content.querySelector('#hpMode');
            const enabledBox = content.querySelector('#hpEnabled');
            const modeHint = content.querySelector('#hpModeHint');
            const syncMode = () => {
                const apiMode = modeSelect.value === 'api_checkout';
                if (apiMode && !apiReady) {
                    enabledBox.checked = false;
                    enabledBox.disabled = true;
                    modeHint.textContent = 'API checkout requires HESABPAY_API_KEY in Supabase Edge Function secrets before it can be enabled.';
                } else {
                    enabledBox.disabled = false;
                    modeHint.textContent = apiMode ? 'API checkout is configured and ready.' : 'Direct transfer mode works without an API key. Receipts are verified manually by an administrator.';
                }
                const img = content.querySelector('img[alt="HesabPay QR"]');
                const qrInput = content.querySelector('#hpQrImage');
                if (img && qrInput) img.src = qrInput.value.trim() || '/images/hesabpay-qr.jpg';
            };
            modeSelect.addEventListener('change', syncMode);
            content.querySelector('#hpQrImage').addEventListener('input', syncMode);
            syncMode();
            let saving = false;
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                if (saving) return;
                const errorBox = content.querySelector('#settingsError');
                errorBox.hidden = true;
                const chosenMode = modeSelect.value === 'api_checkout' ? 'api_checkout' : 'manual_transfer';
                if (chosenMode === 'api_checkout' && !apiReady) {
                    errorBox.textContent = 'HesabPay API checkout cannot be enabled until HESABPAY_API_KEY is configured. Use direct transfer mode or set the secret first.';
                    errorBox.hidden = false;
                    return;
                }
                saving = true;
                const btn = content.querySelector('#hpSaveBtn');
                btn.disabled = true;
                try {
                    const res = await api('/api/admin/settings', {
                        method: 'POST',
                        json: {
                            key: 'hesabpay',
                            value: {
                                provider_label: content.querySelector('#hpLabel').value.trim(),
                                currency: content.querySelector('#hpCurrency').value.trim(),
                                notes: content.querySelector('#hpNotes').value.trim(),
                                payment_mode: chosenMode,
                                enabled: Boolean(enabledBox.checked),
                                environment: envName,
                                integration_ready: Boolean(apiReady),
                                site_url: siteUrl,
                                instructions: content.querySelector('#hpInstructions').value.trim(),
                                accounts: {
                                    afpay_account: content.querySelector('#hpAfpayAccount').value.trim(),
                                    hesabpay_number: content.querySelector('#hpWalletNumber').value.trim(),
                                    atoma_account: content.querySelector('#hpAtomaAccount').value.trim(),
                                    qr_image_url: content.querySelector('#hpQrImage').value.trim(),
                                },
                            },
                        },
                    });
                    state.settingsCache = res;
                    toast('HesabPay settings saved.', 'success');
                    renderRoute();
                } catch (error) {
                    if (error.status === 401) return;
                    errorBox.textContent = error.message || 'Settings could not be saved.';
                    errorBox.hidden = false;
                    toast(error.message || 'Settings could not be saved.', 'error');
                } finally {
                    saving = false;
                    if (btn.isConnected) btn.disabled = false;
                }
            });
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('HesabPay settings could not be loaded', error.message);
        }
    }

    /* --------------------------- Website Settings ------------------------ */

    async function renderWebsiteSettings(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading website settings…');
        try {
            const data = await api('/api/admin/settings');
            if (token !== state.viewToken) return;
            state.settingsCache = data;
            const w = (data && data.website) || {};
            const sn = w.site_name && typeof w.site_name === 'object' ? w.site_name : {};
            const fees = w.fees && typeof w.fees === 'object' ? w.fees : {};
            content.innerHTML = `
                ${pageHead({
                    eyebrow: 'System',
                    title: 'Website Settings',
                    subtitle: 'Site identity, contact/WhatsApp details and default registration fee presets. Changes appear automatically on the public website.',
                })}
                <section class="panel settings-panel">
                    <form id="websiteSettingsForm" class="settings-form" novalidate>
                        <div class="form-section-error" id="websiteSettingsError" role="alert" hidden></div>
                        <div class="settings-section">
                            <h2>Site identity</h2>
                            <p>Shown in page titles, the navigation sheet and public service pages.</p>
                            <div class="i18n-field">
                                <div class="i18n-field-head"><label class="field-label">Site name</label></div>
                                <div class="i18n-grid">
                                    ${I18N_LANGS.map(([lang, langLabel]) => `<div><span class="i18n-lang-tag">${esc(langLabel)}</span><input class="input" type="text" data-site-name="${lang}" maxlength="120" value="${esc(sn[lang] || '')}"></div>`).join('')}
                                </div>
                            </div>
                        </div>
                        <div class="settings-section">
                            <h2>Contact &amp; WhatsApp</h2>
                            <p>Used by the WhatsApp action on every service card and the contact links on public pages.</p>
                            <div class="form-grid-2">
                                <div class="field"><label class="field-label" for="wsWhatsappNumber">WhatsApp number (display)</label><input class="input" id="wsWhatsappNumber" type="text" maxlength="40" value="${esc(w.whatsapp_number || '0792665622')}"></div>
                                <div class="field"><label class="field-label" for="wsWhatsappLink">WhatsApp link</label><input class="input" id="wsWhatsappLink" type="url" maxlength="500" value="${esc(w.whatsapp_link || 'https://wa.me/93792665622')}"></div>
                                <div class="field"><label class="field-label" for="wsContactEmail">Contact email</label><input class="input" id="wsContactEmail" type="email" maxlength="120" value="${esc(w.contact_email || '')}"></div>
                                <div class="field"><label class="field-label" for="wsContactPhone">Contact phone</label><input class="input" id="wsContactPhone" type="text" maxlength="40" value="${esc(w.contact_phone || '')}"></div>
                            </div>
                            <div class="field" style="margin-top:12px">
                                <label class="field-label" for="wsWhatsappTemplate">WhatsApp message template (optional)</label>
                                <textarea class="input textarea" id="wsWhatsappTemplate" rows="3" maxlength="1000" placeholder="Hello VISA GUIDE AF, I am interested in {title} (Reference: {reference}). Please provide more information.">${esc(w.whatsapp_message_template || '')}</textarea>
                                <p class="field-hint">Placeholders: <code>{title}</code>, <code>{reference}</code>, <code>{type}</code>. The opportunity title and reference are filled in automatically on each detail page.</p>
                            </div>
                        </div>
                        <div class="settings-section">
                            <h2>Localization</h2>
                            <div class="form-grid-2">
                                <div class="field"><label class="field-label" for="wsDefaultCurrency">Default currency</label><input class="input" id="wsDefaultCurrency" type="text" maxlength="8" value="${esc(w.default_currency || 'AFN')}"></div>
                                <div class="field"><label class="field-label" for="wsDefaultLanguage">Default language</label>
                                    <select class="input select" id="wsDefaultLanguage">
                                        ${[['fa', 'Persian'], ['en', 'English']].map(([v, l]) => `<option value="${v}"${(w.default_language || 'fa') === v ? ' selected' : ''}>${l}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div class="settings-section">
                            <h2>Default registration fees (AFN)</h2>
                            <p>These presets are used when creating new programs. Each visa/scholarship/job can still be configured individually in its management section.</p>
                            <div class="form-grid-2">
                                <div class="field"><label class="field-label" for="wsFeeVisaIndividual">Humanitarian visa — Individual</label><input class="input" id="wsFeeVisaIndividual" type="number" min="0" step="any" value="${esc(fees.visa_individual != null ? fees.visa_individual : 2000)}"></div>
                                <div class="field"><label class="field-label" for="wsFeeVisaFamily">Humanitarian visa — Family</label><input class="input" id="wsFeeVisaFamily" type="number" min="0" step="any" value="${esc(fees.visa_family != null ? fees.visa_family : 2500)}"></div>
                                <div class="field"><label class="field-label" for="wsFeeScholarship">Scholarship registration (per country)</label><input class="input" id="wsFeeScholarship" type="number" min="0" step="any" value="${esc(fees.scholarship != null ? fees.scholarship : 3000)}"></div>
                                <div class="field"><label class="field-label" for="wsFeeJob">Job opportunity registration</label><input class="input" id="wsFeeJob" type="number" min="0" step="any" value="${esc(fees.job != null ? fees.job : 1500)}"></div>
                            </div>
                        </div>
                        <div class="modal-foot" style="border:0;padding:0;margin:0;background:transparent">
                            <button type="submit" class="btn btn-primary" id="wsSaveBtn">${icon('save', 16)} Save settings</button>
                        </div>
                    </form>
                </section>`;
            hydrateIcons(content);
            const form = content.querySelector('#websiteSettingsForm');
            let saving = false;
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                if (saving) return;
                const errorBox = content.querySelector('#websiteSettingsError');
                errorBox.hidden = true;
                const numOrZero = (sel) => { const v = Number(content.querySelector(sel).value); return Number.isFinite(v) && v >= 0 ? v : 0; };
                const value = {
                    site_name: {
                        fa: content.querySelector('[data-site-name="fa"]').value.trim(),
                        ps: (sn && typeof sn === 'object' ? sn.ps : '') || '',
                        en: content.querySelector('[data-site-name="en"]').value.trim(),
                    },
                    whatsapp_number: content.querySelector('#wsWhatsappNumber').value.trim(),
                    whatsapp_link: content.querySelector('#wsWhatsappLink').value.trim(),
                    whatsapp_message_template: content.querySelector('#wsWhatsappTemplate').value.trim(),
                    contact_email: content.querySelector('#wsContactEmail').value.trim(),
                    contact_phone: content.querySelector('#wsContactPhone').value.trim(),
                    default_currency: content.querySelector('#wsDefaultCurrency').value.trim(),
                    default_language: content.querySelector('#wsDefaultLanguage').value,
                    fees: {
                        visa_individual: numOrZero('#wsFeeVisaIndividual'),
                        visa_family: numOrZero('#wsFeeVisaFamily'),
                        scholarship: numOrZero('#wsFeeScholarship'),
                        job: numOrZero('#wsFeeJob'),
                    },
                };
                saving = true;
                const btn = content.querySelector('#wsSaveBtn');
                btn.disabled = true;
                try {
                    const res = await api('/api/admin/settings', { method: 'POST', json: { key: 'website', value } });
                    state.settingsCache = res;
                    toast('Website settings saved.', 'success');
                    renderRoute();
                } catch (error) {
                    if (error.status === 401) return;
                    errorBox.textContent = error.message || 'Settings could not be saved.';
                    errorBox.hidden = false;
                    toast(error.message || 'Settings could not be saved.', 'error');
                } finally {
                    saving = false;
                    if (btn.isConnected) btn.disabled = false;
                }
            });
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Website settings could not be loaded', error.message);
        }
    }

    /* ----------------------- Administrator Management -------------------- */

    async function renderStaffView(token) {
        const content = $('#pageContent');
        content.innerHTML = loadingPanel('Loading administrators…');
        try {
            const data = await api('/api/admin/staff');
            if (token !== state.viewToken) return;
            state.staffView = { items: Array.isArray(data.staff) ? data.staff : [] };
            paintStaffView();
        } catch (error) {
            if (token !== state.viewToken) return;
            content.innerHTML = errorPanelHtml('Administrators could not be loaded', error.message);
        }
    }

    function paintStaffView() {
        const view = state.staffView;
        if (!view) return;
        const content = $('#pageContent');
        content.innerHTML = `
            ${pageHead({
                eyebrow: 'System',
                title: 'Administrator Management',
                subtitle: 'Create and manage administrator and editor accounts. New accounts can sign in with their username and password immediately.',
                actions: `<button type="button" class="btn btn-primary" data-action="new-staff">${icon('plus', 17)} Add Administrator</button>`,
            })}
            <section class="panel panel-table">
                ${view.items.length ? `<div class="table-wrap"><table class="data-table">
                    <thead><tr><th scope="col">Username</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Created</th><th scope="col">Last sign in</th><th scope="col" class="th-actions">Actions</th></tr></thead>
                    <tbody>${view.items.map((u) => `<tr data-staff-row="${esc(u.id)}">
                        <td><strong>${esc(u.username)}</strong></td>
                        <td>${esc(u.email)}</td>
                        <td><span class="role-chip${u.role === 'editor' ? ' role-editor' : ''}">${esc(u.role === 'admin' ? 'Administrator' : 'Editor')}</span></td>
                        <td class="cell-date">${esc(formatDate(u.created_at))}</td>
                        <td class="cell-date">${u.last_sign_in_at ? esc(formatDate(u.last_sign_in_at)) : '—'}</td>
                        <td class="cell-actions"><div class="row-actions">
                            <button type="button" class="icon-btn" data-staff-action="edit" data-id="${esc(u.id)}" title="Edit administrator" aria-label="Edit ${esc(u.username)}">${icon('pencil', 15)}</button>
                            ${state.user && state.user.id === u.id ? '' : `<button type="button" class="icon-btn icon-btn-danger" data-staff-action="delete" data-id="${esc(u.id)}" title="Delete administrator" aria-label="Delete ${esc(u.username)}">${icon('trash', 15)}</button>`}
                        </div></td>
                    </tr>`).join('')}</tbody></table></div>` : `<div class="empty-state"><span class="empty-state-icon">${icon('users', 24)}</span><h3 class="empty-state-title">No administrators found</h3></div>`}
            </section>`;
        hydrateIcons(content);
    }

    function findStaff(id) {
        const view = state.staffView;
        if (!view) return null;
        return view.items.find((u) => String(u.id) === String(id)) || null;
    }

    function openStaffModal(staff) {
        const isEdit = Boolean(staff);
        const modal = openModal(`
            <div class="modal-head">
                <div>
                    <p class="modal-eyebrow">${icon('users', 14)} Administrator Management</p>
                    <h2 id="staffModalTitle">${isEdit ? 'Edit Administrator' : 'Add Administrator'}</h2>
                </div>
                <button type="button" class="icon-btn" data-modal-close aria-label="Close dialog">${icon('x', 18)}</button>
            </div>
            <form id="staffForm" class="modal-form" novalidate autocomplete="off">
                <div class="form-section-error" id="staffFormError" role="alert" hidden></div>
                <div class="field">
                    <label class="field-label" for="staffUsername">Username</label>
                    <input class="input" id="staffUsername" type="text" maxlength="32" autocapitalize="none" spellcheck="false" value="${esc(staff ? staff.username : '')}" placeholder="letters, numbers, dots, dashes or underscores">
                    <p class="field-hint">Sign-in username. The account email becomes &lt;username&gt;@vgaf.local.</p>
                </div>
                <div class="field">
                    <label class="field-label" for="staffPassword">${isEdit ? 'New password (leave blank to keep current)' : 'Password'}</label>
                    <input class="input" id="staffPassword" type="password" maxlength="128" autocomplete="new-password" placeholder="${isEdit ? 'Leave blank to keep the current password' : 'At least 8 characters'}">
                </div>
                <div class="field">
                    <label class="field-label" for="staffRole">Role</label>
                    <select class="input select" id="staffRole">
                        <option value="admin"${staff && staff.role === 'admin' ? ' selected' : ''}>Administrator (full access)</option>
                        <option value="editor"${!staff || staff.role === 'editor' ? ' selected' : ''}>Editor (content only)</option>
                    </select>
                </div>
                <div class="modal-foot">
                    <button type="button" class="btn btn-outline" data-modal-close>Cancel</button>
                    <button type="submit" class="btn btn-primary" id="staffSaveBtn">${icon('save', 16)} ${isEdit ? 'Save changes' : 'Create account'}</button>
                </div>
            </form>`, { className: 'modal', labelledBy: 'staffModalTitle' });
        if (!modal) return;
        const form = modal.querySelector('#staffForm');
        const errorBox = modal.querySelector('#staffFormError');
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            errorBox.hidden = true;
            const username = modal.querySelector('#staffUsername').value.trim();
            const password = modal.querySelector('#staffPassword').value;
            const role = modal.querySelector('#staffRole').value;
            if (!isEdit && password.length < 8) {
                errorBox.textContent = 'Password must be at least 8 characters.';
                errorBox.hidden = false;
                return;
            }
            const btn = modal.querySelector('#staffSaveBtn');
            btn.disabled = true;
            try {
                await api('/api/admin/staff', {
                    method: 'POST',
                    json: { id: isEdit ? staff.id : null, username, password, role },
                });
                closeModal();
                toast(isEdit ? 'Administrator updated.' : 'Administrator created.', 'success');
                renderRoute();
            } catch (error) {
                if (error.status === 401) return;
                errorBox.textContent = error.message || 'The administrator could not be saved.';
                errorBox.hidden = false;
                toast(error.message || 'The administrator could not be saved.', 'error');
            } finally {
                if (btn.isConnected) btn.disabled = false;
            }
        });
        hydrateIcons(modal);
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

        const itemCopyEl = target.closest('[data-item-copy-link]');
        if (itemCopyEl) {
            event.preventDefault();
            copyToClipboard(itemCopyEl.dataset.itemCopyLink || '', 'Permanent public link copied.');
            return;
        }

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
            if (action === 'new-item') {
                openItemModal(actionEl.dataset.kind, null).catch((error) => toast((error && error.message) || 'The item form could not be opened.', 'error'));
                return;
            }
            if (action === 'import-pdf') {
                openPdfImportModal(actionEl.dataset.kind).catch((error) => toast((error && error.message) || 'The PDF import dialog could not be opened.', 'error'));
                return;
            }
            if (action === 'import-news-pdf') {
                openNewsPdfImportModal().catch((error) => toast((error && error.message) || 'The PDF import dialog could not be opened.', 'error'));
                return;
            }
            if (action === 'export-applications') { exportApplicationsCsv(); return; }
            if (action === 'export-customers') { exportCustomersCsv(); return; }
            if (action === 'refresh-items' || action === 'refresh-applications' || action === 'refresh-messages' || action === 'refresh-customers') { renderRoute(); return; }
            if (action === 'clear-item-filters') {
                if (state.itemsView) { state.itemsView.search = ''; state.itemsView.status = ''; paintItemsView(); }
                return;
            }
            if (action === 'new-staff') { openStaffModal(null); return; }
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
            if (action === 'copy') copyImageUrl(imageActionEl.dataset.url || '');
            else if (action === 'replace') handleLibraryReplace(filename, imageActionEl);
            else if (action === 'delete') {
                handleLibraryDelete(filename).catch((error) => toast((error && error.message) || 'The image could not be deleted.', 'error'));
            }
            return;
        }

        const itemActionEl = target.closest('[data-item-action]');
        if (itemActionEl) {
            const id = Number(itemActionEl.dataset.id);
            const item = findLoadedItem(id);
            const action = itemActionEl.dataset.itemAction;
            if (!item) return;
            if (action === 'edit') {
                openItemModal(item.kind, item).catch((error) => toast((error && error.message) || 'The item form could not be opened.', 'error'));
            } else if (action === 'preview') {
                openItemPreviewModal(item.kind, item.data || {}, item);
            } else if (action === 'copy-link') {
                copyToClipboard(itemPublicUrl(item.kind, item.id), 'Permanent public link copied.');
            } else if (action === 'open-page') {
                window.open(itemPublicPath(item.kind, item.id), '_blank', 'noopener');
            } else if (action === 'duplicate') {
                const copy = JSON.parse(JSON.stringify(item.data || {}));
                copy.featured = false;
                openItemModal(item.kind, null, copy).then(() => toast('Duplicated as a new draft. Review the fields and save.', 'info')).catch((error) => toast((error && error.message) || 'The item form could not be opened.', 'error'));
            } else if (action === 'publish' || action === 'unpublish' || action === 'archive') {
                const next = action === 'publish' ? 'published' : action === 'unpublish' ? 'draft' : 'archived';
                api(`/api/admin/items/${item.id}/status`, { method: 'POST', json: { status: next } })
                    .then((res) => {
                        toast(action === 'publish' ? 'Item published online.' : action === 'unpublish' ? 'Item moved to draft.' : 'Item archived.', 'success');
                        renderRoute();
                        if (action === 'publish') openItemPublishedModal((res && res.item) || Object.assign({}, item, { status: next }));
                    })
                    .catch((error) => { if (error.status !== 401) toast(error.message || 'The status could not be updated.', 'error'); });
            } else if (action === 'delete') {
                if (!isAdmin()) { toast('Only administrators can delete items.', 'error'); return; }
                const meta = ITEM_KIND_META[item.kind];
                confirmDialog({
                    title: `Delete ${meta ? meta.singular : 'item'}?`,
                    message: `“${itemDisplayTitle(item)}” will be removed permanently. This cannot be undone.`,
                    confirmLabel: 'Delete',
                    cancelLabel: 'Cancel',
                    danger: true,
                    icon: 'trash',
                }).then(async (ok) => {
                    if (!ok) return;
                    try {
                        await api(`/api/admin/items/${item.id}`, { method: 'DELETE' });
                        toast('Item deleted.', 'success');
                        renderRoute();
                    } catch (error) {
                        if (error.status !== 401) toast(error.message || 'The item could not be deleted.', 'error');
                    }
                });
            }
            return;
        }

        const txActionEl = target.closest('[data-tx-action]');
        if (txActionEl) {
            const tx = findLoadedTransaction(Number(txActionEl.dataset.id));
            if (tx && txActionEl.dataset.txAction === 'view') openPaymentTxModal(tx);
            return;
        }

        const customerActionEl = target.closest('[data-customer-action]');
        if (customerActionEl) {
            const id = Number(customerActionEl.dataset.id);
            const customer = findLoadedCustomer(id);
            if (!customer) return;
            if (customerActionEl.dataset.customerAction === 'delete') {
                confirmDialog({
                    title: 'Delete this customer?',
                    message: `Customer ${customer.first_name} ${customer.last_name} (${customer.email}) will be removed permanently. This cannot be undone.`,
                    confirmLabel: 'Delete customer',
                    cancelLabel: 'Cancel',
                    danger: true,
                    icon: 'trash',
                }).then(async (ok) => {
                    if (!ok) return;
                    try {
                        await api(`/api/admin/customers/${customer.id}`, { method: 'DELETE' });
                        toast('Customer deleted.', 'success');
                        renderRoute();
                    } catch (error) {
                        if (error.status !== 401) toast(error.message || 'The customer could not be deleted.', 'error');
                    }
                });
            }
            return;
        }

        const messageActionEl = target.closest('[data-message-action]');
        if (messageActionEl) {
            const id = Number(messageActionEl.dataset.id);
            const msg = findLoadedMessage(id);
            if (!msg) return;
            if (messageActionEl.dataset.messageAction === 'view') {
                openMessageModal(msg);
            } else if (messageActionEl.dataset.messageAction === 'delete') {
                confirmDialog({
                    title: 'Delete this contact message?',
                    message: `Message ${msg.reference} from ${msg.full_name} will be removed permanently. This cannot be undone.`,
                    confirmLabel: 'Delete message',
                    cancelLabel: 'Cancel',
                    danger: true,
                    icon: 'trash',
                }).then(async (ok) => {
                    if (!ok) return;
                    try {
                        await api(`/api/admin/contact-messages/${msg.id}`, { method: 'DELETE' });
                        toast('Contact message deleted.', 'success');
                        renderRoute();
                    } catch (error) {
                        if (error.status !== 401) toast(error.message || 'The message could not be deleted.', 'error');
                    }
                });
            }
            return;
        }

        const appActionEl = target.closest('[data-app-action]');
        if (appActionEl) {
            const id = Number(appActionEl.dataset.id);
            const app = findLoadedApplication(id);
            if (!app) return;
            if (appActionEl.dataset.appAction === 'view') {
                openApplicationModal(app);
            } else if (appActionEl.dataset.appAction === 'delete') {
                confirmDialog({
                    title: 'Delete this application?',
                    message: `Application ${app.reference} from ${app.full_name} will be removed permanently. This cannot be undone.`,
                    confirmLabel: 'Delete application',
                    cancelLabel: 'Cancel',
                    danger: true,
                    icon: 'trash',
                }).then(async (ok) => {
                    if (!ok) return;
                    try {
                        await api(`/api/admin/applications/${app.id}`, { method: 'DELETE' });
                        toast('Application deleted.', 'success');
                        renderRoute();
                    } catch (error) {
                        if (error.status !== 401) toast(error.message || 'The application could not be deleted.', 'error');
                    }
                });
            }
            return;
        }

        const staffActionEl = target.closest('[data-staff-action]');
        if (staffActionEl) {
            const staff = findStaff(staffActionEl.dataset.id);
            if (!staff) return;
            if (staffActionEl.dataset.staffAction === 'edit') {
                openStaffModal(staff);
            } else if (staffActionEl.dataset.staffAction === 'delete') {
                confirmDialog({
                    title: 'Delete this administrator?',
                    message: `“${staff.username}” will no longer be able to sign in to the admin panel. This cannot be undone.`,
                    confirmLabel: 'Delete administrator',
                    cancelLabel: 'Cancel',
                    danger: true,
                    icon: 'trash',
                }).then(async (ok) => {
                    if (!ok) return;
                    try {
                        await api(`/api/admin/staff/${encodeURIComponent(staff.id)}`, { method: 'DELETE' });
                        toast('Administrator deleted.', 'success');
                        renderRoute();
                    } catch (error) {
                        if (error.status !== 401) toast(error.message || 'The administrator could not be deleted.', 'error');
                    }
                });
            }
            return;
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
