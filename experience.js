'use strict';

/* ==========================================================================
   VISA GUIDE AF — Homepage Experience Layer
   1. Cinematic visa journey: sticky route stage driven by scroll progress,
      chapters highlight as they pass the reading line (works without GSAP).
   2. Interactive destination globe: canvas 2D dotted earth built from
      /vendor/world-land.js (real country dots), drag to rotate, markers,
      flight arcs, keyboard-accessible destination chips and detail panel.
   Dependencies: none beyond optional window.T (i18n dictionary) + world dots.
   Respects prefers-reduced-motion and pauses off-screen / hidden tabs.
   ========================================================================== */

(function () {
    var doc = document;
    var TAU = Math.PI * 2;
    var RAD = Math.PI / 180;

    var reduceMotion = false;
    try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignore */ }

    /* ------------------------------ i18n helpers -------------------------- */
    function getLang() {
        var l = doc.documentElement.lang;
        return l === 'en' || l === 'ps' ? l : 'fa';
    }

    function dict() {
        try {
            if (typeof T !== 'undefined' && T[getLang()]) return T[getLang()];
        } catch (e) { /* ignore */ }
        return {};
    }

    function tr(key, fallback) {
        var d = dict();
        var val = d[key];
        if (val == null || val === '') return fallback != null ? fallback : '';
        return val;
    }

    var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ESC_MAP[c]; });
    }

    function localDigits(num) {
        var s = String(num);
        if (getLang() === 'en') return s;
        return s.replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(Number(d)); });
    }

    function pad2(num) {
        return localDigits(num < 10 ? '0' + num : String(num));
    }

    function clamp(v, min, max) {
        return v < min ? min : (v > max ? max : v);
    }

    /* ======================================================================
       1. CINEMATIC JOURNEY
       ====================================================================== */
    function initJourney() {
        var root = doc.getElementById('journey');
        if (!root) return null;

        var stage = root.querySelector('.xp-stage');
        var steps = Array.prototype.slice.call(root.querySelectorAll('.xp-step'));
        if (!stage || !steps.length) return null;

        var path = doc.getElementById('xpRoutePath');
        var fill = doc.getElementById('xpRouteFill');
        var plane = doc.getElementById('xpPlane');
        var numEl = doc.getElementById('xpStageNum');
        var capEl = doc.getElementById('xpStageCaption');
        var nodes = Array.prototype.slice.call(root.querySelectorAll('.xp-route__node'));
        var segs = Array.prototype.slice.call(root.querySelectorAll('.xp-seg'));
        var icons = Array.prototype.slice.call(root.querySelectorAll('.xp-stage__icon'));
        var numEls = Array.prototype.slice.call(root.querySelectorAll('.xp-step__num'));

        function updateCardNumbers() {
            for (var i = 0; i < numEls.length; i += 1) numEls[i].textContent = pad2(i + 1);
        }

        var pathLen = 0;
        if (path && typeof path.getTotalLength === 'function') {
            try { pathLen = path.getTotalLength(); } catch (e) { pathLen = 0; }
        }
        if (fill && pathLen) {
            fill.style.strokeDasharray = pathLen.toFixed(1) + ' ' + pathLen.toFixed(1);
            fill.style.strokeDashoffset = pathLen.toFixed(1);
        }

        var currentStep = -1;
        var lastProgress = -1;
        var visible = true;
        var rafPending = false;

        function setStep(index) {
            index = clamp(index, 0, steps.length - 1);
            if (index === currentStep) return;
            currentStep = index;
            stage.setAttribute('data-step', String(index));
            for (var i = 0; i < steps.length; i += 1) {
                var active = i === index;
                steps[i].classList.toggle('is-active', active);
                if (active) steps[i].setAttribute('aria-current', 'step');
                else steps[i].removeAttribute('aria-current');
            }
            for (var n = 0; n < nodes.length; n += 1) {
                nodes[n].classList.toggle('is-done', n <= index);
                nodes[n].classList.toggle('is-current', n === index);
            }
            for (var s = 0; s < segs.length; s += 1) {
                segs[s].classList.toggle('is-done', s < index);
                segs[s].classList.toggle('is-current', s === index);
            }
            for (var ic = 0; ic < icons.length; ic += 1) {
                icons[ic].classList.toggle('is-active', ic === index);
            }
            if (numEl) numEl.textContent = pad2(index + 1);
            if (capEl) capEl.textContent = tr('j' + (index + 1) + 'Kicker', '');
        }

        function setProgress(progress) {
            progress = clamp(progress, 0, 1);
            if (Math.abs(progress - lastProgress) < 0.0005) return;
            lastProgress = progress;
            root.style.setProperty('--xp-progress', progress.toFixed(4));
            if (fill && pathLen) fill.style.strokeDashoffset = (pathLen * (1 - progress)).toFixed(1);
            if (path && plane && pathLen) {
                try {
                    var pt = path.getPointAtLength(pathLen * progress);
                    var ahead = path.getPointAtLength(Math.min(pathLen, pathLen * progress + 2));
                    var behind = path.getPointAtLength(Math.max(0, pathLen * progress - 2));
                    var angle = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
                    plane.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + angle.toFixed(1) + ')');
                } catch (e) { /* ignore */ }
            }
        }

        function measure() {
            rafPending = false;
            if (!visible) return;
            var vh = window.innerHeight || 800;
            var isCompact = window.innerWidth <= 940;
            var lineY;
            if (isCompact) {
                var sr = stage.getBoundingClientRect();
                var below = Math.max(80, vh - sr.bottom);
                lineY = sr.bottom + below * 0.5;
                if (lineY > vh - 36) lineY = vh - 36;
            } else {
                lineY = vh * 0.52;
            }
            var firstRect = steps[0].getBoundingClientRect();
            var lastRect = steps[steps.length - 1].getBoundingClientRect();
            var firstCenter = firstRect.top + firstRect.height / 2;
            var lastCenter = lastRect.top + lastRect.height / 2;
            var span = Math.max(1, lastCenter - firstCenter);
            var progress = clamp((lineY - firstCenter) / span, 0, 1);
            setStep(Math.round(progress * (steps.length - 1)));
            setProgress(progress);
        }

        function requestMeasure() {
            if (rafPending || !visible) return;
            rafPending = true;
            window.requestAnimationFrame(measure);
        }

        window.addEventListener('scroll', requestMeasure, { passive: true });
        window.addEventListener('resize', function () {
            lastProgress = -1;
            requestMeasure();
        }, { passive: true });

        if ('IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                visible = entries[0].isIntersecting;
                if (visible) requestMeasure();
            }, { rootMargin: '80px 0px' });
            io.observe(root);
        }

        updateCardNumbers();
        setStep(0);
        lastProgress = -1;
        measure();
        window.setTimeout(function () { lastProgress = -1; measure(); }, 450);
        window.addEventListener('load', function () { lastProgress = -1; measure(); });

        return {
            refreshLang: function () {
                updateCardNumbers();
                var idx = currentStep < 0 ? 0 : currentStep;
                currentStep = -1;
                setStep(idx);
                if (numEl) numEl.textContent = pad2((idx < 0 ? 0 : idx) + 1);
            },
            refresh: function () {
                lastProgress = -1;
                measure();
            }
        };
    }

    /* ======================================================================
       2. DESTINATION GLOBE
       ====================================================================== */
    var DESTINATIONS = [
        {
            id: 'ch', code: 'CH', flag: 'ch', tag: 2,
            name: { fa: 'سویس', ps: 'سویس', en: 'Switzerland' },
            city: { fa: 'برن', ps: 'برن', en: 'Bern' },
            desc: {
                fa: 'ویزای بشردوستانهٔ سویس ویژهٔ افغان‌ها؛ همراه با مسیرهای تحصیلی و پژوهشی و راهنمایی کامل مدارک و مصاحبه.',
                ps: 'د افغانانو لپاره د سویس بشردوستانه ویزه؛ د زده کړې او څېړنې لارو او د اسنادو او مرکې بشپړې لارښوونې سره.',
                en: "Switzerland's humanitarian visa for Afghans, with study and research pathways plus full document and interview guidance."
            },
            lat: 46.948, lon: 7.4474
        },
        {
            id: 'fr', code: 'FR', flag: 'fr', tag: 3,
            name: { fa: 'فرانسه', ps: 'فرانسه', en: 'France' },
            city: { fa: 'پاریس', ps: 'پاریس', en: 'Paris' },
            desc: {
                fa: 'ویزای بشردوستانهٔ فرانسه ویژهٔ بانوان افغان؛ همراه با راهنمایی کامل مدارک و آمادگی مصاحبه.',
                ps: 'د فرانسې بشردوستانه ویزه د افغان ښځو لپاره؛ د اسنادو بشپړې لارښوونې او د مرکې چمتووالي سره.',
                en: 'France humanitarian visa for Afghan women, with complete document guidance and interview preparation.'
            },
            lat: 48.8566, lon: 2.3522
        },
        {
            id: 'au', code: 'AU', flag: 'au', tag: 4,
            name: { fa: 'آسترالیا', ps: 'آسټرالیا', en: 'Australia' },
            city: { fa: 'سیدنی', ps: 'سډني', en: 'Sydney' },
            desc: {
                fa: 'برنامهٔ حمایت از افراد آسیب‌پذیر در آسترالیا؛ بدون نیاز به اسپانسر، همراه با مشاورهٔ تخصصی و بررسی دقیق پرونده.',
                ps: 'په آسټرالیا کې د زیانمنو کسانو د ملاتړ برنامه؛ پرته له سپانسر، له مسلکي مشورې او دقیقې څېړنې سره.',
                en: 'Australia refugee support program for vulnerable people — no sponsor needed, with expert advice and careful case review.'
            },
            lat: -33.8688, lon: 151.2093
        },
        {
            id: 'gb', code: 'GB', flag: 'gb', tag: 5,
            name: { fa: 'بریتانیا', ps: 'بریتانیا', en: 'United Kingdom' },
            city: { fa: 'لندن', ps: 'لندن', en: 'London' },
            desc: {
                fa: 'ویزای بشردوستانهٔ بریتانیا برای افغان‌های آسیب‌پذیر؛ با راهنمایی کامل از جمع‌آوری مدارک تا مصاحبه.',
                ps: 'د بریتانیا بشردوستانه ویزه د زیانمنو افغانانو لپاره؛ له اسنادو چمتو کولو څخه تر مرکې بشپړه لارښوونه.',
                en: 'UK humanitarian visa for vulnerable Afghans, with full guidance from document collection through the interview.'
            },
            lat: 51.5072, lon: -0.1276
        },
        {
            id: 'nz', code: 'NZ', flag: 'nz', tag: 6,
            name: { fa: 'نیوزلند', ps: 'نیوزیلنډ', en: 'New Zealand' },
            city: { fa: 'ولینگتون', ps: 'ویلینګټن', en: 'Wellington' },
            desc: {
                fa: 'ویزای بشردوستانهٔ نیوزلند برای کسانی که مجبور به ترک کشور خود شده‌اند؛ همراه با راهنمایی قدم‌به‌قدم.',
                ps: 'د نیوزیلنډ بشردوستانه ویزه د هغو کسانو لپاره چې خپل هېواد پرېښودو ته اړ شوي؛ له ګام په ګام لارښوونې سره.',
                en: 'New Zealand humanitarian visa for people forced to leave their countries, with step-by-step guidance.'
            },
            lat: -41.2865, lon: 174.7762
        },
        {
            id: 'nl', code: 'NL', flag: 'nl', tag: 7,
            name: { fa: 'هالند', ps: 'هالنډ', en: 'Netherlands' },
            city: { fa: 'آمستردام', ps: 'امسټرډام', en: 'Amsterdam' },
            desc: {
                fa: 'ویزای بشردوستانهٔ هالند ویژهٔ بانوان افغان و اقامت ویژه؛ ثبت‌نام از طریق UNHCR.',
                ps: 'د هالنډ بشردوستانه ویزه د افغان ښځو لپاره او ځانګړی اوسېدل؛ ثبت نام د UNHCR له لارې.',
                en: 'Netherlands humanitarian visa for Afghan women and special residence, with registration through UNHCR.'
            },
            lat: 52.3676, lon: 4.9041
        },
        {
            id: 'it', code: 'IT', flag: 'it', tag: 8,
            name: { fa: 'ایتالیا', ps: 'ایټالیا', en: 'Italy' },
            city: { fa: 'روم', ps: 'روم', en: 'Rome' },
            desc: {
                fa: 'ویزای بشردوستانهٔ ایتالیا ویژهٔ بانوان افغان؛ همراه با بررسی شرایط و راهنمایی کامل مدارک.',
                ps: 'د ایټالیا بشردوستانه ویزه د افغان ښځو لپاره؛ له شرایطو څېړنې او د اسنادو بشپړې لارښوونې سره.',
                en: 'Italy humanitarian visa for Afghan women, with eligibility review and complete document guidance.'
            },
            lat: 41.9028, lon: 12.4964
        },
        {
            id: 'br', code: 'BR', flag: 'br', tag: 9,
            name: { fa: 'برازیل', ps: 'برازیل', en: 'Brazil' },
            city: { fa: 'برازیلیا', ps: 'برازیلیا', en: 'Brasília' },
            desc: {
                fa: 'ویزای بشردوستانهٔ برازیل برای افغان‌ها؛ همراه با مشاورهٔ مسیر، آماده‌سازی مدارک و پیگیری درخواست.',
                ps: 'د برازیل بشردوستانه ویزه د افغانانو لپاره؛ له لارې مشورې، د اسنادو چمتووالي او د غوښتنلیک تعقیب سره.',
                en: 'Brazil humanitarian visa for Afghans, with pathway advice, document preparation and application tracking.'
            },
            lat: -15.7939, lon: -47.8828
        }
    ];

    var ORIGIN = { lat: 34.5553, lon: 69.2075, tag: 1 };

    function vecFromLL(lat, lon) {
        var phi = lat * RAD;
        var lam = lon * RAD;
        var cp = Math.cos(phi);
        return { x: cp * Math.sin(lam), y: Math.sin(phi), z: cp * Math.cos(lam) };
    }

    function makeArc(a, b) {
        var dot = clamp(a.x * b.x + a.y * b.y + a.z * b.z, -1, 1);
        var omega = Math.acos(dot);
        var sinO = Math.sin(omega) || 1e-6;
        var count = 26;
        var xs = new Float32Array(count + 1);
        var ys = new Float32Array(count + 1);
        var zs = new Float32Array(count + 1);
        for (var k = 0; k <= count; k += 1) {
            var t = k / count;
            var w1, w2;
            if (omega < 1e-4) { w1 = 1 - t; w2 = t; }
            else {
                w1 = Math.sin((1 - t) * omega) / sinO;
                w2 = Math.sin(t * omega) / sinO;
            }
            var x = a.x * w1 + b.x * w2;
            var y = a.y * w1 + b.y * w2;
            var z = a.z * w1 + b.z * w2;
            var lift = 1 + 0.13 * Math.sin(Math.PI * t);
            xs[k] = x * lift;
            ys[k] = y * lift;
            zs[k] = z * lift;
        }
        return { x: xs, y: ys, z: zs, count: count };
    }

    function initGlobe() {
        var root = doc.getElementById('destinations');
        if (!root) return;
        var canvas = doc.getElementById('xpGlobeCanvas');
        var stage = root.querySelector('.xp-globe__stage');
        var panel = doc.getElementById('xpDestPanel');
        var strip = doc.getElementById('xpDestList');
        var tip = doc.getElementById('xpGlobeTip');
        var hint = root.querySelector('.xp-globe__hint');
        var spinBtn = doc.getElementById('xpGlobeSpin');
        if (!canvas || !stage || !panel || !strip) return;

        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        /* ------------------------- Geometry preparation ------------------- */
        var rawDots = window.VGAF_WORLD_DOTS || [];
        var dotCount = Math.floor(rawDots.length / 3);
        var vx = new Float32Array(dotCount);
        var vy = new Float32Array(dotCount);
        var vz = new Float32Array(dotCount);
        var rx = new Float32Array(dotCount);
        var ry = new Float32Array(dotCount);
        var rz = new Float32Array(dotCount);
        var groups = {};
        for (var di = 0; di < dotCount; di += 1) {
            var lonD = (rawDots[di * 3] / 2) * RAD;
            var latD = (rawDots[di * 3 + 1] / 2) * RAD;
            var tag = rawDots[di * 3 + 2];
            var cp = Math.cos(latD);
            vx[di] = cp * Math.sin(lonD);
            vy[di] = Math.sin(latD);
            vz[di] = cp * Math.cos(lonD);
            if (!groups[tag]) groups[tag] = [];
            groups[tag].push(di);
        }

        // Graticule polylines (lat/lon grid).
        var graticule = [];
        function buildGraticule() {
            var lines = [];
            var latList = [-60, -30, 0, 30, 60];
            var lonList = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
            var i, j, a, vec;
            for (i = 0; i < latList.length; i += 1) {
                var line = { x: [], y: [], z: [] };
                for (j = 0; j <= 60; j += 1) {
                    vec = vecFromLL(latList[i], (j / 60) * 360 - 180);
                    line.x.push(vec.x); line.y.push(vec.y); line.z.push(vec.z);
                }
                lines.push(line);
            }
            for (i = 0; i < lonList.length; i += 1) {
                var mline = { x: [], y: [], z: [] };
                for (j = 0; j <= 32; j += 1) {
                    vec = vecFromLL(-80 + (j / 32) * 160, lonList[i]);
                    mline.x.push(vec.x); mline.y.push(vec.y); mline.z.push(vec.z);
                }
                lines.push(mline);
            }
            for (a = 0; a < lines.length; a += 1) {
                lines[a].x = new Float32Array(lines[a].x);
                lines[a].y = new Float32Array(lines[a].y);
                lines[a].z = new Float32Array(lines[a].z);
            }
            return lines;
        }
        graticule = buildGraticule();

        var originVec = vecFromLL(ORIGIN.lat, ORIGIN.lon);
        var destVecs = [];
        var arcs = [];
        for (var d0 = 0; d0 < DESTINATIONS.length; d0 += 1) {
            var dv = vecFromLL(DESTINATIONS[d0].lat, DESTINATIONS[d0].lon);
            destVecs.push(dv);
            arcs.push(makeArc(originVec, dv));
        }

        var selectedTag = DESTINATIONS[0].tag;
        for (var d1 = 0; d1 < DESTINATIONS.length; d1 += 1) {
            DESTINATIONS[d1].tag = DESTINATIONS[d1].tag || (d1 + 2);
        }

        /* --------------------------- DOM + state -------------------------- */
        var selected = 0;
        var hoverIdx = -1;
        var W = 0, H = 0, DPR = 1, cx = 0, cy = 0, Rpx = 0;
        var canvasReady = false;
        var grads = null;
        var gradDark = null;

        var yaw = 0.55;
        var tilt = 0.42;
        var targetYaw = yaw;
        var targetTilt = tilt;
        var easing = false;
        var autoRotate = !reduceMotion;
        var introPending = !reduceMotion;
        var introStart = 0;
        var velY = 0, velT = 0;
        var dragging = false;
        var activeId = null;
        var lastX = 0, lastY = 0, moved = 0;

        var running = false;
        var rafId = 0;
        var lastT = 0;
        var inView = false;

        var hitX = new Float32Array(DESTINATIONS.length);
        var hitY = new Float32Array(DESTINATIONS.length);
        var hitZ = new Float32Array(DESTINATIONS.length);
        for (var h0 = 0; h0 < DESTINATIONS.length; h0 += 1) hitX[h0] = -9999;

        function hideHint() {
            if (hint) hint.classList.add('is-hidden');
        }

        function hideTip() {
            hoverIdx = -1;
            if (tip) tip.classList.remove('is-visible');
            canvas.style.cursor = 'grab';
        }

        function buildGradients(dark) {
            var g;
            // Outer aura
            g = ctx.createRadialGradient(cx, cy, Rpx * 0.82, cx, cy, Rpx * 1.65);
            if (dark) {
                g.addColorStop(0, 'rgba(255, 69, 58, 0.26)');
                g.addColorStop(0.55, 'rgba(195, 0, 0, 0.08)');
                g.addColorStop(1, 'rgba(195, 0, 0, 0)');
            } else {
                g.addColorStop(0, 'rgba(195, 0, 0, 0.16)');
                g.addColorStop(0.55, 'rgba(227, 160, 75, 0.08)');
                g.addColorStop(1, 'rgba(227, 160, 75, 0)');
            }
            var aura = g;

            // Sphere body
            g = ctx.createRadialGradient(cx - Rpx * 0.36, cy - Rpx * 0.42, Rpx * 0.08, cx, cy, Rpx * 1.06);
            if (dark) {
                g.addColorStop(0, '#352B2B');
                g.addColorStop(0.5, '#1B1616');
                g.addColorStop(1, '#080606');
            } else {
                g.addColorStop(0, '#FFFFFF');
                g.addColorStop(0.55, '#F9F0EE');
                g.addColorStop(1, '#EAD8D4');
            }
            var ocean = g;

            // Terminator shade (bottom-right)
            g = ctx.createRadialGradient(cx - Rpx * 0.45, cy - Rpx * 0.5, Rpx * 0.25, cx, cy, Rpx * 1.08);
            if (dark) {
                g.addColorStop(0, 'rgba(0,0,0,0)');
                g.addColorStop(0.62, 'rgba(0,0,0,0.10)');
                g.addColorStop(1, 'rgba(0,0,0,0.55)');
            } else {
                g.addColorStop(0, 'rgba(0,0,0,0)');
                g.addColorStop(0.62, 'rgba(120, 40, 40, 0.04)');
                g.addColorStop(1, 'rgba(120, 30, 30, 0.22)');
            }
            var shade = g;

            grads = { aura: aura, ocean: ocean, shade: shade };
            gradDark = dark;
        }

        function renderFrame(now) {
            if (!canvasReady || !W || !H) return;
            var dark = doc.body.classList.contains('dark-mode');
            if (!grads || gradDark !== dark) buildGradients(dark);

            var cosY = Math.cos(yaw);
            var sinY = Math.sin(yaw);
            var cosT = Math.cos(tilt);
            var sinT = Math.sin(tilt);

            ctx.clearRect(0, 0, W, H);

            // Ambient aura
            ctx.fillStyle = grads.aura;
            ctx.fillRect(0, 0, W, H);

            // Globe body
            ctx.beginPath();
            ctx.arc(cx, cy, Rpx, 0, TAU);
            ctx.fillStyle = grads.ocean;
            ctx.fill();

            // Graticule (front hemisphere only)
            ctx.beginPath();
            for (var gi = 0; gi < graticule.length; gi += 1) {
                var gl = graticule[gi];
                var started = false;
                for (var gj = 0; gj < gl.x.length; gj += 1) {
                    var gx = gl.x[gj], gy = gl.y[gj], gz = gl.z[gj];
                    var gx1 = gx * cosY - gz * sinY;
                    var gz1 = gx * sinY + gz * cosY;
                    var gy1 = gy * cosT - gz1 * sinT;
                    var gz2 = gy * sinT + gz1 * cosT;
                    if (gz2 > 0.02) {
                        var gsx = cx + gx1 * Rpx;
                        var gsy = cy - gy1 * Rpx;
                        if (!started) { ctx.moveTo(gsx, gsy); started = true; }
                        else ctx.lineTo(gsx, gsy);
                    } else {
                        started = false;
                    }
                }
            }
            ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.075)' : 'rgba(195, 0, 0, 0.10)';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Terminator shade
            ctx.beginPath();
            ctx.arc(cx, cy, Rpx, 0, TAU);
            ctx.fillStyle = grads.shade;
            ctx.fill();

            // Rotate every dot once per frame
            for (var i = 0; i < dotCount; i += 1) {
                var x = vx[i], y = vy[i], z = vz[i];
                var x1 = x * cosY - z * sinY;
                var z1 = x * sinY + z * cosY;
                rx[i] = x1;
                ry[i] = y * cosT - z1 * sinT;
                rz[i] = y * sinT + z1 * cosT;
            }

            var baseSize = Math.max(1.25, Rpx * 0.0125);
            var baseNear = dark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(195, 0, 0, 0.30)';
            var baseLimb = dark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(195, 0, 0, 0.13)';
            var destColor = dark ? 'rgba(255, 126, 114, 0.88)' : 'rgba(195, 0, 0, 0.80)';
            var selectedColor = dark ? '#FF7A6E' : '#C30000';
            var originColor = dark ? '#F2B45E' : '#B87722';

            function drawGroup(indices, color, zMin, zMax, sizeFactor) {
                if (!indices || !indices.length) return;
                ctx.beginPath();
                for (var k = 0; k < indices.length; k += 1) {
                    var idx = indices[k];
                    var dz = rz[idx];
                    if (dz < zMin || dz >= zMax) continue;
                    var s = baseSize * sizeFactor * (0.62 + 0.48 * dz);
                    var sx = cx + rx[idx] * Rpx;
                    var sy = cy - ry[idx] * Rpx;
                    ctx.rect(sx - s * 0.5, sy - s * 0.5, s, s);
                }
                ctx.fillStyle = color;
                ctx.fill();
            }

            // Base land dots: limb + near passes
            if (groups[0]) {
                drawGroup(groups[0], baseLimb, 0.02, 0.4, 0.82);
                drawGroup(groups[0], baseNear, 0.4, 1.2, 1);
            }

            // All destination countries
            for (var d2 = 0; d2 < DESTINATIONS.length; d2 += 1) {
                var dt = DESTINATIONS[d2].tag;
                if (dt !== selectedTag && groups[dt]) {
                    drawGroup(groups[dt], destColor, 0.02, 1.2, 1.4);
                }
            }
            // Selected country
            if (groups[selectedTag]) {
                drawGroup(groups[selectedTag], selectedColor, 0.02, 1.2, 1.62);
            }
            // Origin country (Afghanistan)
            if (groups[ORIGIN.tag]) {
                drawGroup(groups[ORIGIN.tag], originColor, 0.02, 1.2, 1.35);
            }

            // Great-circle flight arcs
            ctx.lineCap = 'round';
            for (var a = 0; a < arcs.length; a += 1) {
                if (a === selected) continue;
                var arcA = arcs[a];
                ctx.beginPath();
                var segOn = false;
                for (var ak = 0; ak <= arcA.count; ak += 1) {
                    var ax = arcA.x[ak], ay = arcA.y[ak], az = arcA.z[ak];
                    var ax1 = ax * cosY - az * sinY;
                    var az1 = ax * sinY + az * cosY;
                    var ay1 = ay * cosT - az1 * sinT;
                    var az2 = ay * sinT + az1 * cosT;
                    if (az2 > 0.08) {
                        var asx = cx + ax1 * Rpx;
                        var asy = cy - ay1 * Rpx;
                        if (!segOn) { ctx.moveTo(asx, asy); segOn = true; }
                        else ctx.lineTo(asx, asy);
                    } else {
                        segOn = false;
                    }
                }
                ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(195, 0, 0, 0.17)';
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            // Selected route (highlighted) + travelling pulse
            if (arcs[selected]) {
                var arcS = arcs[selected];
                ctx.beginPath();
                var segS = false;
                var pulseX = 0, pulseY = 0, pulseVisible = false;
                var pulseIdx = reduceMotion ? Math.floor(arcS.count * 0.55)
                    : Math.floor((((now * 0.00042) % 1)) * arcS.count);
                for (var sk = 0; sk <= arcS.count; sk += 1) {
                    var sx0 = arcS.x[sk], sy0 = arcS.y[sk], sz0 = arcS.z[sk];
                    var sx1 = sx0 * cosY - sz0 * sinY;
                    var sz1 = sx0 * sinY + sz0 * cosY;
                    var sy1 = sy0 * cosT - sz1 * sinT;
                    var sz2 = sy0 * sinT + sz1 * cosT;
                    if (sz2 > 0.08) {
                        var px = cx + sx1 * Rpx;
                        var py = cy - sy1 * Rpx;
                        if (!segS) { ctx.moveTo(px, py); segS = true; }
                        else ctx.lineTo(px, py);
                        if (sk === pulseIdx) { pulseX = px; pulseY = py; pulseVisible = true; }
                    } else {
                        segS = false;
                    }
                }
                ctx.strokeStyle = dark ? 'rgba(255, 110, 98, 0.22)' : 'rgba(195, 0, 0, 0.18)';
                ctx.lineWidth = 5;
                ctx.stroke();
                ctx.strokeStyle = dark ? 'rgba(255, 122, 110, 0.95)' : 'rgba(195, 0, 0, 0.9)';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                if (pulseVisible) {
                    ctx.beginPath();
                    ctx.arc(pulseX, pulseY, 7, 0, TAU);
                    ctx.fillStyle = dark ? 'rgba(255, 122, 110, 0.22)' : 'rgba(195, 0, 0, 0.16)';
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(pulseX, pulseY, 2.6, 0, TAU);
                    ctx.fillStyle = dark ? '#FFB4AC' : '#C30000';
                    ctx.fill();
                }
            }

            // Destination markers + hit targets
            var pulseT = reduceMotion ? 0 : ((now % 2300) / 2300);
            var markerRing = dark ? 'rgba(20, 16, 16, 0.85)' : 'rgba(255, 255, 255, 0.92)';
            for (var m = 0; m < DESTINATIONS.length; m += 1) {
                var mv = destVecs[m];
                var mx1 = mv.x * cosY - mv.z * sinY;
                var mz1 = mv.x * sinY + mv.z * cosY;
                var my1 = mv.y * cosT - mz1 * sinT;
                var mz2 = mv.y * sinT + mz1 * cosT;
                if (mz2 <= 0.06) {
                    hitX[m] = -9999;
                    continue;
                }
                var msx = cx + mx1 * Rpx;
                var msy = cy - my1 * Rpx;
                hitX[m] = msx;
                hitY[m] = msy;
                hitZ[m] = mz2;
                var isSel = m === selected;
                var isHover = m === hoverIdx;

                if (isSel) {
                    // Pulse ring (two waves)
                    if (!reduceMotion) {
                        for (var w = 0; w < 2; w += 1) {
                            var wt = (pulseT + w * 0.5) % 1;
                            ctx.beginPath();
                            ctx.arc(msx, msy, 10 + wt * 22, 0, TAU);
                            ctx.strokeStyle = dark
                                ? 'rgba(255, 122, 110, ' + ((1 - wt) * 0.55).toFixed(3) + ')'
                                : 'rgba(195, 0, 0, ' + ((1 - wt) * 0.45).toFixed(3) + ')';
                            ctx.lineWidth = 1.6;
                            ctx.stroke();
                        }
                    }
                    ctx.beginPath();
                    ctx.arc(msx, msy, 9.5, 0, TAU);
                    ctx.fillStyle = markerRing;
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(msx, msy, 5.6, 0, TAU);
                    ctx.fillStyle = selectedColor;
                    ctx.fill();
                } else {
                    var r = isHover ? 5.4 : 3.8;
                    ctx.beginPath();
                    ctx.arc(msx, msy, r + 1.6, 0, TAU);
                    ctx.fillStyle = markerRing;
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(msx, msy, r, 0, TAU);
                    ctx.fillStyle = isHover ? selectedColor : destColor;
                    ctx.fill();
                }
            }

            // Origin marker (Kabul)
            var ox1 = originVec.x * cosY - originVec.z * sinY;
            var oz1 = originVec.x * sinY + originVec.z * cosY;
            var oy1 = originVec.y * cosT - oz1 * sinT;
            var oz2 = originVec.y * sinT + oz1 * cosT;
            if (oz2 > 0.06) {
                var osx = cx + ox1 * Rpx;
                var osy = cy - oy1 * Rpx;
                if (!reduceMotion) {
                    for (var ow = 0; ow < 2; ow += 1) {
                        var ot = (pulseT + ow * 0.5) % 1;
                        ctx.beginPath();
                        ctx.arc(osx, osy, 7 + ot * 16, 0, TAU);
                        ctx.strokeStyle = dark
                            ? 'rgba(242, 180, 94, ' + ((1 - ot) * 0.6).toFixed(3) + ')'
                            : 'rgba(184, 119, 34, ' + ((1 - ot) * 0.5).toFixed(3) + ')';
                        ctx.lineWidth = 1.5;
                        ctx.stroke();
                    }
                }
                ctx.beginPath();
                ctx.arc(osx, osy, 7, 0, TAU);
                ctx.fillStyle = markerRing;
                ctx.fill();
                ctx.beginPath();
                ctx.arc(osx, osy, 4.1, 0, TAU);
                ctx.fillStyle = originColor;
                ctx.fill();
            }

            // Rim
            ctx.beginPath();
            ctx.arc(cx, cy, Rpx, 0, TAU);
            ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(195, 0, 0, 0.18)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }

        /* ---------------------------- Animation --------------------------- */
        function update(now, dt) {
            if (introPending) {
                if (!introStart) introStart = now;
                var t = Math.min(1, (now - introStart) / 1700);
                var e = 1 - Math.pow(1 - t, 3);
                yaw = 0.55 + (1 - e) * 1.2;
                if (t >= 1) {
                    introPending = false;
                    introStart = 0;
                    yaw = 0.55;
                }
                return;
            }
            if (dragging) return;
            if (easing) {
                var k = 1 - Math.exp(-dt * 0.0046);
                yaw += (targetYaw - yaw) * k;
                tilt += (targetTilt - tilt) * k;
                if (Math.abs(targetYaw - yaw) < 0.004 && Math.abs(targetTilt - tilt) < 0.004) {
                    yaw = targetYaw;
                    tilt = targetTilt;
                    easing = false;
                }
            } else {
                if (Math.abs(velY) > 0.00006 || Math.abs(velT) > 0.00006) {
                    yaw += velY;
                    tilt += velT;
                    var damp = Math.pow(0.93, dt / 16.67);
                    velY *= damp;
                    velT *= damp;
                } else {
                    velY = 0;
                    velT = 0;
                }
                if (autoRotate) {
                    yaw += dt * 0.000042;
                    tilt += (0.42 - tilt) * (1 - Math.exp(-dt * 0.002));
                }
            }
            tilt = clamp(tilt, -1.05, 1.15);
        }

        function shouldRun() {
            return inView && !doc.hidden && canvasReady && (!reduceMotion || autoRotate || easing || dragging);
        }

        function frame(now) {
            rafId = 0;
            if (!running) return;
            if (!shouldRun()) {
                running = false;
                return;
            }
            if (!lastT) lastT = now;
            var dt = Math.min(50, now - lastT);
            lastT = now;
            update(now, dt);
            renderFrame(now);
            if (running) rafId = window.requestAnimationFrame(frame);
        }

        function start() {
            if (running || !shouldRun()) return;
            running = true;
            lastT = 0;
            if (!rafId) rafId = window.requestAnimationFrame(frame);
        }

        function stop() {
            running = false;
            if (rafId) window.cancelAnimationFrame(rafId);
            rafId = 0;
        }

        /* ------------------------------ Panel ----------------------------- */
        function perk(icon, text) {
            if (!text) return '';
            return '<li><i data-lucide="' + icon + '"></i><span>' + esc(text) + '</span></li>';
        }

        function renderPanel() {
            var lang = getLang();
            var d = DESTINATIONS[selected];
            if (!d) return;
            var name = d.name[lang] || d.name.en;
            var city = d.city[lang] || d.city.en;
            var desc = d.desc[lang] || d.desc.en;
            var flagUrl = 'https://flagcdn.com/w80/' + d.flag + '.png';

            panel.innerHTML =
                '<span class="xp-dest__badge"><span class="xp-dest__badge-dot"></span>' + esc(tr('globeActive', 'Active program')) + '</span>' +
                '<div class="xp-dest__head">' +
                    '<span class="xp-dest__flag-wrap">' +
                        '<img class="xp-dest__flag" src="' + esc(flagUrl) + '" alt="" width="64" height="44" loading="lazy" decoding="async">' +
                        '<span class="xp-dest__code">' + esc(d.code) + '</span>' +
                    '</span>' +
                    '<div class="xp-dest__ident">' +
                        '<h3 class="xp-dest__name">' + esc(name) + '</h3>' +
                        '<span class="xp-dest__city"><i data-lucide="map-pin"></i>' + esc(city) + '</span>' +
                    '</div>' +
                '</div>' +
                '<p class="xp-dest__desc">' + esc(desc) + '</p>' +
                '<ul class="xp-dest__perks">' +
                    perk('file-check-2', tr('globePerk1')) +
                    perk('shield-check', tr('globePerk2')) +
                    perk('plane', tr('globePerk3')) +
                '</ul>' +
                '<div class="xp-dest__actions">' +
                    '<a class="xp-btn xp-btn--primary" href="/humanitarian-visa"><span>' + esc(tr('globeCta', 'View visa program')) + '</span><i data-lucide="arrow-right"></i></a>' +
                    '<a class="xp-btn xp-btn--ghost" href="/contact">' + esc(tr('globeCta2', 'Free consultation')) + '</a>' +
                '</div>' +
                '<div class="xp-dest__foot">' +
                    '<span>' + esc(tr('globeOrigin', 'Kabul, Afghanistan')) + '</span>' +
                    '<i data-lucide="plane"></i>' +
                    '<span>' + esc(city) + ' · ' + esc(name) + '</span>' +
                '</div>';

            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                try { window.lucide.createIcons(); } catch (e) { /* ignore */ }
            }
        }

        function renderChips() {
            var lang = getLang();
            strip.innerHTML = DESTINATIONS.map(function (d, i) {
                var name = d.name[lang] || d.name.en;
                var active = i === selected;
                return '<button type="button" class="xp-dest-chip' + (active ? ' is-active' : '') + '" data-dest="' + i + '" aria-pressed="' + active + '">' +
                    '<img src="https://flagcdn.com/w40/' + d.flag + '.png" alt="" width="21" height="15" loading="lazy" decoding="async">' +
                    '<span>' + esc(name) + '</span></button>';
            }).join('');
        }

        function syncStaticLabels() {
            canvas.setAttribute('aria-label', tr('globeCanvasLabel', 'Interactive 3D globe of visa destinations'));
            strip.setAttribute('aria-label', tr('globeListLabel', 'Choose a destination'));
        }

        // Hide broken flag images so the country code / label stays clean.
        function guardImages(container) {
            container.addEventListener('error', function (event) {
                var target = event.target;
                if (target && target.tagName === 'IMG' && target.classList.contains('xp-dest__flag')) {
                    target.style.display = 'none';
                }
            }, true);
            container.addEventListener('error', function (event) {
                var target = event.target;
                if (target && target.tagName === 'IMG') target.style.visibility = 'hidden';
            }, true);
        }
        guardImages(panel);
        guardImages(strip);

        function updateSpinUI() {
            if (!spinBtn) return;
            spinBtn.classList.toggle('is-on', autoRotate);
            spinBtn.setAttribute('aria-pressed', String(autoRotate));
        }

        function selectDest(index, focusGlobe) {
            if (index < 0 || index >= DESTINATIONS.length) return;
            if (selected !== index) {
                selected = index;
                selectedTag = DESTINATIONS[index].tag;
                renderPanel();
                renderChips();
            }
            hideHint();
            hideTip();
            if (focusGlobe) {
                autoRotate = false;
                introPending = false;
                introStart = 0;
                velY = 0;
                velT = 0;
                var d = DESTINATIONS[index];
                var ty = d.lon * RAD;
                var tt = clamp(d.lat * RAD, -0.95, 1.05);
                while (ty - yaw > Math.PI) ty -= TAU;
                while (ty - yaw < -Math.PI) ty += TAU;
                targetYaw = ty;
                targetTilt = tt;
                easing = true;
                if (reduceMotion) {
                    yaw = targetYaw;
                    tilt = targetTilt;
                    easing = false;
                }
                updateSpinUI();
                var activeChip = strip.querySelector('.xp-dest-chip.is-active');
                if (activeChip && typeof activeChip.scrollIntoView === 'function') {
                    try {
                        activeChip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
                    } catch (e) { /* ignore */ }
                }
            }
            if (!running) renderFrame(performance.now());
            if (shouldRun()) start();
            if (reduceMotion && !running) renderFrame(performance.now());
        }

        strip.addEventListener('click', function (event) {
            var chip = event.target && event.target.closest ? event.target.closest('[data-dest]') : null;
            if (!chip) return;
            selectDest(Number(chip.getAttribute('data-dest')), true);
        });

        if (spinBtn) {
            spinBtn.addEventListener('click', function () {
                autoRotate = !autoRotate;
                easing = false;
                introPending = false;
                introStart = 0;
                velY = 0;
                velT = 0;
                if (autoRotate) targetTilt = 0.42;
                updateSpinUI();
                hideHint();
                hideTip();
                if (shouldRun()) start();
                else if (reduceMotion) renderFrame(performance.now());
            });
        }

        /* ---------------------------- Pointer ----------------------------- */
        function canvasPoint(event) {
            var rect = canvas.getBoundingClientRect();
            return { x: event.clientX - rect.left, y: event.clientY - rect.top };
        }

        function hitTest(px, py) {
            var best = -1;
            var bestDist = 1e9;
            var threshold = Math.max(22, Math.min(34, Rpx * 0.14));
            for (var i = 0; i < DESTINATIONS.length; i += 1) {
                if (hitX[i] < -9000) continue;
                var dx = px - hitX[i];
                var dy = py - hitY[i];
                var dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < threshold && dist < bestDist) {
                    bestDist = dist;
                    best = i;
                }
            }
            return best;
        }

        function updateHover(event) {
            var p = canvasPoint(event);
            var idx = hitTest(p.x, p.y);
            if (idx !== hoverIdx) {
                hoverIdx = idx;
                if (idx >= 0) {
                    var lang = getLang();
                    var d = DESTINATIONS[idx];
                    if (tip) tip.textContent = d.name[lang] || d.name.en;
                }
            }
            canvas.style.cursor = idx >= 0 ? 'pointer' : 'grab';
            if (tip) {
                var show = idx >= 0 && hitX[idx] > -9000;
                tip.classList.toggle('is-visible', show);
                if (show) {
                    var tx = clamp(hitX[idx], 56, Math.max(56, W - 56));
                    var ty = Math.max(46, hitY[idx] - 10);
                    tip.style.left = tx.toFixed(1) + 'px';
                    tip.style.top = ty.toFixed(1) + 'px';
                }
            }
        }

        canvas.addEventListener('pointerdown', function (event) {
            if (event.pointerType === 'mouse' && event.button !== 0) return;
            activeId = event.pointerId;
            dragging = true;
            moved = 0;
            lastX = event.clientX;
            lastY = event.clientY;
            introPending = false;
            introStart = 0;
            easing = false;
            autoRotate = false;
            velY = 0;
            velT = 0;
            stage.classList.add('is-dragging');
            hideHint();
            hideTip();
            updateSpinUI();
            try { canvas.setPointerCapture(activeId); } catch (e) { /* ignore */ }
            if (reduceMotion) renderFrame(performance.now());
        });

        canvas.addEventListener('pointermove', function (event) {
            if (activeId === event.pointerId) {
                var dx = event.clientX - lastX;
                var dy = event.clientY - lastY;
                lastX = event.clientX;
                lastY = event.clientY;
                moved += Math.abs(dx) + Math.abs(dy);
                if (Rpx > 0) {
                    var ry = -dx / Rpx;
                    var rt = dy / Rpx;
                    yaw += ry;
                    tilt = clamp(tilt + rt, -1.05, 1.15);
                    velY = clamp(ry * 0.6, -0.14, 0.14);
                    velT = clamp(rt * 0.6, -0.12, 0.12);
                    if (tilt <= -1.05 || tilt >= 1.15) velT = 0;
                }
                if (reduceMotion) renderFrame(performance.now());
                return;
            }
            if (event.pointerType === 'mouse' && !dragging) updateHover(event);
        });

        function endDrag(event) {
            if (activeId !== event.pointerId) return;
            activeId = null;
            dragging = false;
            stage.classList.remove('is-dragging');
            try { canvas.releasePointerCapture(event.pointerId); } catch (e) { /* ignore */ }
            if (moved < 9) {
                velY = 0;
                velT = 0;
                var p = canvasPoint(event);
                var idx = hitTest(p.x, p.y);
                if (idx >= 0) selectDest(idx, true);
            }
            if (!running) renderFrame(performance.now());
            if (shouldRun()) start();
        }
        canvas.addEventListener('pointerup', endDrag);
        canvas.addEventListener('pointercancel', function (event) {
            if (activeId !== event.pointerId) return;
            activeId = null;
            dragging = false;
            velY = 0;
            velT = 0;
            stage.classList.remove('is-dragging');
        });
        canvas.addEventListener('pointerleave', function () {
            if (activeId === null) hideTip();
        });

        /* ----------------------------- Sizing ----------------------------- */
        function resize() {
            var rect = canvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            var w = Math.round(rect.width);
            var h = Math.round(rect.height);
            if (w === W && h === H && dpr === DPR && canvasReady) {
                if (!running) renderFrame(performance.now());
                return;
            }
            canvasReady = true;
            W = w;
            H = h;
            DPR = dpr;
            canvas.width = Math.round(W * DPR);
            canvas.height = Math.round(H * DPR);
            ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
            cx = W * 0.5;
            cy = H * 0.5;
            Rpx = Math.min(W, H) * 0.385;
            grads = null;
            renderFrame(performance.now());
        }

        if ('ResizeObserver' in window) {
            var ro = new ResizeObserver(function () { resize(); });
            ro.observe(stage);
        } else {
            window.addEventListener('resize', resize, { passive: true });
        }

        /* ------------------------ Visibility control ---------------------- */
        if ('IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                inView = entries[0].isIntersecting;
                if (inView) start();
                else stop();
            }, { rootMargin: '120px 0px' });
            io.observe(stage);
        } else {
            inView = true;
        }

        doc.addEventListener('visibilitychange', function () {
            if (doc.hidden) stop();
            else if (inView) start();
        });

        /* ------------------------------ Events ---------------------------- */
        window.addEventListener('vgaf:langchange', function () {
            syncStaticLabels();
            renderPanel();
            renderChips();
            hideTip();
        });

        window.addEventListener('vgaf:themechange', function () {
            gradDark = null;
            if (!running) renderFrame(performance.now());
        });

        window.addEventListener('resize', function () {
            if (!('ResizeObserver' in window)) return;
            if (!running) renderFrame(performance.now());
        }, { passive: true });

        /* ------------------------------- Boot ----------------------------- */
        renderPanel();
        renderChips();
        syncStaticLabels();
        updateSpinUI();
        resize();
        if (inView) start();
    }

    /* ======================================================================
       3. CURRENT VISA COUNTRIES — live list from Supabase public_items
       ====================================================================== */
    function initCountries() {
        var root = doc.getElementById('xpCountries');
        var grid = doc.getElementById('xpCountryList');
        var countEl = doc.getElementById('xpCountriesCount');
        var errorEl = doc.getElementById('xpCountriesError');
        var emptyEl = doc.getElementById('xpCountriesEmpty');
        var retryBtn = doc.getElementById('xpCountriesRetry');
        if (!root || !grid) return null;

        var state = { loading: false, loaded: false, error: false, items: [] };

        function metaContent(name) {
            var el = doc.querySelector ? doc.querySelector('meta[name="' + name + '"]') : null;
            return el && el.content ? String(el.content).trim() : '';
        }

        var SUPA_URL = metaContent('vgaf-supabase-url').replace(/\/+$/, '');
        var SUPA_KEY = metaContent('vgaf-supabase-key');

        function pickLang(value, lang) {
            if (value == null) return '';
            if (typeof value === 'string') return value;
            if (typeof value === 'object') {
                return value[lang] || value.en || value.fa || value.ps || '';
            }
            return String(value);
        }

        function pickName(data, lang) {
            return pickLang(data.country_name, lang) || pickLang(data.title, lang);
        }

        function pickProgram(data, lang) {
            var title = pickLang(data.title, lang);
            var name = pickName(data, lang);
            return title && title !== name ? title : '';
        }

        function flagUrlFor(data) {
            if (data.flag_url) return String(data.flag_url);
            var code = String(data.country_code || '').trim().toLowerCase();
            if (/^[a-z]{2}$/.test(code)) return 'https://flagcdn.com/w80/' + code + '.png';
            return '';
        }

        function flagInitials(data) {
            var en = pickLang(data.country_name, 'en') || pickLang(data.title, 'en');
            var word = String(en).replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
            return word || 'VG';
        }

        function skeletonHTML() {
            var out = '';
            for (var i = 0; i < 4; i += 1) {
                out += '<div class="xp-country xp-country--skeleton" aria-hidden="true">' +
                    '<span class="xp-country__flag xp-skel xp-skel--flag"></span>' +
                    '<span class="xp-country__body">' +
                        '<span class="xp-skel xp-skel--line xp-skel--w60"></span>' +
                        '<span class="xp-skel xp-skel--line xp-skel--w90"></span>' +
                        '<span class="xp-skel xp-skel--line xp-skel--w40"></span>' +
                    '</span>' +
                '</div>';
            }
            return out;
        }

        function render() {
            var lang = getLang();

            if (state.loading) {
                grid.innerHTML = skeletonHTML();
                grid.setAttribute('aria-busy', 'true');
                grid.setAttribute('aria-label', tr('countriesLoading', 'Loading countries'));
                if (errorEl) errorEl.hidden = true;
                if (emptyEl) emptyEl.hidden = true;
                if (countEl) countEl.hidden = true;
                return;
            }

            grid.setAttribute('aria-busy', 'false');
            grid.setAttribute('aria-label', tr('countriesListLabel', 'Visa countries'));

            if (state.error) {
                grid.innerHTML = '';
                if (errorEl) errorEl.hidden = false;
                if (emptyEl) emptyEl.hidden = true;
                if (countEl) countEl.hidden = true;
                return;
            }

            if (errorEl) errorEl.hidden = true;

            if (!state.items.length) {
                grid.innerHTML = '';
                if (emptyEl) emptyEl.hidden = false;
                if (countEl) countEl.hidden = true;
                return;
            }

            if (emptyEl) emptyEl.hidden = true;

            grid.innerHTML = state.items.map(function (item) {
                var data = (item && item.data) || {};
                var name = pickName(data, lang) || tr('countriesUntitled', 'Visa program');
                var program = pickProgram(data, lang);
                var img = flagUrlFor(data);
                var initials = flagInitials(data);
                var id = item && item.id != null ? item.id : '';
                var href = '/visa-program?id=' + encodeURIComponent(String(id));
                return '<a class="xp-country" href="' + esc(href) + '">' +
                    '<span class="xp-country__flag">' +
                        '<span class="xp-country__flag-fallback" aria-hidden="true">' + esc(initials) + '</span>' +
                        (img ? '<img class="xp-country__flag-img" src="' + esc(img) + '" alt="" width="60" height="42" loading="lazy" decoding="async">' : '') +
                    '</span>' +
                    '<span class="xp-country__body">' +
                        '<span class="xp-country__name">' + esc(name) + '</span>' +
                        (program ? '<span class="xp-country__program">' + esc(program) + '</span>' : '') +
                        '<span class="xp-country__more">' +
                            '<span>' + esc(tr('countriesView', 'View program')) + '</span>' +
                            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>' +
                        '</span>' +
                    '</span>' +
                '</a>';
            }).join('');

            if (countEl) {
                countEl.hidden = false;
                countEl.innerHTML = '<strong>' + esc(localDigits(state.items.length)) + '</strong> ' + esc(tr('countriesWord', 'countries'));
            }
        }

        function load() {
            if (state.loading) return Promise.resolve();
            state.loading = true;
            state.error = false;
            render();

            if (!SUPA_URL || !SUPA_KEY || typeof fetch !== 'function') {
                state.loading = false;
                state.error = true;
                render();
                return Promise.resolve();
            }

            return fetch(SUPA_URL + '/rest/v1/rpc/public_items', {
                method: 'POST',
                headers: {
                    'apikey': SUPA_KEY,
                    'Authorization': 'Bearer ' + SUPA_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ p_kind: 'visa' })
            }).then(function (res) {
                if (!res || !res.ok) throw new Error('HTTP error');
                return res.json();
            }).then(function (data) {
                var items = data && Array.isArray(data.items) ? data.items : (Array.isArray(data) ? data : []);
                state.items = items.filter(function (it) { return it && (it.data || it.id != null); });
                state.error = false;
            }).catch(function () {
                state.items = [];
                state.error = true;
            }).then(function () {
                state.loading = false;
                state.loaded = true;
                render();
            });
        }

        grid.addEventListener('error', function (event) {
            var target = event.target;
            if (target && target.tagName === 'IMG') target.style.display = 'none';
        }, true);

        if (retryBtn) {
            retryBtn.addEventListener('click', function () { load(); });
        }

        window.addEventListener('online', function () {
            if (state.error) load();
        });

        window.addEventListener('vgaf:langchange', function () {
            render();
        });

        load();

        return { reload: load };
    }

    /* ======================================================================
       BOOT
       ====================================================================== */
    function boot() {
        var journey = initJourney();
        initGlobe();
        var countries = initCountries();

        window.addEventListener('vgaf:langchange', function () {
            if (journey) journey.refreshLang();
        });

        window.VGAFExperience = {
            refresh: function () {
                if (journey) journey.refresh();
            },
            reloadCountries: function () {
                if (countries) countries.reload();
            }
        };
    }

    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
