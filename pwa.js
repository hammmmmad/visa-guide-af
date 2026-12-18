'use strict';

/* ==========================================================================
   Visa Guide AF — PWA install bar + service worker registration
   - Animated install bar appears once per session for 30 seconds.
   - Android/Chrome uses the native install prompt when available.
   - iOS Safari and other browsers show step-by-step install instructions.
   ========================================================================== */

(function () {
    var PWA_TEXT = {
        fa: {
            bannerTitle: 'نصب اپلیکیشن ویزا گاید اف',
            bannerDesc: 'دسترسی سریع‌تر و آسان‌تر به فرصت‌ها و خدمات',
            install: 'نصب اپلیکیشن',
            close: 'بستن',
            helpTitle: 'نصب اپلیکیشن ویزا گاید اف',
            helpSubtitle: 'برای نصب روی گوشی یا کمپیوتر، مراحل زیر را دنبال کنید:',
            helpClose: 'متوجه شدم',
            iosSteps: ['روی دکمه اشتراک‌گذاری (Share) در پایین مرورگر Safari بزنید.', 'گزینه «Add to Home Screen» را انتخاب کنید.', 'روی «Add» بزنید تا آیکون اپ در صفحه اصلی گوشی قرار گیرد.'],
            androidSteps: ['روی منوی سه‌نقطه مرورگر بزنید.', 'گزینه «Install app» یا «Add to Home screen» را انتخاب کنید.', 'روی «Install» بزنید تا اپلیکیشن نصب شود.'],
            otherSteps: ['روی آیکون نصب در نوار آدرس مرورگر بزنید یا از منوی مرورگر گزینه «Install app» را انتخاب کنید.', 'برای تکمیل نصب روی «Install» بزنید.']
        },
        ps: {
            bannerTitle: 'د Visa Guide AF اپلیکیشن نصب کړئ',
            bannerDesc: 'فرصتونو او خدماتو ته ژر او اسانه لاسرسی',
            install: 'اپلیکیشن نصب کړئ',
            close: 'بندول',
            helpTitle: 'د Visa Guide AF اپلیکیشن نصب کړئ',
            helpSubtitle: 'د نصب لپاره لاندې مرحلې تعقیب کړئ:',
            helpClose: 'پوه شدم',
            iosSteps: ['د Safari مرورگر په لاندې برخه کې د شریکولو (Share) تڼۍ باندې کلیک وکړئ.', 'د «Add to Home Screen» انتخاب وټاکئ.', 'د «Add» تڼۍ باندې کلیک وکړئ ترڅو د اپلیکیشن آیکون ستاسو په اصلي پاڼه کې ځای پرځای شي.'],
            androidSteps: ['د مرورگر د درې نقطو مینو باندې کلیک وکړئ.', 'د «Install app» یا «Add to Home screen» اختیار وټاکئ.', 'د «Install» تڼۍ باندې کلیک وکړئ.'],
            otherSteps: ['د مرورگر د آدرس بار کې د نصب آیکون باندې کلیک وکړئ یا د مرورگر له مینو څخه د Install app اختیار وټاکئ.', 'د نصب تأیید لپاره «Install» باندې کلیک وکړئ.']
        },
        en: {
            bannerTitle: 'Install the Visa Guide AF app',
            bannerDesc: 'Faster, easier access to opportunities and services',
            install: 'Install app',
            close: 'Close',
            helpTitle: 'Install the Visa Guide AF app',
            helpSubtitle: 'Follow these steps to install it on your phone or computer:',
            helpClose: 'Got it',
            iosSteps: ['Tap the Share button in Safari.', 'Choose “Add to Home Screen”.', 'Tap “Add” to place the app icon on your home screen.'],
            androidSteps: ['Tap the three-dot menu in your browser.', 'Choose “Install app” or “Add to Home screen”.', 'Tap “Install” to install the app.'],
            otherSteps: ['Click the install icon in the browser address bar or choose “Install app” from the browser menu.', 'Click “Install” to confirm.']
        }
    };
    var deferredInstallPrompt = null;
    var installBanner = null;
    var installBannerTimer = null;
    var installHelpLayer = null;

    var ICON_DOWNLOAD = '<svg class="vgaf-icon" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></svg>';
    var ICON_X = '<svg class="vgaf-icon" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
        });
    }
    function getLang() {
        try {
            var saved = window.localStorage.getItem('vgaf-lang');
            if (saved === 'fa' || saved === 'ps' || saved === 'en') return saved;
        } catch (e) { /* ignore */ }
        var docLang = document.documentElement.getAttribute('lang');
        return (docLang === 'ps' || docLang === 'en') ? docLang : (docLang === 'fa' ? 'fa' : 'fa');
    }
    function pwaT() {
        var lang = getLang();
        return PWA_TEXT[lang] || PWA_TEXT.fa;
    }
    function isStandaloneMode() {
        try {
            if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
        } catch (e) { /* ignore */ }
        return window.navigator.standalone === true;
    }
    function isIOSDevice() {
        var ua = navigator.userAgent || '';
        return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    }
    function updateInstallBannerText() {
        if (!installBanner || !installBanner.isConnected) return;
        var t = pwaT();
        installBanner.setAttribute('aria-label', t.bannerTitle);
        var title = installBanner.querySelector('#vgafInstallTitle');
        var desc = installBanner.querySelector('#vgafInstallDesc');
        var action = installBanner.querySelector('#vgafInstallAction');
        var closeBtn = installBanner.querySelector('#vgafInstallClose');
        if (title) title.textContent = t.bannerTitle;
        if (desc) desc.textContent = t.bannerDesc;
        if (action) action.innerHTML = ICON_DOWNLOAD + '<span>' + esc(t.install) + '</span>';
        if (closeBtn) closeBtn.setAttribute('aria-label', t.close);
    }
    function hideInstallBanner(immediate) {
        if (!installBanner) return;
        if (installBannerTimer) { clearTimeout(installBannerTimer); installBannerTimer = null; }
        var bar = installBanner;
        installBanner = null;
        if (immediate) { bar.remove(); return; }
        bar.classList.remove('is-visible');
        bar.classList.add('is-leaving');
        setTimeout(function () { if (bar.isConnected) bar.remove(); }, 420);
    }
    function isHelpLayerOpen() { return Boolean(installHelpLayer && installHelpLayer.isConnected); }
    function openInstallHelp() {
        if (installHelpLayer) return;
        var t = pwaT();
        var ua = navigator.userAgent || '';
        var steps = isIOSDevice() ? t.iosSteps : (/android/i.test(ua) ? t.androidSteps : t.otherSteps);
        var layer = document.createElement('div');
        layer.className = 'vgaf-install-help-backdrop';
        layer.innerHTML = '<div class="vgaf-install-help" role="dialog" aria-modal="true" aria-labelledby="vgafInstallHelpTitle">' +
            '<div class="vgaf-install-help-head"><span class="vgaf-install-help-icon"><img src="/icons/icon-192.png" alt="Visa Guide AF"></span>' +
                '<div><h3 id="vgafInstallHelpTitle">' + esc(t.helpTitle) + '</h3><p>' + esc(t.helpSubtitle) + '</p></div></div>' +
            '<ol class="vgaf-install-help-steps">' + steps.map(function (step, i) { return '<li><b>' + (i + 1) + '</b><span>' + esc(step) + '</span></li>'; }).join('') + '</ol>' +
            '<button type="button" class="vgaf-install-help-close" data-install-help-close>' + esc(t.helpClose) + '</button></div>';
        function close() {
            layer.remove();
            installHelpLayer = null;
            document.removeEventListener('keydown', onKey);
        }
        function onKey(event) { if (event.key === 'Escape') close(); }
        layer.addEventListener('click', function (event) {
            if (event.target === layer || event.target.closest('[data-install-help-close]')) close();
        });
        document.addEventListener('keydown', onKey);
        document.body.appendChild(layer);
        installHelpLayer = layer;
        var closeBtn = layer.querySelector('[data-install-help-close]');
        if (closeBtn) closeBtn.focus();
    }
    async function handleInstallClick() {
        if (deferredInstallPrompt) {
            var promptEvent = deferredInstallPrompt;
            deferredInstallPrompt = null;
            try {
                promptEvent.prompt();
                var choice = await promptEvent.userChoice;
                hideInstallBanner();
                return choice;
            } catch (e) { /* fall through to instructions */ }
        }
        openInstallHelp();
    }
    function showInstallBanner() {
        if (installBanner || isStandaloneMode() || isHelpLayerOpen() || !document.body) return;
        var seen = false, installed = false;
        try { seen = window.sessionStorage.getItem('vgaf_pwa_banner_seen') === '1'; } catch (e) { /* ignore */ }
        try { installed = window.localStorage.getItem('vgaf_pwa_installed') === '1'; } catch (e) { /* ignore */ }
        if (seen || installed) return;
        try { window.sessionStorage.setItem('vgaf_pwa_banner_seen', '1'); } catch (e) { /* ignore */ }
        var bar = document.createElement('div');
        bar.className = 'vgaf-install-bar';
        bar.id = 'vgafInstallBar';
        bar.setAttribute('role', 'region');
        bar.innerHTML = '<span class="vgaf-install-icon"><img src="/icons/icon-192.png" alt="Visa Guide AF"></span>' +
            '<span class="vgaf-install-copy"><strong id="vgafInstallTitle"></strong><span id="vgafInstallDesc"></span></span>' +
            '<button type="button" class="vgaf-install-action" id="vgafInstallAction"></button>' +
            '<button type="button" class="vgaf-install-close" id="vgafInstallClose">' + ICON_X + '</button>' +
            '<span class="vgaf-install-progress" aria-hidden="true"><span></span></span>';
        document.body.appendChild(bar);
        installBanner = bar;
        updateInstallBannerText();
        var progress = bar.querySelector('.vgaf-install-progress span');
        if (progress) { progress.style.animation = 'none'; void progress.offsetWidth; progress.style.animation = ''; }
        requestAnimationFrame(function () { bar.classList.add('is-visible'); });
        bar.querySelector('#vgafInstallAction').addEventListener('click', handleInstallClick);
        bar.querySelector('#vgafInstallClose').addEventListener('click', function () { hideInstallBanner(); });
        installBannerTimer = setTimeout(function () { hideInstallBanner(); }, 30000);
    }
    function scheduleInstallBanner() {
        if (isStandaloneMode()) return;
        setTimeout(function () { if (document.body) showInstallBanner(); }, 1400);
    }
    function registerServiceWorker() {
        if (!('serviceWorker' in navigator)) return;
        if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
        });
    }
    function start() {
        registerServiceWorker();
        scheduleInstallBanner();
        window.addEventListener('vgaf:langchange', updateInstallBannerText);
        try {
            var observer = new MutationObserver(function () { updateInstallBannerText(); });
            observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
        } catch (e) { /* ignore */ }
    }

    window.addEventListener('beforeinstallprompt', function (event) {
        try { event.preventDefault(); } catch (e) { /* ignore */ }
        deferredInstallPrompt = event;
    });
    window.addEventListener('appinstalled', function () {
        try { window.localStorage.setItem('vgaf_pwa_installed', '1'); } catch (e) { /* ignore */ }
        hideInstallBanner();
        if (installHelpLayer) { installHelpLayer.remove(); installHelpLayer = null; }
    });

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();
