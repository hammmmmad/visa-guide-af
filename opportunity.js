'use strict';

/* ==========================================================================
   VISA GUIDE AF — Jobs & Scholarships public experience (Persian / English)
   - Cards, detail pages, lightbox, dynamic sections, registration & payment
   - Uses public_items / public_submit_registration and live site settings
   ========================================================================== */

(function () {
    var V = window.VGAF;
    if (!V) return;

    function T(key) { return V.t(key); }
    function L() { return V.getLang(); }
    function esc(v) { return V.esc(v); }
    function isFA() { return L() !== 'en'; }

    function safeUrl(url) {
        var s = String(url || '').trim();
        return /^https?:\/\//i.test(s) ? s : '';
    }
    function raw(data, key) { return data && data[key] != null ? data[key] : ''; }
    function fieldText(data, key, lang) {
        var value = data ? data[key] : '';
        if (value == null) return '';
        if (typeof value === 'object') return String(V.pickLang(value, lang || L()) || '').trim();
        if (typeof value === 'boolean') return value ? (isFA() ? 'بله' : 'Yes') : (isFA() ? 'خیر' : 'No');
        return String(value).trim();
    }
    function clean(data, key, lang) {
        var text = fieldText(data, key, lang);
        return V.isNA(text) ? '' : text;
    }
    function choice(value) {
        var v = String(value || '').trim();
        if (!v) return '';
        var map = {
            'full time': ['تمام‌وقت', 'Full-time'], 'full-time': ['تمام‌وقت', 'Full-time'],
            'part time': ['نیمه‌وقت', 'Part-time'], 'part-time': ['نیمه‌وقت', 'Part-time'],
            'contract': ['قراردادی', 'Contract'], 'internship': ['کارآموزی', 'Internship'], 'remote': ['دورکاری', 'Remote'],
            'yes': ['بله', 'Yes'], 'no': ['خیر', 'No'],
            'male': ['مرد', 'Male'], 'female': ['زن', 'Female'], 'any': ['هر دو', 'Any'],
            'fully funded': ['کاملاً بورسیه', 'Fully Funded'], 'partially funded': ['نیمه‌بورسیه', 'Partially Funded'],
            'self-funded': ['خودپرداخت', 'Self-Funded'], 'new announcement': ['اعلان جدید', 'New Announcement'],
            're-announcement': ['اعلام مجدد', 'Re-announcement'], 'scholarship': ['بورسیه', 'Scholarship'],
            'fellowship': ['فلوشیپ', 'Fellowship'], 'grant': ['گرنت', 'Grant'], 'award': ['جایزه', 'Award'],
            'any nationality': ['هر تابعیت', 'Any nationality']
        };
        var hit = map[v.toLowerCase()];
        return hit ? (isFA() ? hit[0] : hit[1]) : v;
    }
    function labelValue(data, key, lang) {
        var v = clean(data, key, lang);
        if (!v) return '';
        if (/^(employment_type|contract_extension|travel_required|gender|funding_type|announcement_type|category)$/.test(key)) return choice(v);
        return v;
    }
    function refOf(item) { return V.opportunityReference(item); }
    function titleOf(item) { return V.opportunityTitle(item, L()); }
    function orgOf(item) {
        var d = item.data || {};
        if (item.kind === 'job') return clean(d, 'organization');
        return clean(d, 'institution');
    }
    function countryOf(item) {
        var d = item.data || {};
        var c = clean(d, 'country') || clean(d, 'country_name');
        if (!c) return '';
        return choice(c);
    }
    function placeOf(item) {
        var d = item.data || {};
        var bits = [];
        if (item.kind === 'job') {
            var loc = clean(d, 'location');
            var city = clean(d, 'city');
            var country = clean(d, 'country');
            if (loc) bits.push(loc);
            else if (city || country) bits.push([city, country].filter(Boolean).join(', '));
        } else {
            var sl = clean(d, 'study_location');
            var sc = clean(d, 'city');
            var scountry = clean(d, 'country_name');
            if (sl) bits.push(sl);
            else if (sc || scountry) bits.push([sc, scountry].filter(Boolean).join(', '));
        }
        return bits.filter(Boolean).join(' · ');
    }
    function flagSrc(item, size) {
        var d = item.data || {};
        var custom = safeUrl(d.flag_url);
        if (custom) return custom;
        var code = String(d.country_code || '').trim().toLowerCase();
        if (/^[a-z]{2}$/.test(code)) return 'https://flagcdn.com/w' + (size || 160) + '/' + code + '.png';
        return '';
    }
    function primaryMedia(item) {
        var d = item.data || {};
        var img = safeUrl(d.image_url) || safeUrl(d.cover_image_url) || safeUrl(d.logo_url) || flagSrc(item, 320);
        if (img) return { url: img, type: safeUrl(d.logo_url) && img === safeUrl(d.logo_url) ? 'logo' : 'image' };
        return { url: '', type: 'icon' };
    }
    function thumbHtml(item, cls) {
        var d = item.data || {};
        var logo = safeUrl(d.logo_url);
        var flag = flagSrc(item, 160);
        if (logo) return '<img class="' + cls + ' is-logo" src="' + esc(logo) + '" alt="" loading="lazy">';
        if (flag) return '<img class="' + cls + ' is-flag" src="' + esc(flag) + '" alt="" loading="lazy">';
        return '<span class="' + cls + ' is-icon">' + V.icon(item.kind === 'job' ? 'briefcase' : 'graduation-cap', 24) + '</span>';
    }
    function statusInfo(item) {
        var d = item.data || {};
        var expired = V.isExpired(d.deadline);
        var featured = d.featured === true || d.featured === 'true' || d.featured === 'Yes' || d.featured === 1 || d.featured === '1';
        return { expired: expired, featured: featured, deadline: clean(d, 'deadline'), publication: clean(d, 'publication_date') };
    }
    function feeOf(item) {
        var d = item.data || {};
        var n = Number(d.fee != null ? d.fee : 0);
        return Number.isFinite(n) && n > 0 ? n : 0;
    }
    function statusChips(item) {
        var st = statusInfo(item);
        var d = item.data || {};
        var chips = [];
        if (st.expired) chips.push('<span class="vgaf-chip is-expired">' + V.icon('alert-circle', 13) + esc(T('expired')) + '</span>');
        if (st.featured && !st.expired) chips.push('<span class="vgaf-chip is-light">' + V.icon('sparkles', 13) + (isFA() ? 'ویژه' : 'Featured') + '</span>');
        if (item.kind === 'job') {
            var et = labelValue(d, 'employment_type');
            if (et) chips.push('<span class="vgaf-chip">' + V.icon('briefcase', 13) + esc(et) + '</span>');
        } else {
            if (d.level) chips.push('<span class="vgaf-chip">' + V.icon('graduation-cap', 13) + esc(V.levelLabel(d.level)) + '</span>');
            var ft = labelValue(d, 'funding_type');
            if (ft) chips.push('<span class="vgaf-chip">' + V.icon('banknote', 13) + esc(ft) + '</span>');
        }
        return chips.join('');
    }
    function categoryOrStatusText(item) {
        var d = item.data || {};
        if (item.kind === 'job') return clean(d, 'functional_area') || clean(d, 'category') || choice(clean(d, 'announcement_type'));
        return choice(clean(d, 'funding_type')) || clean(d, 'category') || (d.level ? V.levelLabel(d.level) : T('scholarship'));
    }
    function deadlineText(item) {
        var st = statusInfo(item);
        if (!st.deadline) return '';
        return st.expired ? T('deadlinePassed') : V.formatDate(st.deadline);
    }

    /* ------------------------------- Cards -------------------------------- */

    function cardHtml(item) {
        var d = item.data || {};
        var title = titleOf(item);
        var org = orgOf(item);
        var place = placeOf(item) || choice(countryOf(item));
        var st = statusInfo(item);
        var deadline = deadlineText(item);
        var fee = feeOf(item);
        var detailUrl = '/' + (item.kind === 'job' ? 'job' : 'scholarship') + '.html?id=' + encodeURIComponent(item.id);
        var wa = V.waOpportunityLink(item);
        var metaChips = [];
        if (st.publication) metaChips.push('<span class="vgaf-chip">' + V.icon('calendar', 13) + esc(T('publishedOn')) + ': ' + esc(V.formatDate(st.publication)) + '</span>');
        if (deadline) metaChips.push('<span class="vgaf-chip' + (st.expired ? ' is-expired' : '') + '">' + V.icon('calendar', 13) + esc(deadline) + '</span>');
        if (item.kind === 'job') {
            var vac = clean(d, 'vacancies');
            if (vac) metaChips.push('<span class="vgaf-chip">' + V.icon('users', 13) + esc(T('vacanciesLabel')) + ': ' + esc(vac) + '</span>');
            var salary = clean(d, 'salary');
            if (salary) metaChips.push('<span class="vgaf-chip">' + V.icon('banknote', 13) + esc(salary) + '</span>');
        } else {
            var funding = choice(clean(d, 'funding_type'));
            if (funding) metaChips.push('<span class="vgaf-chip">' + V.icon('banknote', 13) + esc(funding) + '</span>');
            var duration = clean(d, 'program_duration');
            if (duration) metaChips.push('<span class="vgaf-chip">' + V.icon('clock', 13) + esc(duration) + '</span>');
        }
        var flagSrcUrl = flagSrc(item, 80);
        var lines = [];
        if (org) lines.push('<span class="opp-card-line">' + V.icon(item.kind === 'job' ? 'briefcase' : 'graduation-cap', 15) + '<span>' + esc(org) + '</span></span>');
        if (place) lines.push('<span class="opp-card-line">' + (flagSrcUrl ? '<img class="opp-mini-flag" src="' + esc(flagSrcUrl) + '" alt="">' : V.icon('map-pin', 15)) + '<span>' + esc(place) + '</span></span>');
        var catLine = categoryOrStatusText(item);
        if (catLine) lines.push('<span class="opp-card-line">' + V.icon('layers', 15) + '<span>' + esc(catLine) + '</span></span>');
        var summary = clean(d, 'short_description') || clean(d, 'description');
        var panelId = 'opp-expand-' + String(item.id).replace(/[^a-zA-Z0-9_-]/g, '-');
        return '<article class="vgaf-card vgaf-opp-card vgaf-expandable" data-id="' + esc(item.id) + '" data-href="' + esc(detailUrl) + '">' +
            '<div class="opp-card-head"><div class="opp-card-media">' + thumbHtml(item, 'opp-thumb') + '</div><div class="opp-card-chips">' + statusChips(item) + '</div></div>' +
            '<div class="opp-card-main"><h2 class="vgaf-card-title">' + esc(title) + '</h2>' +
                '<div class="opp-card-lines">' + lines.join('') + '</div>' +
                (summary ? '<p class="vgaf-card-desc">' + esc(summary) + '</p>' : '') +
            '</div>' +
            '<div class="vgaf-card-meta">' + metaChips.join('') + '</div>' +
            '<div class="vgaf-card-actions">' +
                '<button type="button" class="opp-view-btn vgaf-expand-btn" data-expand-toggle aria-expanded="false" aria-controls="' + esc(panelId) + '">' +
                    '<span class="vgaf-expand-plus">' + V.icon('plus', 18) + '</span>' +
                    '<span class="vgaf-expand-label">' + esc(T('expandDetails')) + '</span>' +
                '</button>' +
                '<a class="vgaf-icon-btn opp-page-btn" href="' + esc(detailUrl) + '" title="' + esc(T('openDetailPage')) + '" aria-label="' + esc(T('openDetailPage')) + '">' + V.icon('arrow-up-right', 19) + '</a>' +
                '<a class="vgaf-icon-btn opp-wa-btn" href="' + esc(wa) + '" target="_blank" rel="noopener" title="' + esc(T('whatsapp')) + '" aria-label="' + esc(T('whatsapp')) + '">' + V.waIcon() + '</a>' +
            '</div>' +
            V.expandPanelHtml(panelId) +
        '</article>';
    }

    function inlineDetailHtml(item) {
        var d = item.data || {};
        var st = statusInfo(item);
        var info = item.kind === 'job' ? jobDetailsHtml(item) : scholarshipDetailsHtml(item);
        var title = titleOf(item);
        var org = orgOf(item);
        var place = placeOf(item);
        var fee = feeOf(item);
        var wa = V.waOpportunityLink(item);
        var detailPath = V.permanentUrl(item.kind, item.id);
        var chips = statusChips(item);
        if (place) chips += '<span class="vgaf-chip">' + V.icon('map-pin', 13) + esc(place) + '</span>';
        if (st.deadline) chips += '<span class="vgaf-chip' + (st.expired ? ' is-expired' : '') + '">' + V.icon('calendar', 13) + esc(deadlineText(item)) + '</span>';
        if (item.kind === 'job') {
            var salary = clean(d, 'salary');
            if (salary) chips += '<span class="vgaf-chip">' + V.icon('banknote', 13) + esc(salary) + '</span>';
        } else {
            var ft = labelValue(d, 'funding_type');
            if (ft) chips += '<span class="vgaf-chip">' + V.icon('banknote', 13) + esc(ft) + '</span>';
        }
        var officialBtn = info.officialApp
            ? '<a class="opp-action-btn" href="' + esc(info.officialApp) + '" target="_blank" rel="noopener">' + V.icon('external-link', 18) + '<span>' + esc(T('officialApplication')) + '</span></a>'
            : '<button type="button" class="opp-action-btn" disabled title="' + esc(T('officialLinkUnavailable')) + '">' + V.icon('external-link', 18) + '<span>' + esc(T('officialApplication')) + '</span></button>';
        var feeHtml = fee > 0
            ? '<div class="opp-fee-banner"><div><span class="opp-fee-label">' + esc(T('serviceFeeNote')) + '</span><strong class="opp-fee-amount">' + esc(V.formatMoney(fee, d.currency)) + '</strong><p>' + esc(T('feeSeparateNote')) + '</p></div><span class="opp-fee-tag">' + V.icon('shield', 15) + esc(isFA() ? 'جدا از هزینه کارفرما / دانشگاه' : 'Separate from employer / university fees') + '</span></div>'
            : '';
        var deadlineNotice = st.expired ? '<div class="vgaf-notice"><span>' + V.icon('alert-circle', 18) + '</span><span>' + esc(T('deadlinePassedNotice')) + '</span></div>' : '';
        var sectionsHtml = info.sections.filter(Boolean).join('');
        return '<div class="opp-inline-detail">' +
            '<div class="opp-inline-head">' +
                '<div class="opp-inline-ident">' +
                    '<div class="opp-inline-media">' + thumbHtml(item, 'opp-inline-thumb') + '</div>' +
                    '<div class="opp-inline-heading">' +
                        '<p class="opp-inline-eyebrow">' + V.icon(item.kind === 'job' ? 'briefcase' : 'graduation-cap', 14) + '<span>' + esc(T(item.kind === 'job' ? 'jobDetails' : 'scholarshipDetails')) + '</span></p>' +
                        '<h3 class="opp-inline-title">' + esc(title) + '</h3>' +
                        (org ? '<p class="opp-inline-org">' + esc(org) + '</p>' : '') +
                        '<div class="opp-inline-chips">' + chips + '</div>' +
                    '</div>' +
                '</div>' +
                V.expandCloseHtml() +
            '</div>' +
            deadlineNotice + feeHtml +
            '<div class="opp-inline-actions">' +
                '<button type="button" class="opp-action-btn is-primary" data-opp-action="register">' + V.icon('users', 18) + '<span>' + esc(T('register')) + '</span></button>' +
                '<button type="button" class="opp-action-btn" data-opp-action="pay">' + V.icon('credit-card', 18) + '<span>' + esc(T('payServiceFee')) + '</span></button>' +
                '<a class="opp-action-btn is-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + V.waIcon() + '<span>' + esc(T('whatsapp')) + '</span></a>' +
                officialBtn +
            '</div>' +
            '<p class="opp-action-note">' + V.icon('info', 14) + esc(T('registrationStepNote')) + '</p>' +
            V.linkBoxHtml(detailPath, 'is-inline') +
            '<div class="opp-sections">' + sectionsHtml + '</div>' +
        '</div>';
    }

    function emptyState(kind) {
        return '<div class="vgaf-state"><div class="vgaf-state-icon">' + V.icon(kind === 'job' ? 'briefcase' : 'graduation-cap', 26) + '</div><h3>' + esc(T(kind === 'job' ? 'jobsEmpty' : 'scholarshipsEmpty')) + '</h3><p>' + esc(T(kind === 'job' ? 'jobsEmptyHint' : 'visaEmptyHint')) + '</p></div>';
    }

    function initList(opts) {
        var kind = opts.kind;
        var host = document.getElementById(opts.hostId);
        if (!host) return;
        var tabsHost = opts.tabsId ? document.getElementById(opts.tabsId) : null;
        var toolbar = document.createElement('div');
        toolbar.className = 'vgaf-opp-toolbar';
        host.parentNode.insertBefore(toolbar, host);
        var items = [];
        var loaded = false;
        var activeLevel = 'all';
        var query = '';
        var openId = null;
        var levels = ['all', 'high_school', 'bachelor', 'master', 'phd', 'other'];

        function findById(id) {
            for (var i = 0; i < items.length; i += 1) {
                if (String(items[i].id) === String(id)) return items[i];
            }
            return null;
        }
        function renderCardContent(card) {
            var item = card ? findById(card.getAttribute('data-id')) : null;
            return item ? inlineDetailHtml(item) : '';
        }
        function restoreOpenCard() {
            if (openId == null) return;
            var cards = host.querySelectorAll('.vgaf-expandable[data-id]');
            for (var i = 0; i < cards.length; i += 1) {
                if (String(cards[i].getAttribute('data-id')) === String(openId)) {
                    V.setExpanded(cards[i], true, renderCardContent);
                    break;
                }
            }
        }
        function paintResults() {
            var list = filtered();
            if (!list.length) { host.innerHTML = emptyState(kind); return; }
            host.innerHTML = '<section class="vgaf-grid vgaf-opp-grid">' + list.map(cardHtml).join('') + '</section>';
            restoreOpenCard();
        }
        function toggleCard(card) {
            if (!card) return;
            var nowOpen = V.toggleExpanded(card, renderCardContent);
            openId = nowOpen ? card.getAttribute('data-id') : (String(openId) === String(card.getAttribute('data-id')) ? null : openId);
        }

        function applyText() {
            var searchInput = toolbar.querySelector('#oppListSearch');
            if (searchInput) {
                searchInput.placeholder = isFA() ? 'جستجو در عنوان، سازمان، کشور یا مرجع…' : 'Search title, organization, country or reference…';
                searchInput.setAttribute('aria-label', isFA() ? 'جستجوی فرصت‌ها' : 'Search opportunities');
            }
            var count = toolbar.querySelector('.opp-result-count');
            if (count) {
                var n = filtered().length;
                count.textContent = isFA() ? n.toLocaleString('fa-AF') + ' فرصت' : n + (n === 1 ? ' opportunity' : ' opportunities');
            }
        }
        function filtered() {
            var q = query.trim().toLowerCase();
            return items.filter(function (it) {
                var d = it.data || {};
                if (kind === 'scholarship' && activeLevel !== 'all' && d.level !== activeLevel) return false;
                if (!q) return true;
                var hay = [fieldText(d, 'title'), fieldText(d, 'organization'), fieldText(d, 'institution'), fieldText(d, 'country_name'), fieldText(d, 'country'), fieldText(d, 'city'), fieldText(d, 'location'), fieldText(d, 'category'), fieldText(d, 'functional_area'), fieldText(d, 'funding_type'), refOf(it)].join(' ').toLowerCase();
                return hay.indexOf(q) !== -1;
            });
        }
        function paintTabs() {
            if (!tabsHost) return;
            var labelKey = { all: 'allLevels', high_school: 'levelHighSchool', bachelor: 'levelBachelor', master: 'levelMaster', phd: 'levelPhD', other: 'levelOther' };
            tabsHost.innerHTML = levels.map(function (lvl) {
                return '<button type="button" role="tab" class="vgaf-tab' + (lvl === activeLevel ? ' active' : '') + '" data-level="' + lvl + '" aria-selected="' + (lvl === activeLevel ? 'true' : 'false') + '">' + esc(T(labelKey[lvl])) + '</button>';
            }).join('');
        }
        function paint() {
            paintTabs();
            applyText();
            if (!loaded) {
                host.innerHTML = '<div class="vgaf-state"><div class="vgaf-spinner"></div>' + esc(T('loading')) + '</div>';
                return;
            }
            paintResults();
        }
        toolbar.innerHTML = '<div class="opp-search-box">' + V.icon('search', 17) + '<input id="oppListSearch" type="search" maxlength="100" autocomplete="off"></div><span class="opp-result-count" aria-live="polite"></span>';
        toolbar.addEventListener('input', function (event) {
            if (event.target && event.target.id === 'oppListSearch') { query = event.target.value || ''; applyText(); if (loaded) paintResults(); }
        });
        if (tabsHost) tabsHost.addEventListener('click', function (event) {
            var btn = event.target.closest('[data-level]');
            if (!btn) return;
            activeLevel = btn.getAttribute('data-level') || 'all';
            paint();
        });
        host.addEventListener('click', function (event) {
            var toggleBtn = event.target.closest('[data-expand-toggle]');
            if (toggleBtn) {
                event.preventDefault();
                event.stopPropagation();
                toggleCard(toggleBtn.closest('.vgaf-expandable'));
                return;
            }
            if (event.target.closest('.vgaf-expand, a, button, [data-opp-action], [data-opp-toggle], [data-opp-lightbox], [data-vgaf-copy-link], [data-vgaf-expand-close]')) return;
            var card = event.target.closest('.vgaf-opp-card.vgaf-expandable');
            if (!card) return;
            event.preventDefault();
            toggleCard(card);
        });
        host.addEventListener('vgaf:collapsed', function (event) {
            var card = event.target && event.target.closest ? event.target.closest('.vgaf-expandable[data-id]') : null;
            if (card && String(openId) === String(card.getAttribute('data-id'))) openId = null;
        });
        bindDetailEvents(host, function (target) {
            if (!target || !target.closest) return null;
            var card = target.closest('.vgaf-expandable[data-id]');
            return card ? findById(card.getAttribute('data-id')) : null;
        });
        paint();
        V.ready.then(function () { return V.rpc('public_items', { p_kind: kind }); }).then(function (data) {
            items = (data && data.items) || [];
            loaded = true;
            paint();
        }).catch(function () { loaded = true; items = []; paint(); });
        window.addEventListener('vgaf:langchange', paint);
        window.addEventListener('vgaf:settings', paint);
    }

    /* ------------------------------- Detail ------------------------------- */

    function keyValueHtml(rows) {
        var html = rows.filter(function (r) { return r && r.value && !V.isNA(r.value); }).map(function (r) {
            var valueHtml = r.link
                ? '<a class="opp-kv-link" href="' + esc(r.link) + '"' + (r.external ? ' target="_blank" rel="noopener"' : '') + '>' + esc(r.value) + V.icon('external-link', 13) + '</a>'
                : (r.mailto ? '<a class="opp-kv-link" href="' + esc(r.mailto) + '">' + esc(r.value) + '</a>' : esc(r.value));
            return '<div class="opp-kv"><span class="opp-kv-label">' + (r.icon ? V.icon(r.icon, 14) : '') + esc(r.label) + '</span><span class="opp-kv-value">' + valueHtml + '</span></div>';
        }).join('');
        return html ? '<div class="opp-kv-grid">' + html + '</div>' : '';
    }

    function infoSection(title, iconName, innerHtml) {
        if (!innerHtml) return '';
        return '<section class="opp-info-card"><h2 class="opp-info-title"><span class="opp-info-icon">' + V.icon(iconName || 'info', 18) + '</span><span>' + esc(title) + '</span></h2>' + innerHtml + '</section>';
    }

    function richSection(title, iconName, value) {
        var text = String(value || '').trim();
        if (V.isNA(text)) return '';
        var collapse = text.length > 380 || text.split('\n').length > 7;
        var body = '<div class="opp-rich' + (collapse ? ' is-collapsed' : '') + '">' + V.richText(text) + '</div>';
        if (collapse) body += '<button type="button" class="opp-more-btn" data-opp-toggle aria-expanded="false">' + V.icon('chevron-down', 15) + '<span>' + esc(T('showMore')) + '</span></button>';
        return '<section class="opp-info-card"><h2 class="opp-info-title"><span class="opp-info-icon">' + V.icon(iconName || 'file-text', 18) + '</span><span>' + esc(title) + '</span></h2>' + body + '</section>';
    }

    function customFieldsRows(d) {
        if (!Array.isArray(d.custom_fields)) return [];
        return d.custom_fields.filter(function (cf) {
            return cf && (cf.label || cf.value) && !V.isNA(cf.value) && String(cf.value || '').trim() !== '';
        }).map(function (cf) {
            var value = String(cf.value || '').trim();
            if (/^https?:\/\//i.test(value)) return { label: String(cf.label || ''), value: value, link: value, external: true, icon: cf.icon || 'external-link' };
            return { label: String(cf.label || ''), value: value, icon: cf.icon || 'info' };
        });
    }

    function jobDetailsHtml(item) {
        var d = item.data || {};
        var lang = L();
        var st = statusInfo(item);
        var ref = refOf(item);
        var officialApp = safeUrl(d.application_url) || safeUrl(d.official_application_url);
        var officialSite = safeUrl(d.official_website);
        var email = clean(d, 'contact_email');
        var waContact = clean(d, 'whatsapp_contact');
        var sections = [];
        var summary = clean(d, 'job_summary') || clean(d, 'description');
        if (summary) sections.push(richSection(T('sectionJobSummary'), 'file-text', summary));
        sections.push(richSection(T('responsibilities'), 'users', clean(d, 'responsibilities')));
        var qualificationRows = [
            { label: isFA() ? 'تحصیلات علمی' : 'Academic qualifications', value: clean(d, 'academic_qualifications'), icon: 'graduation-cap' },
            { label: T('experienceRequiredLabel'), value: clean(d, 'experience_details') || clean(d, 'experience_required'), icon: 'clock' },
            { label: isFA() ? 'مهارت‌های تخنیکی' : 'Technical skills', value: clean(d, 'technical_skills'), icon: 'badge-check' },
            { label: T('languageRequirements'), value: clean(d, 'language_requirements'), icon: 'globe' },
            { label: isFA() ? 'مهارت‌های ارتباطی' : 'Communication skills', value: clean(d, 'communication_skills'), icon: 'users' },
            { label: isFA() ? 'سایر شرایط' : 'Other requirements', value: clean(d, 'other_requirements'), icon: 'info' }
        ];
        var qualKv = keyValueHtml(qualificationRows);
        if (qualKv) sections.push(infoSection(T('qualifications'), 'badge-check', qualKv));
        if (clean(d, 'qualifications')) sections.push(richSection(isFA() ? 'شرایط و صلاحیت‌های کامل' : 'Full qualifications', 'badge-check', clean(d, 'qualifications')));
        var employmentRows = [
            { label: T('employmentType'), value: labelValue(d, 'employment_type'), icon: 'briefcase' },
            { label: T('vacanciesLabel'), value: clean(d, 'vacancies'), icon: 'users' },
            { label: T('salaryLabel'), value: clean(d, 'salary'), icon: 'banknote' },
            { label: T('experienceRequiredLabel'), value: clean(d, 'experience_required'), icon: 'clock' },
            { label: T('educationRequiredLabel'), value: clean(d, 'education_required'), icon: 'graduation-cap' },
            { label: T('contractTypeLabel'), value: clean(d, 'contract_type'), icon: 'file-text' },
            { label: T('contractDurationLabel'), value: clean(d, 'contract_duration'), icon: 'clock' },
            { label: T('probationLabel'), value: clean(d, 'probation_period'), icon: 'clock' },
            { label: T('contractExtensionLabel'), value: labelValue(d, 'contract_extension'), icon: 'refresh' },
            { label: T('travelRequiredLabel'), value: labelValue(d, 'travel_required'), icon: 'plane' },
            { label: T('nationalityLabel'), value: clean(d, 'nationality'), icon: 'flag' },
            { label: T('genderLabel'), value: labelValue(d, 'gender'), icon: 'users' },
            { label: T('functionalAreaLabel'), value: clean(d, 'functional_area'), icon: 'layers' },
            { label: T('announcementTypeLabel'), value: labelValue(d, 'announcement_type'), icon: 'info' },
            { label: T('categoryLabel'), value: clean(d, 'category'), icon: 'folder' }
        ];
        var empKv = keyValueHtml(employmentRows);
        if (empKv) sections.push(infoSection(T('sectionEmployment'), 'briefcase', empKv));
        var appRows = [
            { label: T('publishedOn'), value: st.publication ? V.formatDate(st.publication) : '', icon: 'calendar' },
            { label: T('jobDeadline'), value: deadlineText(item), icon: 'calendar' },
            { label: T('applicationLinkLabel'), value: officialApp || T('applicationLinkUnavailable'), link: officialApp, external: true, icon: 'external-link' },
            { label: T('officialWebsite'), value: officialSite, link: officialSite, external: true, icon: 'globe' },
            { label: T('contactEmailLabel'), value: email, mailto: email ? 'mailto:' + email : '', icon: 'mail' },
            { label: T('whatsappContactLabel'), value: waContact, icon: 'phone' }
        ];
        var appKv = keyValueHtml(appRows);
        if (appKv) sections.push(infoSection(T('sectionApplication'), 'send', appKv));
        sections.push(richSection(T('applicationProcedure'), 'book-open', clean(d, 'instructions') || clean(d, 'additional_instructions')));
        if (clean(d, 'additional_instructions') && clean(d, 'instructions')) sections.push(richSection(isFA() ? 'رهنمودهای اضافی' : 'Additional instructions', 'book-open', clean(d, 'additional_instructions')));
        sections.push(richSection(T('requiredDocuments'), 'file-check', clean(d, 'documents')));
        sections.push(richSection(T('sectionNotes'), 'alert-circle', clean(d, 'important_notes')));
        sections.push(richSection(T('sectionOrgInfo'), 'info', clean(d, 'organization_information') || clean(d, 'organization')));
        sections.push(richSection(T('benefits'), 'banknote', clean(d, 'benefits')));
        sections.push(richSection(T('sectionExtra'), 'info', clean(d, 'additional_information')));
        var extraRows = customFieldsRows(d);
        if (extraRows.length) sections.push(infoSection(T('sectionExtra'), 'sparkles', keyValueHtml(extraRows)));

        return { sections: sections, officialApp: officialApp, officialSite: officialSite, ref: ref };
    }

    function scholarshipDetailsHtml(item) {
        var d = item.data || {};
        var st = statusInfo(item);
        var officialApp = safeUrl(d.application_url) || safeUrl(d.official_application_url);
        var officialSite = safeUrl(d.official_website) || safeUrl(d.official_source);
        var officialSource = safeUrl(d.official_source) || officialSite;
        var email = clean(d, 'contact_email');
        var waContact = clean(d, 'whatsapp_contact');
        var sections = [];
        sections.push(richSection(T('description'), 'file-text', clean(d, 'description')));
        var academicRows = [
            { label: T('levelLabel'), value: d.level ? V.levelLabel(d.level) : '', icon: 'graduation-cap' },
            { label: T('opportunityTypeLabel'), value: clean(d, 'opportunity_type'), icon: 'graduation-cap' },
            { label: T('academicField'), value: clean(d, 'academic_field'), icon: 'book-open' },
            { label: T('availablePrograms'), value: clean(d, 'available_programs'), icon: 'layers' },
            { label: T('degreeRequirements'), value: clean(d, 'degree_requirements'), icon: 'badge-check' },
            { label: T('gpaRequirements'), value: clean(d, 'gpa_requirements'), icon: 'badge-check' },
            { label: isFA() ? 'تحصیلات علمی' : 'Academic qualifications', value: clean(d, 'academic_qualifications'), icon: 'graduation-cap' },
            { label: T('languageRequirements'), value: clean(d, 'language_requirements'), icon: 'globe' },
            { label: isFA() ? 'آیلتس / تافل' : 'IELTS / TOEFL', value: clean(d, 'ielts_toefl'), icon: 'badge-check' },
            { label: T('mediumOfInstruction'), value: clean(d, 'medium_of_instruction'), icon: 'globe' },
            { label: T('genderEligibility'), value: clean(d, 'gender_eligibility'), icon: 'users' },
            { label: T('nationalityEligibility'), value: clean(d, 'nationality_eligibility'), icon: 'flag' },
            { label: T('eligibleCountries'), value: clean(d, 'eligible_countries'), icon: 'flag' }
        ];
        var academicKv = keyValueHtml(academicRows);
        if (academicKv) sections.push(infoSection(T('sectionAcademic'), 'graduation-cap', academicKv));
        var fundingRows = [
            { label: T('fundingTypeLabel'), value: labelValue(d, 'funding_type'), icon: 'banknote' },
            { label: T('tuitionCoverage'), value: clean(d, 'tuition_coverage'), icon: 'credit-card' },
            { label: T('monthlyStipend'), value: clean(d, 'monthly_stipend'), icon: 'wallet' },
            { label: T('annualFunding'), value: clean(d, 'annual_funding'), icon: 'banknote' },
            { label: T('accommodation'), value: clean(d, 'accommodation'), icon: 'house' },
            { label: T('travelExpenses'), value: clean(d, 'travel_expenses'), icon: 'plane' },
            { label: T('healthInsurance'), value: clean(d, 'health_insurance'), icon: 'shield' }
        ];
        var fundingKv = keyValueHtml(fundingRows);
        var fundingHtml = fundingKv + (clean(d, 'benefits') ? richSection(T('otherBenefits'), 'banknote', clean(d, 'benefits')).replace(/^<section[^>]*>|<\/section>$/g, '') : '');
        if (fundingHtml) sections.push(infoSection(T('sectionFunding'), 'banknote', fundingHtml));
        sections.push(richSection(T('sectionEligibility'), 'badge-check', clean(d, 'eligibility')));
        var appRows = [
            { label: T('openingDateLabel'), value: clean(d, 'opening_date') ? V.formatDate(clean(d, 'opening_date')) : '', icon: 'calendar' },
            { label: T('applicationDeadline'), value: deadlineText(item), icon: 'calendar' },
            { label: T('programStartLabel'), value: clean(d, 'program_start_date') ? V.formatDate(clean(d, 'program_start_date')) : '', icon: 'calendar' },
            { label: T('programDuration'), value: clean(d, 'program_duration'), icon: 'clock' },
            { label: T('applicationLinkLabel'), value: officialApp || T('applicationLinkUnavailable'), link: officialApp, external: true, icon: 'external-link' },
            { label: T('officialWebsite'), value: officialSite, link: officialSite, external: true, icon: 'globe' },
            { label: T('officialSource'), value: officialSource, link: officialSource, external: true, icon: 'shield' },
            { label: T('contactEmailLabel'), value: email, mailto: email ? 'mailto:' + email : '', icon: 'mail' },
            { label: T('whatsappContactLabel'), value: waContact, icon: 'phone' },
            { label: T('lastVerified'), value: clean(d, 'last_verified_date') ? V.formatDate(clean(d, 'last_verified_date')) : '', icon: 'check-circle' }
        ];
        var appKv = keyValueHtml(appRows);
        if (appKv) sections.push(infoSection(T('sectionApplication'), 'send', appKv));
        sections.push(richSection(T('requiredDocuments'), 'file-check', clean(d, 'documents')));
        sections.push(richSection(T('applicationInstructions'), 'book-open', clean(d, 'instructions')));
        sections.push(richSection(T('sectionNotes'), 'alert-circle', clean(d, 'important_notes')));
        sections.push(richSection(T('faqLabel'), 'info', clean(d, 'faq')));
        sections.push(richSection(T('similarLabel'), 'graduation-cap', clean(d, 'similar_scholarships')));
        sections.push(richSection(T('relatedLabel'), 'layers', clean(d, 'related_fields')));
        var extraRows = customFieldsRows(d);
        if (extraRows.length) sections.push(infoSection(T('sectionExtra'), 'sparkles', keyValueHtml(extraRows)));

        return { sections: sections, officialApp: officialApp, officialSite: officialSite, ref: refOf(item) };
    }

    function detailHtml(item) {
        var d = item.data || {};
        var st = statusInfo(item);
        var title = titleOf(item);
        var org = orgOf(item);
        var place = placeOf(item);
        var flag = flagSrc(item, 160);
        var media = primaryMedia(item);
        var fee = feeOf(item);
        var wa = V.waOpportunityLink(item);
        var info = item.kind === 'job' ? jobDetailsHtml(item) : scholarshipDetailsHtml(item);
        var heroChips = [];
        if (org) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon(item.kind === 'job' ? 'briefcase' : 'graduation-cap', 14) + esc(org) + '</span>');
        if (place) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon('map-pin', 14) + esc(place) + '</span>');
        if (st.publication) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon('calendar', 14) + esc(T('publishedOn')) + ': ' + esc(V.formatDate(st.publication)) + '</span>');
        if (st.deadline) heroChips.push('<span class="vgaf-badge opp-hero-badge' + (st.expired ? ' is-danger' : '') + '">' + V.icon('calendar', 14) + esc(deadlineText(item)) + '</span>');
        if (info.ref) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon('file-text', 14) + esc(T('referenceNumber')) + ': ' + esc(info.ref) + '</span>');
        if (item.kind === 'job') {
            var vac = clean(d, 'vacancies');
            if (vac) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon('users', 14) + esc(T('vacanciesLabel')) + ': ' + esc(vac) + '</span>');
            var sal = clean(d, 'salary');
            if (sal) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon('banknote', 14) + esc(sal) + '</span>');
        } else {
            if (d.level) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon('graduation-cap', 14) + esc(V.levelLabel(d.level)) + '</span>');
            var ft = labelValue(d, 'funding_type');
            if (ft) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon('banknote', 14) + esc(ft) + '</span>');
            var dept = clean(d, 'department');
            if (dept) heroChips.push('<span class="vgaf-badge opp-hero-badge">' + V.icon('book-open', 14) + esc(dept) + '</span>');
        }
        var mediaHtml = media.url
            ? '<button type="button" class="opp-hero-media" data-opp-lightbox data-src="' + esc(media.url) + '" aria-label="' + esc(isFA() ? 'نمایش تصویر بزرگ' : 'View full-screen image') + '"><img src="' + esc(media.url) + '" alt="' + esc(title) + '"><span class="opp-media-zoom">' + V.icon('search', 16) + '</span></button>'
            : '<span class="opp-hero-media is-placeholder">' + V.icon(item.kind === 'job' ? 'briefcase' : 'graduation-cap', 34) + '</span>';

        var officialBtn = info.officialApp
            ? '<a class="opp-action-btn" href="' + esc(info.officialApp) + '" target="_blank" rel="noopener">' + V.icon('external-link', 18) + '<span>' + esc(T('officialApplication')) + '</span></a>'
            : '<button type="button" class="opp-action-btn" disabled title="' + esc(T('officialLinkUnavailable')) + '">' + V.icon('external-link', 18) + '<span>' + esc(T('officialApplication')) + '</span></button>';
        var feeHtml = fee > 0
            ? '<div class="opp-fee-banner"><div><span class="opp-fee-label">' + esc(T('serviceFeeNote')) + '</span><strong class="opp-fee-amount">' + esc(V.formatMoney(fee, d.currency)) + '</strong><p>' + esc(T('feeSeparateNote')) + '</p></div><span class="opp-fee-tag">' + V.icon('shield', 15) + esc(isFA() ? 'جدا از هزینه کارفرما / دانشگاه' : 'Separate from employer / university fees') + '</span></div>'
            : '';
        var deadlineNotice = st.expired ? '<div class="vgaf-notice"><span>' + V.icon('alert-circle', 18) + '</span><span>' + esc(T('deadlinePassedNotice')) + '</span></div>' : '';
        var sectionsHtml = info.sections.filter(Boolean).join('');
        return '<div class="vgaf-detail opp-detail">' +
            '<section class="opp-hero">' +
                '<div class="opp-hero-media-wrap">' + mediaHtml + '</div>' +
                '<div class="opp-hero-main">' +
                    '<p class="opp-hero-eyebrow">' + V.icon(item.kind === 'job' ? 'briefcase' : 'graduation-cap', 14) + esc(T(item.kind === 'job' ? 'jobDetails' : 'scholarshipDetails')) + '</p>' +
                    '<h1 class="opp-hero-title">' + esc(title) + '</h1>' +
                    (org ? '<p class="opp-hero-sub">' + esc(org) + '</p>' : '') +
                    (flag ? '<img class="opp-hero-flag" src="' + esc(flag) + '" alt="' + esc(countryOf(item)) + '">' : '') +
                    '<div class="opp-hero-chips">' + heroChips.join('') + '</div>' +
                '</div>' +
                '<div class="opp-action-panel" aria-label="' + esc(isFA() ? 'اقدامات فرصت' : 'Opportunity actions') + '">' +
                    '<div class="opp-action-grid">' +
                        '<button type="button" class="opp-action-btn is-primary" data-opp-action="register">' + V.icon('users', 18) + '<span>' + esc(T('register')) + '</span></button>' +
                        '<button type="button" class="opp-action-btn" data-opp-action="pay">' + V.icon('credit-card', 18) + '<span>' + esc(T('payServiceFee')) + '</span></button>' +
                        '<a class="opp-action-btn is-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + V.waIcon() + '<span>' + esc(T('whatsapp')) + '</span></a>' +
                        officialBtn +
                    '</div>' +
                    '<p class="opp-action-note">' + V.icon('info', 14) + esc(T('registrationStepNote')) + '</p>' +
                '</div>' +
            '</section>' +
            deadlineNotice + feeHtml +
            V.linkBoxHtml(V.permanentUrl(item.kind, item.id), 'is-detail') +
            '<div class="opp-sections">' + sectionsHtml + '</div>' +
        '</div>';
    }

    /* --------------------------- Registration UI -------------------------- */

    function closeModalLayer(layer) {
        if (!layer) return;
        layer.remove();
        if (!document.querySelector('.opp-modal-backdrop, .opp-lightbox')) document.body.classList.remove('opp-modal-open');
    }

    function openLightbox(src, alt) {
        var layer = document.createElement('div');
        layer.className = 'opp-lightbox';
        layer.setAttribute('role', 'dialog');
        layer.setAttribute('aria-modal', 'true');
        layer.innerHTML = '<button type="button" class="opp-lightbox-close" aria-label="' + esc(T('close')) + '">' + V.icon('x', 24) + '</button><img src="' + esc(src) + '" alt="' + esc(alt || '') + '">';
        layer.addEventListener('click', function (event) {
            if (event.target === layer || event.target.closest('.opp-lightbox-close')) closeModalLayer(layer);
        });
        document.body.appendChild(layer);
        document.body.classList.add('opp-modal-open');
        var closeBtn = layer.querySelector('.opp-lightbox-close');
        if (closeBtn) closeBtn.focus();
    }

    function inputHtml(id, label, type, placeholder, opts) {
        opts = opts || {};
        var attrs = 'id="' + id + '" name="' + id + '" class="vgaf-input" type="' + type + '"' + (opts.required ? ' required' : '') + (opts.readonly ? ' readonly' : '') + (opts.maxlength ? ' maxlength="' + opts.maxlength + '"' : '') + (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') + ' placeholder="' + esc(placeholder || '') + '"' + (opts.value != null ? ' value="' + esc(opts.value) + '"' : '');
        return '<div class="vgaf-field"><label class="vgaf-label" for="' + id + '">' + esc(label) + (opts.required ? ' *' : '') + '</label><input ' + attrs + '>' + (opts.hint ? '<span class="opp-field-hint">' + esc(opts.hint) + '</span>' : '') + '</div>';
    }

    function openRegisterModal(item, mode) {
        var d = item.data || {};
        var title = titleOf(item);
        var ref = refOf(item);
        var fee = feeOf(item);
        var lang = L();
        var initialMode = mode === 'pay' ? 'pay' : 'register';
        var layer = document.createElement('div');
        layer.className = 'opp-modal-backdrop';
        layer.innerHTML = '<div class="opp-modal" role="dialog" aria-modal="true" aria-labelledby="oppModalTitle"><div class="opp-modal-head"><div><p class="opp-modal-eyebrow">' + V.icon(initialMode === 'pay' ? 'credit-card' : 'users', 14) + '<span>' + esc(T(initialMode === 'pay' ? 'payTitle' : 'registerTitle')) + '</span></p><h2 id="oppModalTitle">' + esc(title) + '</h2>' + (ref ? '<p class="opp-modal-ref">' + esc(T('referenceNumber')) + ': ' + esc(ref) + '</p>' : '') + '</div><button type="button" class="opp-modal-close" data-opp-modal-close aria-label="' + esc(T('close')) + '">' + V.icon('x', 20) + '</button></div><div class="opp-modal-body" id="oppModalBody"></div></div>';
        layer.addEventListener('click', function (event) {
            if (event.target === layer) closeModalLayer(layer);
        });
        layer.addEventListener('click', function (event) {
            if (event.target.closest('[data-opp-modal-close]')) { closeModalLayer(layer); return; }
            if (event.target.closest('[data-opp-open-register]')) { renderRegister(); return; }
            if (event.target.closest('[data-opp-open-pay]')) { renderPay(); return; }
        });
        document.body.appendChild(layer);
        document.body.classList.add('opp-modal-open');
        var body = layer.querySelector('#oppModalBody');
        var eyebrow = layer.querySelector('.opp-modal-eyebrow');

        function setHeader(isPay) {
            if (eyebrow) eyebrow.innerHTML = V.icon(isPay ? 'credit-card' : 'users', 14) + '<span>' + esc(T(isPay ? 'payTitle' : 'registerTitle')) + '</span>';
        }

        function renderPay() {
            setHeader(true);
            var hb = (V.settings && V.settings.hesabpay) || {};
            var manualMode = hb.enabled === true && hb.payment_mode !== 'api_checkout';
            var payUrl = safeUrl(V.settings && V.settings.website && V.settings.website.payment_url);
            var waPay = V.waOpportunityLink(item);
            var leadText = manualMode ? T('manualPayNote') : T('payExplain');
            body.innerHTML = '<p class="opp-modal-lead">' + esc(leadText) + '</p>' +
                '<div class="opp-pay-summary"><div><span>' + esc(T('serviceFeeNote')) + '</span><strong>' + (fee > 0 ? esc(V.formatMoney(fee, d.currency)) : esc(T('noFee'))) + '</strong></div><span class="opp-pay-tag">' + V.icon('credit-card', 15) + esc(T('statusPendingPayment')) + '</span></div>' +
                '<div class="opp-notice-soft">' + V.icon('shield', 16) + '<span>' + esc(T('feeSeparateNote')) + '</span></div>' +
                (manualMode ? V.manualAccountsHtml() : '') +
                '<div class="opp-modal-actions">' +
                    '<button type="button" class="vgaf-btn" data-opp-open-register>' + V.icon('users', 17) + '<span>' + esc(T('payGoRegister')) + '</span></button>' +
                    '<a class="vgaf-btn opp-btn-wa" href="' + esc(waPay) + '" target="_blank" rel="noopener">' + V.waIcon() + '<span>' + esc(T('continueOnWhatsApp')) + '</span></a>' +
                    (payUrl ? '<a class="vgaf-btn vgaf-btn-outline" href="' + esc(payUrl) + '" target="_blank" rel="noopener">' + V.icon('external-link', 17) + '<span>' + esc(isFA() ? 'درگاه پرداخت' : 'Payment link') + '</span></a>' : '') +
                '</div>';
        }

        function renderSuccess(app, payload) {
            setHeader(false);
            var regRef = (app && app.reference) || '';
            var waFollow = V.waLink((isFA() ? 'پیگیری ثبت‌نام ' : 'Registration follow-up ') + regRef + ' — ' + title);
            body.innerHTML = '<div class="opp-success"><span class="opp-success-icon">' + V.icon('check-circle', 30) + '</span><h3>' + esc(T('registrationSuccess')) + '</h3>' +
                '<p>' + esc(T('registrationSavedHint')) + '</p>' +
                '<div class="opp-success-ref"><span>' + esc(T('registrationId')) + '</span><strong dir="ltr">' + esc(regRef) + '</strong></div>' +
                '<div class="opp-success-meta"><span class="vgaf-badge is-success">' + esc(T('statusNew')) + '</span><span class="vgaf-badge is-warning">' + esc(T('statusPendingPayment')) + '</span>' + (fee > 0 ? '<span class="vgaf-badge">' + esc(V.formatMoney(fee, d.currency)) + '</span>' : '') + '</div>' +
                '<p class="opp-success-note">' + esc(T('registrationStatusNote')) + '</p>' +
                '<div class="opp-modal-actions">' +
                    '<a class="vgaf-btn opp-btn-wa" href="' + esc(waFollow) + '" target="_blank" rel="noopener">' + V.waIcon() + '<span>' + esc(T('continueOnWhatsApp')) + '</span></a>' +
                    '<a class="vgaf-btn vgaf-btn-outline" href="/cart.html">' + V.icon('wallet', 17) + '<span>' + esc(T('trackInCart')) + '</span></a>' +
                '</div>' +
                '<div class="opp-success-id"><span class="vgaf-sr">' + esc(T('registrationId')) + '</span></div></div>';
        }

        function renderRegister() {
            setHeader(false);
            var safeTitle = title;
            body.innerHTML = '<p class="opp-modal-lead">' + esc(T('registerSubtitle')) + '</p>' +
                '<form id="oppRegisterForm" class="opp-register-form" novalidate autocomplete="on">' +
                    '<div class="opp-form-error" id="oppRegisterError" role="alert" hidden></div>' +
                    '<div class="opp-form-grid">' +
                        inputHtml('oppFullName', T('fullName'), 'text', isFA() ? 'نام و تخلص' : 'Full name', { required: true, maxlength: 120 }) +
                        inputHtml('oppWhatsapp', T('whatsappNumber'), 'tel', isFA() ? 'مثلاً 0792665622' : 'e.g. 0792665622', { required: true, maxlength: 30, inputmode: 'tel', value: (V.myApps.read()[0] && V.myApps.read()[0].phone) || '' }) +
                        inputHtml('oppEmail', T('emailOptional'), 'email', 'name@example.com', { maxlength: 120 }) +
                        inputHtml('oppCountry', T('countryResidence'), 'text', isFA() ? 'مثلاً افغانستان' : 'e.g. Afghanistan', { maxlength: 100 }) +
                        inputHtml('oppTitle', T('opportunityTitle'), 'text', '', { readonly: true, value: safeTitle }) +
                        inputHtml('oppRef', T('referenceNumber'), 'text', '—', { readonly: true, value: ref || '—' }) +
                    '</div>' +
                    '<div class="vgaf-field"><label class="vgaf-label" for="oppInfo">' + esc(T('additionalInfo')) + '</label><textarea class="vgaf-input" id="oppInfo" rows="3" maxlength="1500" placeholder="' + esc(isFA() ? 'هر معلومات اضافی که فکر می‌کنید مفید است…' : 'Anything else you would like us to know…') + '"></textarea></div>' +
                    (fee > 0 ? '<div class="opp-form-fee">' + V.icon('credit-card', 16) + '<span>' + esc(T('serviceFeeNote')) + ': <strong>' + esc(V.formatMoney(fee, d.currency)) + '</strong> — ' + esc(T('feeSeparateNote')) + '</span></div>' : '') +
                    '<div class="opp-modal-actions">' +
                        '<button type="submit" class="vgaf-btn" id="oppRegisterSubmit">' + V.icon('send', 17) + '<span>' + esc(T('submitRegistration')) + '</span></button>' +
                        '<button type="button" class="vgaf-btn vgaf-btn-outline" data-opp-modal-close>' + esc(T('close')) + '</button>' +
                    '</div>' +
                '</form>';
            var form = body.querySelector('#oppRegisterForm');
            var errorBox = body.querySelector('#oppRegisterError');
            form.addEventListener('submit', async function (event) {
                event.preventDefault();
                errorBox.hidden = true;
                var fullName = form.querySelector('#oppFullName').value.trim();
                var whatsapp = form.querySelector('#oppWhatsapp').value.trim();
                var email = form.querySelector('#oppEmail').value.trim();
                var country = form.querySelector('#oppCountry').value.trim();
                var info = form.querySelector('#oppInfo').value.trim();
                var errors = [];
                if (fullName.length < 2) errors.push(isFA() ? 'نام کامل الزامی است.' : 'Full name is required.');
                if (whatsapp.length < 5 || !/^[0-9+()\- ]+$/.test(whatsapp)) errors.push(isFA() ? 'شماره واتساپ معتبر وارد کنید.' : 'Enter a valid WhatsApp number.');
                if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.push(isFA() ? 'آدرس ایمیل معتبر نیست.' : 'Email address is not valid.');
                if (errors.length) { errorBox.textContent = errors.join(' '); errorBox.hidden = false; return; }
                var btn = form.querySelector('#oppRegisterSubmit');
                btn.disabled = true;
                btn.innerHTML = V.icon('clock', 17) + '<span>' + esc(T('submittingRegistration')) + '</span>';
                try {
                    var res = await V.rpc('public_submit_registration', {
                        p_payload: {
                            full_name: fullName,
                            whatsapp: whatsapp,
                            email: email,
                            country_residence: country,
                            additional_info: info,
                            opportunity_kind: item.kind,
                            opportunity_id: Number(item.id),
                            opportunity_title: safeTitle,
                            opportunity_reference: ref,
                            language: lang
                        }
                    });
                    var app = res && res.application ? res.application : res;
                    if (app && app.reference) {
                        V.myApps.remember(app.reference, whatsapp);
                        renderSuccess(app, { fullName: fullName, whatsapp: whatsapp });
                    } else {
                        throw new Error(T('errGeneric'));
                    }
                } catch (err) {
                    var msg = (err && err.message) || T('errSubmit');
                    if (err && err.details && typeof err.details === 'object') {
                        var extra = Object.keys(err.details).map(function (k) { return err.details[k]; }).filter(Boolean).slice(0, 2);
                        if (extra.length) msg += ' ' + extra.join(' ');
                    }
                    errorBox.textContent = msg;
                    errorBox.hidden = false;
                    btn.disabled = false;
                    btn.innerHTML = V.icon('send', 17) + '<span>' + esc(T('submitRegistration')) + '</span>';
                }
            });
        }

        if (initialMode === 'pay') renderPay(); else renderRegister();
    }

    function bindDetailEvents(host, getItem) {
        host.addEventListener('click', function (event) {
            var lightboxBtn = event.target.closest('[data-opp-lightbox]');
            if (lightboxBtn) {
                var item = getItem(event.target);
                openLightbox(lightboxBtn.getAttribute('data-src'), item ? titleOf(item) : '');
                return;
            }
            var actionBtn = event.target.closest('[data-opp-action]');
            if (actionBtn) {
                var current = getItem(event.target);
                if (!current) return;
                var action = actionBtn.getAttribute('data-opp-action');
                if (action === 'register') openRegisterModal(current, 'register');
                else if (action === 'pay') openRegisterModal(current, 'pay');
                return;
            }
            var toggle = event.target.closest('[data-opp-toggle]');
            if (toggle) {
                var rich = toggle.parentNode.querySelector('.opp-rich');
                if (!rich) return;
                var collapsed = rich.classList.toggle('is-collapsed');
                toggle.setAttribute('aria-expanded', String(!collapsed));
                toggle.innerHTML = V.icon('chevron-down', 15) + '<span>' + esc(T(collapsed ? 'showMore' : 'showLess')) + '</span>';
            }
        });
    }

    function initDetail(opts) {
        var kind = opts.kind;
        var host = document.getElementById(opts.hostId);
        if (!host) return;
        var id = Number(new URLSearchParams(window.location.search).get('id') || 0);
        var current = null;
        var loaded = false;
        function paint() {
            if (!loaded) {
                host.innerHTML = '<div class="vgaf-state"><div class="vgaf-spinner"></div>' + esc(T('loading')) + '</div>';
                return;
            }
            if (!current) {
                host.innerHTML = '<div class="vgaf-state"><div class="vgaf-state-icon">' + V.icon('alert-circle', 26) + '</div><h3>' + esc(T('noResults')) + '</h3><a class="vgaf-btn" href="/' + (kind === 'job' ? 'jobs' : 'scholarships') + '.html">' + esc(T(kind === 'job' ? 'jobsTitle' : 'scholarshipsTitle')) + '</a></div>';
                return;
            }
            host.innerHTML = detailHtml(current);
            document.title = 'VISA GUIDE AF — ' + titleOf(current);
            V.updateCanonical(V.permanentUrl(current.kind, current.id));
        }
        bindDetailEvents(host, function () { return current; });
        paint();
        V.ready.then(function () { return V.rpc('public_items', { p_kind: kind }); }).then(function (data) {
            var items = (data && data.items) || [];
            current = items.find(function (x) { return Number(x.id) === id; }) || null;
            loaded = true;
            paint();
        }).catch(function () { loaded = true; current = null; paint(); });
        window.addEventListener('vgaf:langchange', paint);
        window.addEventListener('vgaf:settings', paint);
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                var layer = document.querySelector('.opp-modal-backdrop, .opp-lightbox');
                if (layer) closeModalLayer(layer);
            }
        });
    }

    window.VGAFOpportunity = {
        initList: initList,
        initDetail: initDetail,
        cardHtml: cardHtml,
        detailHtml: detailHtml,
    };
})();
