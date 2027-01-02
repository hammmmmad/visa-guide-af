'use strict';

/* ==========================================================================
   VISA GUIDE AF — Interior Experience Layer runtime
   Enhances every inner page (body.vgaf-app) + the legacy services page
   (.xpp-legacy) with:
   - decorative route artwork inside the page hero
   - a trilingual cross-site experience band at the end of <main>
   - language synchronisation via vgaf:langchange
   - IntersectionObserver reveal for .xpp-reveal elements
   No dependency on app.js internals; safe to load on any page.
   ========================================================================== */
(function () {
    var doc = document;
    var body = doc.body;
    if (!body) return;

    var isLegacy = body.classList.contains('xpp-legacy');
    var isApp = body.classList.contains('vgaf-app');
    if (!isLegacy && !isApp) return;

    var SUPPORTED = ['fa', 'ps', 'en'];

    /* ----------------------------------------------------------------------
       Copy (Dari / Pashto / English)
       ---------------------------------------------------------------------- */
    var CTA_COPY = {
        fa: {
            eyebrow: 'قدم بعدی شما',
            title: 'آماده‌اید مسیر مهاجرت خود را شروع کنید؟',
            text: 'تیم VISA GUIDE AF در هر مرحله — از ارزیابی اولیه تا تکمیل درخواست — همراه شماست. همین حالا اولین قدم را بردارید.',
            visa: 'ویزای بشردوستانه',
            services: 'مشاهده همه خدمات',
            help: 'مشاوره رایگان'
        },
        ps: {
            eyebrow: 'ستاسو بلنه ګام',
            title: 'د مهاجرت لارې پیل ته چمتو یاست؟',
            text: 'د VISA GUIDE AF ټیم په هر پړاو کې — له لومړني ارزونې څخه تر غوښتنلیک بشپړولو پورې — ستاسو ملګری دی. همدا اوس لومړی ګام پورته کړئ.',
            visa: 'بشردوستانه ویزه',
            services: 'ټول خدمتونه وګورئ',
            help: 'وړیا مشوره'
        },
        en: {
            eyebrow: 'Your next step',
            title: 'Ready to start your migration journey?',
            text: 'The VISA GUIDE AF team stands beside you at every stage — from the first eligibility check to a complete application. Take the first step today.',
            visa: 'Humanitarian Visa',
            services: 'Browse all services',
            help: 'Free Consultation'
        }
    };

    /* ----------------------------------------------------------------------
       Helpers
       ---------------------------------------------------------------------- */
    function cleanPath() {
        var p = String(window.location.pathname || '/');
        p = p.replace(/\/index(?:\.html)?$/i, '/');
        p = p.replace(/\.html$/i, '');
        p = p.replace(/\/+$/, '') || '/';
        return p;
    }

    function readLang() {
        // app.js (and the patched services script) keep <html lang> in sync with the active language.
        var attr = String(doc.documentElement.lang || '').toLowerCase().slice(0, 2);
        if (SUPPORTED.indexOf(attr) !== -1) return attr;
        return readStoredLang() || 'fa';
    }

    function readStoredLang() {
        try {
            var stored = localStorage.getItem('vgaf-lang');
            if (stored && SUPPORTED.indexOf(stored) !== -1) return stored;
        } catch (e) { /* storage blocked */ }
        return '';
    }

    var activeLang = readLang();
    var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    /* ----------------------------------------------------------------------
       Decorative hero artwork
       ---------------------------------------------------------------------- */
    var HERO_ART_SVG =
        '<svg viewBox="0 0 460 320" preserveAspectRatio="xMidYMid meet" focusable="false">' +
            '<circle class="xpp-ha-ring" cx="308" cy="146" r="124"/>' +
            '<circle class="xpp-ha-ring xpp-ha-ring--dash" cx="308" cy="146" r="94"/>' +
            '<circle class="xpp-ha-ring" cx="308" cy="146" r="62"/>' +
            '<ellipse class="xpp-ha-ring" cx="308" cy="146" rx="124" ry="46"/>' +
            '<ellipse class="xpp-ha-ring" cx="308" cy="146" rx="54" ry="124"/>' +
            '<path class="xpp-ha-line" d="M18 262 C 96 236 118 188 180 168"/>' +
            '<path class="xpp-ha-line xpp-ha-line--soft" d="M96 296 C 150 280 156 236 208 220"/>' +
            '<path class="xpp-ha-line xpp-ha-line--soft" d="M352 292 C 330 252 344 224 372 208"/>' +
            '<path class="xpp-ha-route" d="M52 256 C 128 262 168 168 252 130 C 318 100 356 96 404 62"/>' +
            '<circle class="xpp-ha-dot xpp-ha-dot--gold" cx="52" cy="256" r="7"/>' +
            '<circle class="xpp-ha-dot" cx="404" cy="62" r="5.5"/>' +
            '<circle class="xpp-ha-dot" cx="308" cy="146" r="4" opacity="0.5"/>' +
            '<circle class="xpp-ha-dot" cx="180" cy="168" r="3" opacity="0.35"/>' +
            '<g class="xpp-ha-plane" transform="translate(396 68) rotate(-34) scale(0.9)">' +
                '<path d="M20 0 L3 5 L-4 18 L-9 18 L-3 5 L-16 7 L-21 13 L-24 13 L-20 0 L-24 -13 L-21 -13 L-16 -7 L-3 -5 L-9 -18 L-4 -18 L3 -5 Z"/>' +
            '</g>' +
        '</svg>';

    function heroHost() {
        if (isLegacy) return doc.querySelector('.xpp-legacy .hero') || doc.querySelector('.hero');
        return doc.querySelector('main .vgaf-page-head') || doc.querySelector('.vgaf-page-head');
    }

    function injectHeroArt() {
        if (cleanPath() === '/ai') return;
        var host = heroHost();
        if (!host || host.querySelector('.xpp-hero-art')) return;
        var art = doc.createElement('div');
        art.className = 'xpp-hero-art';
        art.setAttribute('aria-hidden', 'true');
        art.innerHTML = HERO_ART_SVG;
        host.appendChild(art);
    }

    /* ----------------------------------------------------------------------
       Cross-site experience band
       ---------------------------------------------------------------------- */
    var CTA_ART_SVG =
        '<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid meet" focusable="false">' +
            '<circle class="xpp-c-globe" cx="150" cy="150" r="118"/>' +
            '<ellipse class="xpp-c-line" cx="150" cy="150" rx="118" ry="48"/>' +
            '<ellipse class="xpp-c-line" cx="150" cy="150" rx="52" ry="118"/>' +
            '<ellipse class="xpp-c-line xpp-c-line--soft" cx="150" cy="150" rx="24" ry="118"/>' +
            '<ellipse class="xpp-c-line xpp-c-line--soft" cx="150" cy="150" rx="118" ry="24"/>' +
            '<path class="xpp-c-line" d="M56 92 C 116 120 190 118 244 88"/>' +
            '<path class="xpp-c-line xpp-c-line--soft" d="M58 208 C 118 184 190 186 242 212"/>' +
            '<path class="xpp-c-route" d="M84 198 C 122 182 148 146 196 112 C 208 104 214 100 222 96"/>' +
            '<circle class="xpp-c-dot xpp-c-dot--gold" cx="84" cy="198" r="7"/>' +
            '<circle class="xpp-c-dot" cx="222" cy="96" r="5.5"/>' +
            '<circle class="xpp-c-dot" cx="196" cy="112" r="3" opacity="0.55"/>' +
            '<g class="xpp-c-plane" transform="translate(214 100) rotate(-40) scale(0.82)">' +
                '<path d="M20 0 L3 5 L-4 18 L-9 18 L-3 5 L-16 7 L-21 13 L-24 13 L-20 0 L-24 -13 L-21 -13 L-16 -7 L-3 -5 L-9 -18 L-4 -18 L3 -5 Z"/>' +
            '</g>' +
        '</svg>';

    var ICON_ARROW =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>' +
        '</svg>';
    var ICON_CHAT =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a9 9 0 0 1 9-9h1a8 8 0 0 1 8 8Z"/>' +
            '<path d="M8.5 11h7"/><path d="M8.5 15h4"/>' +
        '</svg>';

    function skipCta() {
        var path = cleanPath();
        return path === '/cart' || path === '/payment-result' || path === '/ai';
    }

    function ctaCopy(lang) {
        return CTA_COPY[SUPPORTED.indexOf(lang) !== -1 ? lang : 'fa'];
    }

    function ctaInner(lang) {
        var c = ctaCopy(lang);
        var onVisa = cleanPath() === '/humanitarian-visa';
        var primaryHref = onVisa ? '/categories' : '/humanitarian-visa';
        var primaryLabel = onVisa ? c.services : c.visa;
        return (
            '<div class="xpp-cta__copy">' +
                '<span class="xpp-cta__eyebrow">' + c.eyebrow + '</span>' +
                '<h2 class="xpp-cta__title" id="xppCtaTitle">' + c.title + '</h2>' +
                '<p class="xpp-cta__text">' + c.text + '</p>' +
                '<div class="xpp-cta__actions">' +
                    '<a class="xpp-cta__btn xpp-cta__btn--primary" href="' + primaryHref + '">' +
                        '<span>' + primaryLabel + '</span>' + ICON_ARROW +
                    '</a>' +
                    '<a class="xpp-cta__btn xpp-cta__btn--ghost" href="/contact">' +
                        ICON_CHAT + '<span>' + c.help + '</span>' +
                    '</a>' +
                '</div>' +
            '</div>' +
            '<div class="xpp-cta__art" aria-hidden="true">' + CTA_ART_SVG + '</div>'
        );
    }

    var revealObserver = null;

    function observeReveal(el) {
        if (!el) return;
        if (reduceMotion || !('IntersectionObserver' in window)) {
            el.classList.add('is-in');
            return;
        }
        if (!revealObserver) {
            revealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-in');
                    revealObserver.unobserve(entry.target);
                });
            }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
        }
        // If it is already on screen at mount, show it without waiting for scroll.
        var rect = el.getBoundingClientRect();
        var vh = window.innerHeight || doc.documentElement.clientHeight || 800;
        if (rect.top < vh * 0.96 && rect.bottom > 0) {
            el.classList.add('is-in');
        }
        revealObserver.observe(el);
    }

    function initReveals() {
        doc.querySelectorAll('.xpp-reveal:not(.xpp-cta)').forEach(function (el) {
            observeReveal(el);
        });
    }

    function mountCta(lang) {
        if (skipCta()) return;
        var main = doc.querySelector('main.vgaf-main') || doc.querySelector('main');
        if (!main) return;
        var band = main.querySelector('.xpp-cta');
        if (!band) {
            band = doc.createElement('section');
            band.className = 'xpp-cta xpp-reveal';
            band.setAttribute('aria-labelledby', 'xppCtaTitle');
            main.appendChild(band);
            band.innerHTML = ctaInner(lang);
            observeReveal(band);
        } else {
            band.innerHTML = ctaInner(lang);
        }
    }

    /* ----------------------------------------------------------------------
       Boot + language sync
       ---------------------------------------------------------------------- */
    injectHeroArt();
    mountCta(activeLang);
    initReveals();

    window.addEventListener('vgaf:langchange', function (event) {
        var next = event && event.detail && event.detail.lang;
        activeLang = SUPPORTED.indexOf(next) !== -1 ? next : readLang();
        mountCta(activeLang);
    });

    window.VGAFPages = {
        refresh: function () {
            injectHeroArt();
            mountCta(activeLang);
            initReveals();
        }
    };
})();
