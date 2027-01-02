'use strict';

/* ==========================================================================
   VISA GUIDE AF — Cinematic Motion System (enhancement layer)
   Requires: /vendor/gsap.min.js, /vendor/ScrollTrigger.min.js, /vendor/lenis.min.js
   - Lenis smooth scrolling synced to GSAP ScrollTrigger
   - Scroll progress rail, top-bar & bottom-nav scroll states
   - Apple-style page transitions (cross-page curtain + content intro)
   - Scroll-triggered reveals for static and dynamically rendered content
   - 3D pointer tilt + glare on cards, magnetic CTAs, hero constellation globe
   - Fully disabled for prefers-reduced-motion; preserves all existing behavior
   ========================================================================== */

(function () {
    var doc = document;
    var root = doc.documentElement;

    /* ------------------------------ Feature flags ------------------------- */
    var reduceMotion = false;
    var finePointer = false;
    try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignore */ }
    try { finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { /* ignore */ }

    if (reduceMotion) {
        root.classList.add('motion-reduced');
        return;
    }

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    var Lenis = window.Lenis;
    if (!gsap || !ScrollTrigger || !Lenis) {
        // Enhancement layer is optional: the site remains fully functional.
        return;
    }

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    root.classList.add('motion-anim');

    /* --------------------------------- DOM UI ----------------------------- */
    var main = doc.querySelector('main');

    var grain = doc.createElement('div');
    grain.className = 'motion-grain';
    grain.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(grain);

    var progressEl = doc.createElement('div');
    progressEl.className = 'motion-progress';
    progressEl.setAttribute('aria-hidden', 'true');
    var progressBar = doc.createElement('div');
    progressBar.className = 'motion-progress__bar';
    progressEl.appendChild(progressBar);
    doc.body.appendChild(progressEl);

    var transition = doc.createElement('div');
    transition.className = 'motion-transition';
    transition.setAttribute('aria-hidden', 'true');
    var transitionPanel = doc.createElement('div');
    transitionPanel.className = 'motion-transition__panel';
    var transitionMark = doc.createElement('div');
    transitionMark.className = 'motion-transition__mark';
    var markImg = doc.createElement('img');
    markImg.src = '/images/logo.png';
    markImg.alt = '';
    var markText = doc.createElement('span');
    markText.textContent = 'VISA GUIDE AF';
    transitionMark.appendChild(markImg);
    transitionMark.appendChild(markText);
    transitionPanel.appendChild(transitionMark);
    transition.appendChild(transitionPanel);
    doc.body.appendChild(transition);
    gsap.set(transitionPanel, { yPercent: 100 });
    gsap.set(transitionMark, { autoAlpha: 0 });

    /* ------------------------------- Smooth scroll ------------------------ */
    var lenis = null;
    try {
        lenis = new Lenis({
            lerp: 0.1,
            smoothWheel: true,
            syncTouch: false,
            wheelMultiplier: 0.95,
            touchMultiplier: 1.1,
            anchors: false
        });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (time) {
            lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
    } catch (e) {
        lenis = null;
    }

    window.VGAFMotion = {
        gsap: gsap,
        ScrollTrigger: ScrollTrigger,
        lenis: lenis,
        reduceMotion: false
    };

    /* --------------------------- Scroll progress / UI --------------------- */
    var lastY = 0;
    var scrollUiRaf = 0;

    function currentScrollY() {
        if (lenis && typeof lenis.scroll === 'number') return lenis.scroll;
        return window.scrollY || window.pageYOffset || 0;
    }

    function updateScrollUI() {
        var y = Math.max(0, currentScrollY());
        var max = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight);
        var ratio = Math.min(1, Math.max(0, y / max));
        progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        progressEl.classList.toggle('is-active', y > 8);
        doc.body.classList.toggle('motion-scrolled', y > 24);

        if (y > 140 && y > lastY + 2) doc.body.classList.add('motion-nav-compact');
        else if (y <= 140 || y < lastY - 2) doc.body.classList.remove('motion-nav-compact');
        lastY = y;
    }

    function scheduleScrollUI() {
        if (scrollUiRaf) return;
        scrollUiRaf = requestAnimationFrame(function () {
            scrollUiRaf = 0;
            updateScrollUI();
        });
    }

    if (lenis) lenis.on('scroll', scheduleScrollUI);
    window.addEventListener('scroll', scheduleScrollUI, { passive: true });
    window.addEventListener('resize', scheduleScrollUI, { passive: true });
    updateScrollUI();

    /* ------------------------------ Glare helper -------------------------- */
    function ensureGlare(el) {
        for (var i = 0; i < el.children.length; i += 1) {
            if (el.children[i].classList && el.children[i].classList.contains('motion-glare')) return;
        }
        var glare = doc.createElement('span');
        glare.className = 'motion-glare';
        glare.setAttribute('aria-hidden', 'true');
        el.appendChild(glare);
    }

    /* ------------------------------ Reveal engine ------------------------- */
    var REVEAL_SELECTOR = [
        '.home-services-head',
        '.news-section-head',
        '.section-header',
        '.vgaf-section-head',
        '.vgaf-detail-hero',
        '.opp-hero',
        '.vgaf-guide-hero',
        '.vgaf-about-hero',
        '.vgaf-about-card',
        '.vgaf-about-cta',
        '.vgaf-country-ticker',
        '.vgaf-panel',
        '.vgaf-payment-guide',
        '.vgaf-fee-panel',
        '.vgaf-contact-form-card',
        '.vgaf-state',
        '.news-empty',
        '.news-error',
        '.xp-head',
        '.xp-globe__panel'
    ].join(',');

    var CARD_SELECTOR = [
        '.stat-card',
        '.home-service-card',
        '.news-card[data-news-id]',
        '.vgaf-card',
        '.vgaf-cat-card',
        '.opp-info-card',
        '.service-card',
        '.vgaf-guide-card',
        '.vgaf-doc-card',
        '.vgaf-contact-info-card',
        '.vgaf-more-page-card',
        '.opp-special-card'
    ].join(',');

    var MAGNET_SELECTOR = [
        '.btn-ios',
        '.control-btn',
        '.vgaf-control-btn',
        '.vgaf-btn',
        '.news-more',
        '.vgaf-about-btn',
        '.news-retry',
        '.vgaf-icon-btn'
    ].join(',');

    function markPending(el, list) {
        if (el.hasAttribute('data-motion-reveal')) return;
        el.setAttribute('data-motion-reveal', 'pending');
        list.push(el);
    }

    function animateRevealBatch(batch) {
        batch.forEach(function (el) {
            el.setAttribute('data-motion-reveal', 'done');
            if (el.classList.contains('section-title')) el.classList.add('is-revealed');
            el.querySelectorAll('.section-title').forEach(function (title) {
                title.classList.add('is-revealed');
            });
        });
        gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            stagger: 0.07,
            overwrite: true,
            clearProps: 'transform,opacity,visibility'
        });
    }

    function queueReveals(elements) {
        if (!elements.length) return;
        gsap.set(elements, { autoAlpha: 0, y: 28 });

        var vh = window.innerHeight || 800;
        var inView = [];
        var later = [];
        elements.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < vh * 0.92) inView.push(el);
            else later.push(el);
        });

        if (inView.length) {
            requestAnimationFrame(function () { animateRevealBatch(inView); });
        }
        if (later.length) {
            ScrollTrigger.batch(later, {
                start: 'top 90%',
                once: true,
                onEnter: function (batch) { animateRevealBatch(batch); }
            });
        }
    }

    /* --------------------------- Magnetic micro-interactions -------------- */
    function bindMagnetic(el) {
        if (!finePointer || el.dataset.motionMag === '1') return;
        el.dataset.motionMag = '1';
        el.classList.add('motion-magnetic');

        el.addEventListener('pointermove', function (event) {
            if (event.pointerType === 'touch') return;
            var rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var relX = (event.clientX - rect.left) / rect.width - 0.5;
            var relY = (event.clientY - rect.top) / rect.height - 0.5;
            var strength = 7;
            el.classList.add('is-magnet-active');
            el.style.setProperty('--motion-tx', (relX * strength * 2).toFixed(2) + 'px');
            el.style.setProperty('--motion-ty', (relY * strength * 2).toFixed(2) + 'px');
        }, { passive: true });

        function release() {
            el.classList.remove('is-magnet-active');
            el.style.setProperty('--motion-tx', '0px');
            el.style.setProperty('--motion-ty', '0px');
        }
        el.addEventListener('pointerleave', release);
        el.addEventListener('pointercancel', release);
        el.addEventListener('blur', release);
    }

    /* ------------------------------ Tilt engine --------------------------- */
    var activeTilt = null;
    var tiltRaf = 0;

    function resetTilt() {
        if (!activeTilt) return;
        var el = activeTilt;
        activeTilt = null;
        el.classList.remove('is-tilting');
        el.style.setProperty('--motion-rx', '0deg');
        el.style.setProperty('--motion-ry', '0deg');
        el.style.removeProperty('--motion-ty');
    }

    function onPointerMove(event) {
        if (!finePointer || event.pointerType === 'touch') return;
        var el = event.target && event.target.closest ? event.target.closest('.motion-tilt') : null;
        if (!el || el.classList.contains('open') || el.closest('[hidden]')) {
            resetTilt();
            return;
        }
        if (activeTilt && activeTilt !== el) resetTilt();
        activeTilt = el;
        if (tiltRaf) cancelAnimationFrame(tiltRaf);
        var clientX = event.clientX;
        var clientY = event.clientY;
        tiltRaf = requestAnimationFrame(function () {
            tiltRaf = 0;
            if (activeTilt !== el || !el.isConnected) return;
            var rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
            var py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
            el.classList.add('is-tilting');
            el.style.setProperty('--motion-rx', ((py - 0.5) * -7).toFixed(2) + 'deg');
            el.style.setProperty('--motion-ry', ((px - 0.5) * 9).toFixed(2) + 'deg');
            el.style.setProperty('--motion-ty', '-4px');
            el.style.setProperty('--motion-mx', (px * 100).toFixed(1) + '%');
            el.style.setProperty('--motion-my', (py * 100).toFixed(1) + '%');
        });
    }

    if (finePointer) {
        doc.addEventListener('pointermove', onPointerMove, { passive: true });
        doc.addEventListener('scroll', resetTilt, { passive: true, capture: true });
        root.addEventListener('pointerleave', resetTilt);
        window.addEventListener('blur', resetTilt);
    }

    /* ------------------------- Enhance dynamic content -------------------- */
    function enhance(scope) {
        scope = scope || doc;
        var pending = [];

        scope.querySelectorAll(REVEAL_SELECTOR).forEach(function (el) {
            if (el.closest('.news-skeleton')) return;
            markPending(el, pending);
        });
        scope.querySelectorAll('.section-title').forEach(function (el) {
            var parent = el.closest('.home-services-head, .news-section-head, .section-header');
            if (parent && parent.hasAttribute('data-motion-reveal')) return;
            markPending(el, pending);
        });

        scope.querySelectorAll(CARD_SELECTOR).forEach(function (el) {
            if (el.closest('.news-skeleton')) return;
            markPending(el, pending);
            if (finePointer && !el.classList.contains('motion-tilt')) {
                el.classList.add('motion-tilt');
                ensureGlare(el);
            }
        });

        if (finePointer) {
            scope.querySelectorAll(MAGNET_SELECTOR).forEach(bindMagnetic);
        }

        queueReveals(pending);
    }

    /* ------------------------------- Intro timeline ----------------------- */
    function playIntro(delay) {
        var isHome = doc.body.classList.contains('motion-home');
        if (isHome) {
            var hero = doc.querySelector('.hero');
            if (!hero) return;
            var badge = hero.querySelector('.badge');
            var logo = hero.querySelector('.hero-logo');
            var title = hero.querySelector('.hero-title');
            var desc = hero.querySelector('.hero-desc');
            var actions = hero.querySelector('.hero-actions');
            var flight = hero.querySelector('.hero-flight');
            var lead = [badge, title, desc, actions].filter(Boolean);
            var tl = gsap.timeline({ delay: delay || 0, defaults: { ease: 'power3.out' } });

            if (logo) {
                tl.fromTo(logo, { autoAlpha: 0, y: 34, scale: 0.86, rotate: -4 }, {
                    autoAlpha: 1, y: 0, scale: 1, rotate: 0, duration: 1.15, ease: 'elastic.out(1, 0.62)',
                    clearProps: 'transform,opacity,visibility'
                }, 0);
            }
            if (lead.length) {
                tl.fromTo(lead, { autoAlpha: 0, y: 34 }, {
                    autoAlpha: 1, y: 0, duration: 0.95, stagger: 0.09,
                    clearProps: 'transform,opacity,visibility'
                }, 0.08);
            }
            if (flight) {
                tl.fromTo(flight, { autoAlpha: 0, y: 32, scale: 0.97 }, {
                    autoAlpha: 1, y: 0, scale: 1, duration: 1.05,
                    clearProps: 'transform,opacity,visibility'
                }, 0.36);
            }
            if (logo && !hero.dataset.motionFloat) {
                hero.dataset.motionFloat = '1';
                gsap.to(logo, {
                    y: -6, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1,
                    delay: (delay || 0) + 1.5
                });
            }
            return;
        }

        var head = doc.querySelector('.vgaf-page-head');
        var items = [];
        var back = doc.querySelector('.vgaf-main > .vgaf-back-link');
        if (back) items.push(back);
        if (head) items.push.apply(items, Array.prototype.slice.call(head.children));
        if (!items.length) {
            var legacyHero = doc.querySelector('.hero');
            if (legacyHero) items = Array.prototype.slice.call(legacyHero.children);
        }
        if (items.length) {
            gsap.fromTo(items, { autoAlpha: 0, y: 22 }, {
                autoAlpha: 1, y: 0, duration: 0.78, stagger: 0.08, delay: delay || 0,
                ease: 'power3.out', clearProps: 'transform,opacity,visibility'
            });
        }
    }

    /* ------------------------------ Page transitions ---------------------- */
    var transitioning = false;

    function playEnterTransition() {
        var flag = false;
        try {
            flag = sessionStorage.getItem('vgaf:motion-transition') === '1';
            if (flag) sessionStorage.removeItem('vgaf:motion-transition');
        } catch (e) { /* ignore */ }
        if (!flag) return false;

        transition.classList.add('is-visible');
        gsap.set(transitionMark, { autoAlpha: 0 });
        gsap.set(transitionPanel, { yPercent: 0 });

        // The brand mark was already shown on the outgoing page — just lift the veil.
        var tl = gsap.timeline();
        tl.to(transitionPanel, { yPercent: -100, duration: 0.76, ease: 'expo.inOut' }, 0.02)
            .set(transitionPanel, { yPercent: 100 })
            .call(function () { transition.classList.remove('is-visible'); });
        return true;
    }

    function navigateWithTransition(href) {
        if (transitioning) return;
        transitioning = true;
        try { sessionStorage.setItem('vgaf:motion-transition', '1'); } catch (e) { /* ignore */ }
        if (lenis) lenis.stop();

        transition.classList.add('is-visible');
        gsap.set(transitionPanel, { yPercent: 100 });
        gsap.set(transitionMark, { autoAlpha: 0, y: 16 });

        var content = main || doc.body;
        var tl = gsap.timeline({
            onComplete: function () { window.location.href = href; }
        });
        tl.to(content, { scale: 0.982, autoAlpha: 0.55, duration: 0.5, ease: 'power3.inOut' }, 0)
            .to(transitionPanel, { yPercent: 0, duration: 0.56, ease: 'expo.inOut' }, 0)
            .to(transitionMark, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.2);

        // Safety net if the timeline is interrupted or navigation stalls.
        window.setTimeout(function () {
            if (transitioning) window.location.href = href;
        }, 1600);
    }

    function resetAfterBackForwardCache() {
        transitioning = false;
        transition.classList.remove('is-visible');
        gsap.set(transitionPanel, { yPercent: 100 });
        gsap.set(transitionMark, { autoAlpha: 0 });
        if (main) gsap.set(main, { clearProps: 'transform,opacity,visibility' });
        if (lenis) lenis.start();
        ScrollTrigger.refresh();
    }
    window.addEventListener('pageshow', function (event) {
        if (event.persisted) resetAfterBackForwardCache();
    });

    var transitionBlockedPath = /\/admin(?:\/|$)/;

    doc.addEventListener('click', function (event) {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
        if (!link) return;
        if (link.target && link.target !== '_self') return;
        if (link.hasAttribute('download') || link.hasAttribute('data-no-motion')) return;
        var rawHref = link.getAttribute('href');
        if (!rawHref) return;
        if (/^(mailto:|tel:|sms:|javascript:|blob:|data:)/i.test(rawHref)) return;

        var url;
        try { url = new URL(link.href, window.location.href); } catch (e) { return; }
        if (url.origin !== window.location.origin) return;
        if (transitionBlockedPath.test(url.pathname)) return;

        var samePage = url.pathname === window.location.pathname && url.search === window.location.search;
        if (samePage) {
            if (!url.hash) return;
            var target = doc.getElementById(url.hash.slice(1));
            if (!target) return;
            event.preventDefault();
            if (lenis) {
                lenis.scrollTo(target, { offset: -18, duration: 1.05, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
            } else {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            try { history.replaceState(null, '', url.hash); } catch (e2) { /* ignore */ }
            return;
        }

        var lastSegment = url.pathname.split('/').pop() || '';
        if (/\.[a-z0-9]{2,5}$/i.test(lastSegment) && !/\.html?$/i.test(lastSegment)) return;

        event.preventDefault();
        navigateWithTransition(url.href);
    });

    /* ------------------------- Hero 3D constellation globe ---------------- */
    function initHeroGlobe() {
        var hero = doc.querySelector('.hero');
        if (!hero || !hero.querySelector('.hero-flight')) return;
        doc.body.classList.add('motion-home');

        var canvas = doc.createElement('canvas');
        canvas.className = 'motion-hero-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        hero.insertBefore(canvas, hero.firstChild);
        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        var width = 0;
        var height = 0;
        var dpr = 1;
        var raf = 0;
        var running = false;
        var inView = true;
        var lastTime = 0;
        var rotY = 0.6;
        var tiltX = 0;
        var tiltY = 0;
        var targetTiltX = 0;
        var targetTiltY = 0;
        var pointerX = 0;
        var pointerY = 0;

        // Fibonacci sphere point cloud.
        var pointCount = (window.innerWidth || 800) < 520 ? 140 : 220;
        var points = [];
        var golden = Math.PI * (3 - Math.sqrt(5));
        for (var i = 0; i < pointCount; i += 1) {
            var py = 1 - (i / (pointCount - 1)) * 2;
            var pr = Math.sqrt(Math.max(0, 1 - py * py));
            var theta = golden * i;
            points.push({
                x: Math.cos(theta) * pr,
                y: py,
                z: Math.sin(theta) * pr,
                size: 0.9 + (i % 5) * 0.28,
                hot: i % 17 === 0
            });
        }

        function ringPoints(nx, ny, nz, radius, count) {
            // Build an orthonormal basis around the normal vector.
            var len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
            nx /= len; ny /= len; nz /= len;
            var ax = Math.abs(ny) < 0.9 ? 0 : 1;
            var ay = Math.abs(ny) < 0.9 ? 1 : 0;
            var az = 0;
            var ux = ny * az - nz * ay;
            var uy = nz * ax - nx * az;
            var uz = nx * ay - ny * ax;
            var ul = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
            ux /= ul; uy /= ul; uz /= ul;
            var vx = ny * uz - nz * uy;
            var vy = nz * ux - nx * uz;
            var vz = nx * uy - ny * ux;
            var out = [];
            for (var k = 0; k < count; k += 1) {
                var a = (k / count) * Math.PI * 2;
                var c = Math.cos(a) * radius;
                var s = Math.sin(a) * radius;
                out.push({
                    x: ux * c + vx * s,
                    y: uy * c + vy * s,
                    z: uz * c + vz * s
                });
            }
            return out;
        }

        var rings = [
            ringPoints(0, 1, 0, 1, 64),
            ringPoints(0.85, 0.25, 0.45, 1, 64),
            ringPoints(-0.4, 0.2, 0.9, 1, 64)
        ];

        // Great-circle flight arcs lifted slightly above the sphere.
        function arcBetween(a, b, lift, count) {
            var out = [];
            var ab = a.x * b.x + a.y * b.y + a.z * b.z;
            var omega = Math.acos(Math.max(-1, Math.min(1, ab))) || 0.001;
            var sinO = Math.sin(omega);
            for (var k = 0; k <= count; k += 1) {
                var t = k / count;
                var w1 = Math.sin((1 - t) * omega) / sinO;
                var w2 = Math.sin(t * omega) / sinO;
                var x = a.x * w1 + b.x * w2;
                var y = a.y * w1 + b.y * w2;
                var z = a.z * w1 + b.z * w2;
                var l = Math.sqrt(x * x + y * y + z * z) || 1;
                var r = (1 + Math.sin(Math.PI * t) * lift) / l;
                out.push({ x: x * r, y: y * r, z: z * r });
            }
            return out;
        }

        var arcs = [
            { pts: arcBetween(points[10], points[80] || points[pointCount - 1], 0.24, 34), offset: 0.0, color: 'gold' },
            { pts: arcBetween(points[40], points[150] || points[pointCount - 1], 0.2, 34), offset: 0.37, color: 'red' },
            { pts: arcBetween(points[4], points[120] || points[pointCount - 1], 0.16, 34), offset: 0.72, color: 'gold' }
        ];

        function resize() {
            var rect = canvas.getBoundingClientRect();
            width = Math.max(1, Math.round(rect.width));
            height = Math.max(1, Math.round(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function isDark() {
            return doc.body.classList.contains('dark-mode');
        }

        function project(p, cx, cy, radius, cosY, sinY, cosX, sinX) {
            var x1 = p.x * cosY - p.z * sinY;
            var z1 = p.x * sinY + p.z * cosY;
            var y1 = p.y * cosX - z1 * sinX;
            var z2 = p.y * sinX + z1 * cosX;
            var persp = 1 / (1.36 - z2 * 0.2);
            return {
                x: cx + x1 * radius * persp + tiltY * 12,
                y: cy + y1 * radius * persp + tiltX * 10,
                z: z2
            };
        }

        function draw(now) {
            raf = 0;
            if (!running) return;
            var delta = lastTime ? Math.min(48, now - lastTime) : 16;
            lastTime = now;

            rotY += delta * 0.00017;
            tiltX += (targetTiltX - tiltX) * 0.055;
            tiltY += (targetTiltY - tiltY) * 0.055;

            var w = width;
            var h = height;
            var cx = w * 0.5;
            var cy = h * 0.46;
            var radius = Math.min(w, h) * 0.34;
            var cosY = Math.cos(rotY);
            var sinY = Math.sin(rotY);
            var cosX = Math.cos(tiltX + 0.28);
            var sinX = Math.sin(tiltX + 0.28);
            var dark = isDark();

            ctx.clearRect(0, 0, w, h);

            // Faint latitude / longitude rings.
            ctx.lineWidth = 1;
            ctx.strokeStyle = dark ? 'rgba(255,255,255,0.075)' : 'rgba(195,0,0,0.085)';
            for (var r = 0; r < rings.length; r += 1) {
                var ring = rings[r];
                ctx.beginPath();
                for (var q = 0; q <= ring.length; q += 1) {
                    var rp = project(ring[q % ring.length], cx, cy, radius, cosY, sinY, cosX, sinX);
                    if (q === 0) ctx.moveTo(rp.x, rp.y);
                    else ctx.lineTo(rp.x, rp.y);
                }
                ctx.stroke();
            }

            // Sphere point cloud.
            for (var p = 0; p < points.length; p += 1) {
                var pt = points[p];
                var pr = project(pt, cx, cy, radius, cosY, sinY, cosX, sinX);
                if (pr.z < -0.45) continue;
                var front = Math.max(0, (pr.z + 0.45) / 1.45);
                var alpha = (0.12 + front * 0.55) * (dark ? 1 : 0.85);
                if (pt.hot) {
                    ctx.fillStyle = dark ? 'rgba(255, 96, 84, ' + alpha.toFixed(3) + ')' : 'rgba(195, 0, 0, ' + alpha.toFixed(3) + ')';
                } else {
                    ctx.fillStyle = dark
                        ? 'rgba(255, 255, 255, ' + (alpha * 0.75).toFixed(3) + ')'
                        : 'rgba(195, 0, 0, ' + (alpha * 0.7).toFixed(3) + ')';
                }
                var dotSize = pt.size * (0.75 + front * 0.85);
                ctx.beginPath();
                ctx.arc(pr.x, pr.y, dotSize, 0, Math.PI * 2);
                ctx.fill();
            }

            // Flight arcs + travelling pulse.
            for (var a = 0; a < arcs.length; a += 1) {
                var arc = arcs[a];
                var color = arc.color === 'red'
                    ? (dark ? '255, 110, 98' : '195, 0, 0')
                    : (dark ? '242, 177, 92' : '184, 119, 34');
                ctx.strokeStyle = 'rgba(' + color + ', 0.34)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                var projected = [];
                for (var k = 0; k < arc.pts.length; k += 1) {
                    var ap = project(arc.pts[k], cx, cy, radius, cosY, sinY, cosX, sinX);
                    projected.push(ap);
                    if (k === 0) ctx.moveTo(ap.x, ap.y);
                    else ctx.lineTo(ap.x, ap.y);
                }
                ctx.stroke();

                var travel = ((now * 0.00007) + arc.offset) % 1;
                var idx = Math.min(projected.length - 1, Math.floor(travel * (projected.length - 1)));
                var pulse = projected[idx];
                if (pulse && pulse.z > -0.2) {
                    ctx.fillStyle = 'rgba(' + color + ', 0.22)';
                    ctx.beginPath();
                    ctx.arc(pulse.x, pulse.y, 7, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = 'rgba(' + color + ', 0.95)';
                    ctx.beginPath();
                    ctx.arc(pulse.x, pulse.y, 2.4, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            raf = requestAnimationFrame(draw);
        }

        function start() {
            if (running || !inView || doc.hidden) return;
            running = true;
            lastTime = 0;
            if (!raf) raf = requestAnimationFrame(draw);
        }
        function stop() {
            running = false;
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
        }

        resize();
        start();

        var resizeTimer = 0;
        window.addEventListener('resize', function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(function () {
                resize();
            }, 140);
        }, { passive: true });

        if ('IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                inView = entries[0].isIntersecting;
                if (inView) start();
                else stop();
            }, { threshold: 0.01 });
            io.observe(canvas);
        }
        doc.addEventListener('visibilitychange', function () {
            if (doc.hidden) stop();
            else start();
        });

        if (finePointer) {
            window.addEventListener('pointermove', function (event) {
                pointerX = event.clientX / Math.max(1, window.innerWidth) - 0.5;
                pointerY = event.clientY / Math.max(1, window.innerHeight) - 0.5;
                targetTiltY = pointerX * 0.55;
                targetTiltX = pointerY * 0.5;
            }, { passive: true });
        }

        // Subtle scroll parallax for the constellation and flight scene.
        // `top` is animated instead of transform so the CSS centering stays intact.
        gsap.to(canvas, {
            top: 54,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5 }
        });
        var flight = hero.querySelector('.hero-flight');
        if (flight) {
            gsap.to(flight, {
                yPercent: -12,
                ease: 'none',
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5 }
            });
        }
    }

    /* ---------------------------- Observers & refresh --------------------- */
    // Safety net: anything already on screen must never stay hidden if a
    // ScrollTrigger batch was missed (late layout shift, font swap, etc.).
    function revealVisiblePending() {
        var vh = window.innerHeight || 800;
        var batch = [];
        doc.querySelectorAll('[data-motion-reveal="pending"]').forEach(function (el) {
            if (el.getBoundingClientRect().top < vh * 0.95) batch.push(el);
        });
        if (batch.length) animateRevealBatch(batch);
    }

    var refreshTimer = 0;
    function scheduleRefresh() {
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(function () {
            ScrollTrigger.refresh();
            revealVisiblePending();
            updateScrollUI();
        }, 140);
    }

    var mutationRaf = 0;
    if ('MutationObserver' in window) {
        var mo = new MutationObserver(function (mutations) {
            var hasAdded = false;
            for (var m = 0; m < mutations.length; m += 1) {
                var added = mutations[m].addedNodes;
                for (var n = 0; n < added.length; n += 1) {
                    var node = added[n];
                    if (node.nodeType !== 1) continue;
                    if (node.classList && node.classList.contains('motion-glare')) continue;
                    if (node.classList && (node.classList.contains('motion-grain') || node.classList.contains('motion-progress') || node.classList.contains('motion-transition'))) continue;
                    hasAdded = true;
                    break;
                }
                if (hasAdded) break;
            }
            if (!hasAdded || mutationRaf) return;
            mutationRaf = requestAnimationFrame(function () {
                mutationRaf = 0;
                enhance(doc);
                scheduleRefresh();
            });
        });
        mo.observe(doc.body, { childList: true, subtree: true });
    }

    window.addEventListener('vgaf:langchange', function () {
        window.setTimeout(function () {
            enhance(doc);
            scheduleRefresh();
        }, 80);
    });
    window.addEventListener('vgaf:themechange', function () {
        scheduleRefresh();
    });
    window.addEventListener('load', scheduleRefresh);
    if (doc.fonts && doc.fonts.ready && typeof doc.fonts.ready.then === 'function') {
        doc.fonts.ready.then(scheduleRefresh).catch(function () { /* ignore */ });
    }

    /* ---------------------------------- Boot ------------------------------ */
    initHeroGlobe();
    enhance(doc);

    var hadVeil = playEnterTransition();
    playIntro(hadVeil ? 0.42 : 0.06);

    // Recalculate once the browser has settled (fonts, images, dynamic grids).
    window.setTimeout(function () {
        ScrollTrigger.refresh();
        revealVisiblePending();
        updateScrollUI();
    }, 420);
})();
