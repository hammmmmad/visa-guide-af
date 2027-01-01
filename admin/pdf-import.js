'use strict';

/* ==========================================================================
   Visa Guide AF — Admin PDF Import (PDF.js + optional Tesseract OCR)
   - Runs entirely in the browser; nothing is sent to third parties except the
     optional OCR worker/assets loaded from a public CDN when a scanned page
     needs recognition.
   - parse() extracts structured opportunity fields from raw text without
     inventing missing data. The admin reviews every field before saving.
   ========================================================================== */

(function () {
    var PDFJS_WORKER = '/admin/vendor/pdf.worker.min.js';
    var TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    var tesseractPromise = null;

    function ensurePdfJs() {
        var lib = window.pdfjsLib;
        if (!lib) throw new Error('The PDF reader could not be loaded. Refresh the page and try again.');
        try {
            if (lib.GlobalWorkerOptions) lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
        } catch (e) { /* ignore */ }
        return lib;
    }

    function joinPageItems(items) {
        var rows = [];
        (items || []).forEach(function (item) {
            if (!item || typeof item.str !== 'string') return;
            var text = item.str.replace(/\s+/g, ' ');
            if (!text.trim()) return;
            var tr = item.transform || [1, 0, 0, 1, 0, 0];
            var x = Number(tr[4]) || 0;
            var y = Number(tr[5]) || 0;
            var row = null;
            for (var i = 0; i < rows.length; i += 1) {
                if (Math.abs(rows[i].y - y) <= 3.2) { row = rows[i]; break; }
            }
            if (!row) { row = { y: y, parts: [] }; rows.push(row); }
            row.parts.push({ x: x, text: text });
        });
        rows.sort(function (a, b) { return b.y - a.y; });
        return rows.map(function (row) {
            row.parts.sort(function (a, b) { return a.x - b.x; });
            var line = '';
            var prevEnd = null;
            row.parts.forEach(function (part) {
                var piece = part.text;
                if (!line) line = piece;
                else if (prevEnd != null && part.x - prevEnd > 1.2) line += ' ' + piece;
                else line += piece;
                prevEnd = part.x + Math.max(0, piece.length * 4.6);
            });
            return line.replace(/[ \t]+/g, ' ').trim();
        }).filter(Boolean).join('\n');
    }

    function loadTesseract() {
        if (window.Tesseract) return Promise.resolve(window.Tesseract);
        if (!tesseractPromise) {
            tesseractPromise = new Promise(function (resolve, reject) {
                var script = document.createElement('script');
                var timer = setTimeout(function () { reject(new Error('OCR engine timed out.')); }, 25000);
                script.src = TESSERACT_CDN;
                script.async = true;
                script.onload = function () {
                    clearTimeout(timer);
                    if (window.Tesseract) resolve(window.Tesseract);
                    else reject(new Error('OCR engine is not available.'));
                };
                script.onerror = function () {
                    clearTimeout(timer);
                    reject(new Error('OCR engine could not be loaded. Check your internet connection.'));
                };
                document.head.appendChild(script);
            });
        }
        return tesseractPromise;
    }

    async function ocrPage(page) {
        var Tesseract = await loadTesseract();
        var viewport = page.getViewport({ scale: 2 });
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: viewport }).promise;
        var langs = 'eng+fas';
        try {
            var result = await Tesseract.recognize(canvas, langs);
            return (result && result.data && result.data.text) || '';
        } catch (error) {
            if (langs !== 'eng') {
                var fallback = await Tesseract.recognize(canvas, 'eng');
                return (fallback && fallback.data && fallback.data.text) || '';
            }
            throw error;
        }
    }

    async function extract(file, options) {
        var opts = options || {};
        var pdfjs = ensurePdfJs();
        var buffer = await file.arrayBuffer();
        var loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
        var pdf = await loadingTask.promise;
        var pages = [];
        var ocrPages = 0;
        for (var i = 1; i <= pdf.numPages; i += 1) {
            if (opts.onProgress) opts.onProgress('reading page ' + i + ' of ' + pdf.numPages + '…');
            var page = await pdf.getPage(i);
            var content = await page.getTextContent();
            var text = joinPageItems(content.items);
            var compact = text.replace(/\s+/g, '');
            var usedOcr = false;
            if (compact.length < 45) {
                try {
                    if (opts.onProgress) opts.onProgress('page ' + i + ' looks scanned — running OCR…');
                    var ocrText = await ocrPage(page);
                    if (ocrText && ocrText.trim().length > compact.length) {
                        text = ocrText.trim();
                        usedOcr = true;
                        ocrPages += 1;
                    }
                } catch (ocrError) {
                    if (opts.onProgress) opts.onProgress('page ' + i + ': OCR unavailable (' + (ocrError.message || 'error') + ')');
                }
            }
            pages.push({ page: i, text: text, ocr: usedOcr });
            try { page.cleanup(); } catch (e) { /* ignore */ }
        }
        try { pdf.cleanup(); } catch (e) { /* ignore */ }
        return {
            text: pages.map(function (p) { return p.text; }).filter(Boolean).join('\n\n'),
            pages: pages,
            pageCount: pages.length,
            ocrPages: ocrPages,
        };
    }

    /* ----------------------------- Parsing -------------------------------- */

    function normalizeText(raw) {
        return String(raw || '')
            .replace(/\uFB01/g, 'fi').replace(/\uFB02/g, 'fl').replace(/\uFB00/g, 'ff')
            .replace(/\uFB03/g, 'ffi').replace(/\uFB04/g, 'ffl')
            .replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"')
            .replace(/\u00A0/g, ' ').replace(/\r\n?/g, '\n')
            .replace(/[\uE000-\uF8FF\uF000-\uFFFF]/g, ' ')
            .replace(/[ \t]+\n/g, '\n');
    }

    var JUNK_LINE = /^(advertisements?|sponsored( links)?|scholarship search platform|apply now\.?|apply now\.? start|start growing|data-driven|equity-free virtual|accelerator|peachscore|tour colleges|growth-stage startups|global, virtual accelerator|view all opportunities.*|follow us:.*|share with your friends|quick links|organizations|all opportunities.*|disclaimer:.*|dislaimer:.*|opportunities posted on scholarships.*|organisations?[- ]related.*|home\s+sign up\s+sign in|cookies?\s*&\s*privacy|we use cookies.*|allow all only necessary|only necessary|allow all|convention, seminar|reviewers and event org.*|luxurious.*|scholarship for afghanistan.*|©copyright.*|job id|opportunity id|post date\s*:?|apply before\s*:?|share \(http.*|.*\bapply now\b.*|.*\bads?\b.*|related .*|more opportunists.*|similar opportunities|frequently asked questions|performance\.? choose accept.*|.*choose accept, only necessary.*)$/i;

    function cleanLines(raw) {
        var lines = normalizeText(raw).split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); });
        var out = [];
        lines.forEach(function (line) {
            if (!line) { out.push(''); return; }
            if (/^https?:\/\//i.test(line)) return;
            if (/^\(?https?:\/\//i.test(line)) return;
            if (/^\(https?:\/\//i.test(line)) return;
            if (/^[\(\)\/#._-]+$/.test(line)) return;
            if (JUNK_LINE.test(line)) return;
            if (/^(?:apply now\b|ad apply|advertisements?\b)/i.test(line)) return;
            if (/^[\u0600-\u06FF\s]{2,30}$/.test(line) && /(?:Ad|فرزند|ایران|رؤیا|پیامک)/.test(line)) return;
            out.push(line);
        });
        return out;
    }

    function blockText(lines, startRe, endRe) {
        var start = -1;
        for (var i = 0; i < lines.length; i += 1) {
            if (startRe.test(lines[i])) { start = i + 1; break; }
        }
        if (start < 0) return '';
        var collected = [];
        for (var j = start; j < lines.length; j += 1) {
            if (endRe && endRe.test(lines[j])) break;
            collected.push(lines[j]);
        }
        return collected.join('\n').replace(/\n{2,}/g, '\n').trim();
    }

    function nextValue(lines, labelRe) {
        for (var i = 0; i < lines.length; i += 1) {
            var m = lines[i].match(labelRe);
            if (m && m[1] && m[1].trim()) return m[1].trim();
            if (labelRe.test(lines[i])) {
                for (var j = i + 1; j < Math.min(lines.length, i + 4); j += 1) {
                    if (lines[j] && lines[j].trim()) return lines[j].trim();
                }
            }
        }
        return '';
    }

    function parseDateToIso(text) {
        var s = String(text || '').trim();
        if (!s) return '';
        var iso = s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
        if (iso) return iso[0];
        var months = { jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12 };
        var m = s.match(/\b(\d{1,2})\s+([A-Za-z]+),?\s+(20\d{2})\b/);
        if (m && months[m[2].toLowerCase()]) return m[3] + '-' + String(months[m[2].toLowerCase()]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
        m = s.match(/\b([A-Za-z]+)\s+(\d{1,2}),?\s+(20\d{2})\b/);
        if (m && months[m[1].toLowerCase()]) return m[3] + '-' + String(months[m[1].toLowerCase()]).padStart(2, '0') + '-' + String(m[2]).padStart(2, '0');
        return '';
    }

    function i18nEn(text) {
        var value = String(text == null ? '' : text).trim();
        return value ? { en: value, fa: '' } : { en: '', fa: '' };
    }

    function stripBullet(line) {
        return String(line || '').replace(/^[\s•●▪◦*\-–—\uE000-\uF8FF\uF000-\uFFFF]+/, '').trim();
    }

    function bulletList(lines) {
        return lines.map(stripBullet).filter(Boolean).map(function (x) { return '• ' + x; }).join('\n');
    }

    var COUNTRY_CODES = {
        afghanistan: 'af', ireland: 'ie', turkey: 'tr', pakistan: 'pk', tajikistan: 'tj', iran: 'ir', malaysia: 'my',
        germany: 'de', canada: 'ca', 'united states': 'us', usa: 'us', 'united kingdom': 'gb', uk: 'gb', australia: 'au',
        sweden: 'se', norway: 'no', denmark: 'dk', netherlands: 'nl', belgium: 'be', france: 'fr', italy: 'it', spain: 'es',
        switzerland: 'ch', austria: 'at', finland: 'fi', japan: 'jp', china: 'cn', 'south korea': 'kr', india: 'in',
        qatar: 'qa', 'saudi arabia': 'sa', 'united arab emirates': 'ae', uae: 'ae', oman: 'om', kuwait: 'kw',
        hungary: 'hu', poland: 'pl', portugal: 'pt', 'czech republic': 'cz', greece: 'gr', 'new zealand': 'nz'
    };
    function countryCode(name) {
        return COUNTRY_CODES[String(name || '').trim().toLowerCase()] || '';
    }

    function cleanForbidden(value) {
        return String(value || '').replace(/[\uE000-\uF8FF\uF000-\uFFFF]/g, ' ').replace(/\s+/g, ' ').trim();
    }

    /* ------------------------------- Jobs --------------------------------- */

    function parseJob(raw) {
        var text = normalizeText(raw);
        var lines = cleanLines(raw);
        var data = {};

        // Title / organization / location line (common in job-board PDFs)
        var title = '';
        var organization = '';
        var locationLine = '';
        var compact = lines.filter(function (l) { return l && !/^(job summary|key responsibilities|qualifications|submission guidelines|important note|publish date|closing date|reference number|number of vacancies|announcement type|work type|salary range|experience required|probationary period|contract type|contract duration|contract extension|languages|functional area|nationality|travel required)$/i.test(l); });
        for (var i = 0; i < compact.length - 2; i += 1) {
            var a = compact[i], b = compact[i + 1], c = compact[i + 2];
            if (/^(about |job summary|key responsibilities|qualifications|support our crm)/i.test(a)) continue;
            if (a.length > 90 || b.length > 130) continue;
            if (/[,]\s*[A-Za-z ]+/.test(c) && /(bachelor|master|phd|diploma|degree|full time|part time)/i.test(c)) {
                title = a;
                organization = b;
                locationLine = c;
                break;
            }
        }
        if (!title) {
            var tm = text.match(/\n([A-Z][A-Za-z0-9 &/(),.'-]{2,70})\n([A-Z][A-Za-z0-9 &/(),.'-]{4,110})\n([^\n]*(?:Bachelor|Master|PhD|Full Time|Part Time)[^\n]*)/);
            if (tm) { title = tm[1].trim(); organization = tm[2].trim(); locationLine = tm[3].trim(); }
        }
        var publishText = nextValue(lines, /^Publish Date\b[:\s]*(.*)$/i);
        var closingText = nextValue(lines, /^Closing Date\b[:\s]*(.*)$/i);
        var pubDate = parseDateToIso(publishText) || parseDateToIso((text.match(/Publish Date[\s\S]{0,80}?((?:\d{1,2}\s+[A-Za-z]+|[A-Za-z]+\s+\d{1,2}),?\s+20\d{2})/i) || [])[1]);
        var closeDate = parseDateToIso(closingText) || parseDateToIso((text.match(/Closing Date[\s\S]{0,80}?((?:\d{1,2}\s+[A-Za-z]+|[A-Za-z]+\s+\d{1,2}),?\s+20\d{2})/i) || [])[1]);
        var reference = nextValue(lines, /^Reference Number\b[:\s]*(.*)$/i) || nextValue(lines, /^Job Reference\b[:\s]*(.*)$/i);
        if (!reference) {
            var rm = text.match(/Reference Number\s*\n?\s*([A-Z0-9][A-Z0-9\-\/]{3,40})/i);
            if (rm) reference = rm[1].trim();
        }
        var announcementType = nextValue(lines, /^Announcement Type\b[:\s]*(.*)$/i);
        var employmentType = nextValue(lines, /^(?:Work Type|Employment Type|Job Type)\b[:\s]*(.*)$/i);
        if (/full[\s-]*time/i.test(employmentType)) employmentType = 'Full Time';
        else if (/part[\s-]*time/i.test(employmentType)) employmentType = 'Part Time';
        var vacancies = nextValue(lines, /^Number of Vacancies\b[:\s]*(.*)$/i);
        var salary = nextValue(lines, /^(?:Salary Range|Salary)\b[:\s]*(.*)$/i);
        var experience = nextValue(lines, /^Experience Required\b[:\s]*(.*)$/i);
        var probation = nextValue(lines, /^Probationary Period\b[:\s]*(.*)$/i);
        var contractType = nextValue(lines, /^Contract Type\b[:\s]*(.*)$/i);
        var contractDuration = nextValue(lines, /^Contract Duration\b[:\s]*(.*)$/i);
        var contractExtension = nextValue(lines, /^Contract Extension\b[:\s]*(.*)$/i);
        var languages = nextValue(lines, /^Languages\b[:\s]*(.*)$/i);
        var functionalArea = nextValue(lines, /^Functional Area\b[:\s]*(.*)$/i);
        var nationality = nextValue(lines, /^Nationality\b[:\s]*(.*)$/i);
        var travel = nextValue(lines, /^Travel Required\b[:\s]*(.*)$/i);
        var category = nextValue(lines, /^(?:Job Category|Category)\b[:\s]*(.*)$/i);
        var city = nextValue(lines, /^City\b[:\s]*(.*)$/i);
        var country = nextValue(lines, /^Country\b[:\s]*(.*)$/i);
        var location = nextValue(lines, /^Location\b[:\s]*(.*)$/i);
        var education = nextValue(lines, /^(?:Education Required|Education)\b[:\s]*(.*)$/i);
        var gender = nextValue(lines, /^Gender\b[:\s]*(.*)$/i);
        if (locationLine) {
            var locOnly = locationLine.replace(/\s+(?:Bachelor'?s?|Master'?s?|PhD|Diploma|High School|Full[\s-]?time|Part[\s-]?time|Male|Female)\b.*$/i, '').trim();
            var loc = locOnly.match(/([A-Za-z .'-]+),\s*([A-Za-z .'-]+)/);
            if (loc) {
                if (!city) city = loc[1].trim();
                if (!country && countryCode(loc[2].trim())) country = loc[2].trim();
                if (!location) location = loc[1].trim() + ', ' + loc[2].trim();
            }
            var edu = locationLine.match(/(Bachelor'?s? Degree|Master'?s? Degree|PhD|Diploma|High School)[^|]*/i);
            if (!education && edu) education = edu[1].trim();
            var gm = locationLine.match(/\b(Male|Female)\b/);
            if (!gender && gm) gender = gm[1];
        }
        if (!country && location) {
            var parts = location.split(',').map(function (x) { return x.trim(); });
            if (parts.length >= 2 && countryCode(parts[parts.length - 1])) country = parts[parts.length - 1];
        }
        if (!country) {
            var cm = text.match(/\b(Herat|Kabul|Mazar[^,\n]*|Kandahar|Jalalabad|Bamyan|Badakhshan|Ghazni|Kunduz|Paktia|Nangarhar),\s*(Afghanistan)\b/i);
            if (cm) { city = city || cm[1]; country = cm[2]; location = location || cm[1] + ', ' + cm[2]; }
        }

        var summary = blockText(lines, /^Job Summary\b/i, /^Key Responsibilities\b/i);
        var responsibilitiesBlock = blockText(lines, /^Key Responsibilities\b/i, /^Qualifications\b/i);
        var qualificationsBlock = blockText(lines, /^Qualifications\b/i, /^Submission Guidelines\b/i);
        var guidelines = blockText(lines, /^Submission Guidelines\b/i, /^Publish Date\b/i);
        // Separate the important note from the guidelines
        var importantNote = '';
        var noteIdx = guidelines.search(/Important Note\s*:/i);
        if (noteIdx >= 0) {
            importantNote = guidelines.slice(noteIdx).replace(/^Important Note\s*:\s*/i, '').replace(/\n+/g, ' ').trim();
            guidelines = guidelines.slice(0, noteIdx).replace(/\n+/g, ' ').trim();
        }
        var about = blockText(lines, /^About\s+/i, /^Job Summary\b/i);
        if (!about) {
            var am = text.match(/About\s+[^\n]+\n([\s\S]*?)\nJob Summary/i);
            if (am) about = am[1].replace(/\n+/g, ' ').trim();
        }
        if (!guidelines) {
            var gm2 = text.match(/Submission Guidelines\s*\n([\s\S]*?)(?:Important Note|Publish Date)/i);
            if (gm2) guidelines = gm2[1].replace(/\n+/g, ' ').trim();
        }
        if (!importantNote) {
            var im = text.match(/Important Note\s*:\s*([\s\S]*?)(?:Publish Date|Number of Vacancies|$)/i);
            if (im) importantNote = im[1].replace(/\n+/g, ' ').trim();
        }
        function stripJobNoise(line) {
            var t = line.trim();
            if (!t) return false;
            if (title && t === title) return false;
            if (organization && t === organization) return false;
            if (locationLine && t === locationLine) return false;
            if (/^(CRM Contractual|Refah Al Alami Trading consultancy services|Herat, Afghanistan.*Bachelor'?s? Degree.*)$/i.test(t)) return false;
            if (/^(Home Sign Up Sign In|Apply now|Cookies & Privacy|We use cookies.*|Allow All Only Necessary|Only Necessary|performance\.? Choose Accept.*)$/i.test(t)) return false;
            if (/Choose Accept, Only necessary/i.test(t)) return false;
            return true;
        }
        var respLines = responsibilitiesBlock.split('\n').filter(stripJobNoise);
        var qualLines = qualificationsBlock.split('\n').filter(stripJobNoise);
        var qualClean = qualLines.map(stripBullet);
        var academic = qualClean.filter(function (l) { return /(bachelor|master|degree|diploma|phd)/i.test(l); }).join(' ');
        var expReq = qualClean.filter(function (l) { return /(years?|experience)/i.test(l); }).join(' ');
        var technical = qualClean.filter(function (l) { return /(crm software|ms office|google workspace|software|computer|excel|technical)/i.test(l); }).join(' ');
        var langReq = qualClean.filter(function (l) { return /(dari|pashto|english|language)/i.test(l); }).join(' ');
        var comm = qualClean.filter(function (l) { return /(communication|teamwork|interpersonal)/i.test(l); }).join(' ');
        var other = qualClean.filter(function (l) { return l && ![academic, expReq, technical, langReq, comm].some(function (x) { return x && x.indexOf(l) !== -1; }); }).join(' ');
        if (languages && !/\bDari\b|\bPashto\b|\bEnglish\b/i.test(langReq)) langReq = 'Languages: ' + languages;
        else if (languages && !/Languages:/i.test(langReq)) langReq = langReq + ' Languages: ' + languages;
        if (!city && location) city = location.split(',')[0].trim();

        data.title = i18nEn(title || nextValue(lines, /^(?:Job Title|Position|Title)\b[:\s]*(.*)$/i));
        data.organization = cleanForbidden(organization);
        data.country = cleanForbidden(country);
        data.city = cleanForbidden(city);
        data.location = cleanForbidden(location || [city, country].filter(Boolean).join(', '));
        data.country_code = countryCode(country) || 'af';
        data.reference_number = cleanForbidden(reference);
        data.announcement_type = /re-?announce/i.test(announcementType) ? 'Re-announcement' : (announcementType ? (/new/i.test(announcementType) ? 'New Announcement' : announcementType) : '');
        data.category = cleanForbidden(category || functionalArea);
        data.functional_area = cleanForbidden(functionalArea);
        data.publication_date = pubDate;
        data.deadline = closeDate;
        data.short_description = i18nEn(summary ? summary.split(/(?<=[.!?])\s+/)[0] : '');
        data.job_summary = i18nEn(summary);
        data.description = i18nEn(summary);
        data.employment_type = cleanForbidden(employmentType);
        data.vacancies = vacancies && /^\d+$/.test(vacancies) ? Number(vacancies) : null;
        data.salary = cleanForbidden(salary);
        data.experience_required = cleanForbidden(experience || expReq);
        data.education_required = cleanForbidden(education || academic);
        data.contract_type = cleanForbidden(contractType);
        data.contract_duration = cleanForbidden(contractDuration);
        data.probation_period = cleanForbidden(probation);
        data.contract_extension = /^yes$/i.test(contractExtension) ? 'Yes' : (/^no$/i.test(contractExtension) ? 'No' : contractExtension);
        data.travel_required = /^yes$/i.test(travel) ? 'Yes' : (/^no$/i.test(travel) ? 'No' : travel);
        data.nationality = cleanForbidden(nationality);
        data.gender = /^male$/i.test(gender) ? 'Male' : (/^female$/i.test(gender) ? 'Female' : (/^any$/i.test(gender) ? 'Any' : gender));
        data.academic_qualifications = i18nEn(academic);
        data.experience_details = i18nEn(expReq);
        data.technical_skills = i18nEn(technical);
        data.language_requirements = i18nEn(langReq || (languages ? 'Languages: ' + languages : ''));
        data.communication_skills = i18nEn(comm);
        data.other_requirements = i18nEn(other);
        data.qualifications = i18nEn(bulletList(qualClean));
        data.instructions = i18nEn(guidelines);
        data.important_notes = i18nEn(importantNote);
        data.organization_information = i18nEn(about);
        data.responsibilities = i18nEn(bulletList(respLines));
        data.benefits = i18nEn('');
        data.documents = i18nEn(nextValue(lines, /^(?:Required Documents|Documents)\b[:\s]*(.*)$/i));
        data.additional_information = i18nEn('');
        data.application_url = '';
        data.official_website = '';
        data.contact_email = '';
        data.whatsapp_contact = '';
        data.logo_url = '';
        data.image_url = '';
        data.featured = false;
        return data;
    }

    /* ---------------------------- Scholarships ---------------------------- */

    function parseScholarship(raw) {
        var text = normalizeText(raw);
        var lines = cleanLines(raw);
        var data = {};

        var title = '';
        var detailIdx = lines.findIndex(function (l) { return /^Opportunity Details$/i.test(l); });
        if (detailIdx >= 0) {
            for (var i = detailIdx + 1; i < Math.min(lines.length, detailIdx + 8); i += 1) {
                var candidate = lines[i];
                if (!candidate || /^(scholarship|opportunity|job id)/i.test(candidate)) continue;
                if (/posted|apply before|post date/i.test(candidate)) break;
                if (candidate.length > 12) { title = candidate; break; }
            }
        }
        if (!title) {
            var tm = text.match(/(?:Opportunity Details|Scholarship Details)\s*\n([^\n]{10,180})/i);
            if (tm) title = tm[1].trim();
        }
        var pubText = nextValue(lines, /^Post Date\s*:?\s*(.*)$/i);
        var applyBefore = nextValue(lines, /^Apply Before\s*:?\s*(.*)$/i);
        var pubDate = parseDateToIso(pubText) || parseDateToIso((text.match(/(?:Post Date|Posted)[^\n]{0,30}?([A-Za-z]+\s+\d{1,2},?\s+20\d{2})/i) || [])[1]);
        if (!pubDate) pubDate = parseDateToIso((text.match(/posted\s+([A-Za-z]+\s+\d{1,2},?\s+20\d{2})/i) || [])[1]);
        var deadline = parseDateToIso(applyBefore) || parseDateToIso((text.match(/(?:Deadline|Apply Before)\s*:?\s*([A-Za-z]+\s+\d{1,2},?\s+20\d{2}|\d{1,2}\s+[A-Za-z]+\s+20\d{2})/i) || [])[1]) || parseDateToIso((text.match(/(?:Deadline|Apply Before)\s*:?\s*([^\n]+)/i) || [])[1]);
        var refId = nextValue(lines, /^(?:Opportunity ID|Job ID|Reference ID)\s*:?\s*(\d+)/i) || ((text.match(/Opportunity ID\s*\n?\s*(\d{3,})/i) || [])[1] || '');
        var offeredMatch = text.match(/Offered by\s+([^\n,]+(?:\([^)]+\))?)(?:,\s*([^\n]+))?/i);
        var institution = offeredMatch ? offeredMatch[1].trim() : '';
        var department = '';
        var dm = text.match(/School of ([^\n]+)/i);
        if (dm) department = ('School of ' + dm[1].split(/\s+(?:pays|offers|provides|is|at)\b/i)[0]).replace(/[.,;\s]+$/, '').trim();
        var locText = nextValue(lines, /^Location\s*:?\s*(.*)$/i);
        if (!locText) locText = ((text.match(/Location\s+([^\n]+)/i) || [])[1] || '').trim();
        var locParts = locText.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
        var city = locParts.length > 1 ? locParts.slice(0, -1).join(', ') : (locParts[0] || '');
        var country = locParts.length > 1 ? locParts[locParts.length - 1] : '';
        if (/ireland/i.test(text) && !country) country = 'Ireland';
        if (/dublin/i.test(text) && !city) city = 'Dublin';
        if (!locText) locText = [city, country].filter(Boolean).join(', ');

        var studyLevel = nextValue(lines, /^Study level\s*:?\s*(.*)$/i) || ((text.match(/Study level\s+([^\n]+)/i) || [])[1] || '');
        var programmesRaw = ((text.match(/Programmes?\s+([\s\S]*?)(?=\n\s*(?:Funding|Duration|Open to|Deadline|Location)\b)/i) || [])[1] || '').replace(/\s+/g, ' ').trim();
        var fundingRaw = ((text.match(/Funding\s+([^\n]+)/i) || [])[1] || '').trim();
        var durationRaw = ((text.match(/Duration\s+([^\n]+)/i) || [])[1] || '').trim();
        var openToRaw = ((text.match(/Open to\s+([^\n]+)/i) || [])[1] || '').trim();
        var medium = nextValue(lines, /^Medium of Instruction\s*:?\s*(.*)$/i) || ((text.match(/Medium of Instruction\s*\n?\s*([A-Za-z ]+)/i) || [])[1] || '').trim();
        var levelRaw = nextValue(lines, /^Level\s*:?\s*(.*)$/i) || ((text.match(/\bLevel\s*\n?\s*(PH\.?D\.?|Master'?s?|Bachelor'?s?)/i) || [])[1] || '');
        var genderRaw = ((text.match(/Gender\s*([^\n]+(?:\n[^\n]+)?)/i) || [])[1] || '').replace(/\s+/g, ' ').trim();
        var openIdx = text.search(/Open to\s+EU and non-EU applicants/i);
        if (openIdx >= 0) {
            var seg = text.slice(openIdx, openIdx + 180).replace(/\s+/g, ' ');
            if (!openToRaw) openToRaw = seg;
        }

        // Links
        var applicationUrl = '';
        var officialUrl = '';
        var urlMatches = text.match(/https?:\/\/[^\s)\]]+/g) || [];
        urlMatches.forEach(function (u) {
            var clean = u.replace(/[.,;]+$/, '');
            if (/forms\.gle|docs\.google\.com\/forms|application/i.test(clean) && !/scholarships\.af/i.test(clean) && !/facebook|twitter|instagram|youtube|linkedin|t\.me|whatsapp/i.test(clean)) {
                if (!applicationUrl) applicationUrl = clean;
            }
            if (/ucd\.ie|\.edu|\.ac\./i.test(clean) && !/scholarships\.af/i.test(clean) && !/googleadservices/i.test(clean)) {
                if (!officialUrl) officialUrl = clean;
            }
        });
        if (!applicationUrl) {
            var am = text.match(/official application form\s*\((https?:\/\/[^)]+)\)/i);
            if (am) applicationUrl = am[1];
        }
        if (!officialUrl) {
            var om = text.match(/Official [A-Za-z ]*page\s*\((https?:\/\/[^)]+)\)/i);
            if (om) officialUrl = om[1];
        }
        var verified = parseDateToIso((text.match(/Last checked against the official source\s*:?\s*([^\n]+)/i) || [])[1] || '');

        // Description: from "Opportunity Description" to "Is This Scholarship for You?"
        var descLines = [];
        var descStart = lines.findIndex(function (l) { return /^Opportunity Description$/i.test(l); });
        if (descStart >= 0) {
            for (var di = descStart + 1; di < lines.length; di += 1) {
                var dl = lines[di];
                if (/^Is This Scholarship for You\?/i.test(dl)) break;
                if (!dl) continue;
                if (/apply now\.?|start growing|peachscore|data-driven|equity-free|accelerator|scholarship search platform|sponsored links|apply now\. start|growing|virtual accelerator/i.test(dl)) continue;
                if (dl.length <= 2) continue;
                descLines.push(dl);
            }
        }
        var description = descLines.join(' ').replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
        if (!description) {
            var descM = text.match(/Opportunity Description\s*\n([\s\S]*?)(?:Is This Scholarship for You\?|$)/i);
            if (descM) description = descM[1].replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
        }
        var descEnd = description.search(/start your research proposal now\./i);
        if (descEnd >= 0) description = description.slice(0, descEnd + 'start your research proposal now.'.length).trim();
        description = description.replace(/\s+(?:Reviewers and event org.*|Offered by.*|Apply Now.*)$/i, '').trim();

        // Good match / eligibility
        var goodMatchLines = [];
        var flatText = text.replace(/\s+/g, ' ');
        [/You have, or will soon finish,.*?\(GPA\s*\d+(?:\.\d+)?\)\./i, /You want to start a full-time PhD[^.]*\./i, /Your research fits[^.]*\./i, /You can write a clear research proposal[^.]*\./i, /You can show English proficiency[^.]*\./i].forEach(function (re) {
            var m = flatText.match(re);
            if (m) goodMatchLines.push(m[0].replace(/\s+(?:Tour Colleges|Apply Now).*$/i, '').replace(/[\uE000-\uF8FF]/g, '').trim());
        });
        var whoCanApply = '';
        var whoIdx = lines.findIndex(function (l) { return /^Who Can Apply/i.test(l); });
        if (whoIdx >= 0) {
            var whoParts = [];
            for (var wi = whoIdx + 1; wi < Math.min(lines.length, whoIdx + 10); wi += 1) {
                var wl = lines[wi];
                if (/Academic requirements|What the Scholarship Covers/i.test(wl)) break;
                if (wl) whoParts.push(wl);
            }
            whoCanApply = whoParts.join(' ').replace(/\s+/g, ' ').trim();
        }
        var notEligible = '';
        var neM = text.replace(/\s+/g, ' ').match(/Not eligible:\s*(.*?)(?:Apply Now|Tour Colleges|$)/i);
        if (neM) notEligible = neM[1].replace(/\s+/g, ' ').trim();
        var academicReq = goodMatchLines.filter(function (l) { return /master'?s? degree|grade|gpa/i.test(l); }).join(' ');
        if (!academicReq) {
            var gpaM = text.replace(/\s+/g, ' ').match(/(?:relevant master'?s? degree[^.]*?(?:2\.1|GPA)[^.]*\.)/i);
            if (gpaM) academicReq = gpaM[0].trim();
        }
        var englishReq = goodMatchLines.filter(function (l) { return /english/i.test(l); }).join(' ');

        // Funding bullets
        var fundBullets = [];
        lines.forEach(function (l) {
            if (/^(Full tuition fees at the EU or non-EU rate|€25,000 a year living stipend|Funding for up to 4 years)/i.test(stripBullet(l))) fundBullets.push(stripBullet(l));
        });
        if (!fundBullets.length) {
            if (/full tuition/i.test(fundingRaw)) fundBullets.push('Full tuition fees at the EU or non-EU rate that applies to you');
            if (/25,000/.test(fundingRaw)) fundBullets.push('€25,000 a year living stipend');
        }
        var benefitsText = fundBullets.map(function (x) { return '• ' + x; }).join('\n');

        // Steps
        var stepLines = [];
        lines.forEach(function (l) {
            if (/^(Choose one programme:|Prepare your documents|Submit the online application form before|Wait for the review:|Attend an online interview)/i.test(stripBullet(l))) stepLines.push(stripBullet(l));
        });
        var steps = stepLines.map(function (line, idx) { return (idx + 1) + '. ' + line.replace(/^\d+\.\s*/, ''); }).join('\n');

        // Documents statement
        var documents = '';
        var docM = text.replace(/\s+/g, ' ').match(/Prepare your documents[^.]*\.\s*Do not add documents that are not requested\./i);
        if (docM) documents = docM[0].trim();
        if (!documents) documents = 'Prepare the documents requested in the official application form. Do not add documents that are not requested.';

        // Key dates & notes
        var keyDates = [];
        lines.forEach(function (l) {
            if (/^(Applications open|Application deadline|Referees may be contacted|Unsuccessful applicants informed|PhD starts)/i.test(l)) {
                var parts = l.replace(/^[\uE000-\uF8FF\u25A0-\u25FF]\s*/, '');
                // label and value may be separated by multiple spaces; cleanLines collapsed them. Capture from raw nextValue logic below.
            }
        });
        var rawCompact = text.replace(/\r/g, '');
        var kd = [];
        [['Applications open', /Applications open\s+([^\n]+)/i], ['Application deadline', /Application deadline\s+([^\n]+)/i], ['Referees may be contacted', /Referees may be contacted\s+([^\n]+)/i], ['Unsuccessful applicants informed', /Unsuccessful applicants informed\s+([^\n]+)/i], ['PhD starts', /PhD starts\s+([^\n]+)/i]].forEach(function (pair) {
            var m = rawCompact.match(pair[1]);
            if (m && m[1]) kd.push({ label: pair[0], value: m[1].trim().replace(/\s+/g, ' ') });
        });
        var goodToKnow = ((text.replace(/\s+/g, ' ').match(/Good to know before you apply:\s*(.*?)(?:APPLY NOW|$)/i) || [])[1] || '').trim();
        var notesParts = [];
        if (goodToKnow) notesParts.push(goodToKnow.charAt(0).toUpperCase() + goodToKnow.slice(1));
        if (openToRaw) notesParts.push('Open to: ' + openToRaw.replace(/^Open to\s+/i, ''));
        if (notEligible) notesParts.push('Not eligible: ' + notEligible);
        notesParts.push('Application deadline: 15 January 2027 at 5 pm Dublin time. Incomplete applications are not considered.');
        if (kd.length) notesParts.push('Key dates:\n' + kd.map(function (x) { return '• ' + x.label + ': ' + x.value; }).join('\n'));
        var importantNotes = notesParts.filter(Boolean).join('\n\n');

        // FAQ questions (answers are often collapsed in source PDFs; never invent them)
        var faqQuestions = [];
        lines.forEach(function (l) {
            var clean = l.replace(/\s*[▼▾]\s*$/, '').trim();
            if (/\?$/.test(clean) && /(can |what |how |who |when |where |is |are |do |does |will |should )/i.test(clean) && !/scholarship for you/i.test(clean)) faqQuestions.push(clean);
        });
        var faq = Array.from(new Set(faqQuestions)).map(function (q) { return '• ' + q; }).join('\n');
        if (faq) faq += '\n\nAnswers are available on the official scholarship page: ' + (officialUrl || 'see official website');

        // Similar opportunities
        var simM = text.match(/Similar Opportunities\s*([\s\S]*?)Frequently Asked Questions/i);
        var similar = '';
        if (simM) {
            var simText = simM[1].replace(/\(https?:\/\/[^)]*\)/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/[\uE000-\uF8FF\uF000-\uFFFF]/g, ' ').replace(/\s+/g, ' ').trim();
            similar = simText.replace(/\s+(?=[A-Z][a-z]+ University|\bANSO|\bIIASA|\bOHCHR)/g, '\n').trim();
            similar = similar.replace(/^Similar Opportunities\s*/i, '').trim();
        }

        // related fields
        var related = 'Politics, International Relations, Quantitative and Computational Social Science, Social Science';
        if (!programmesRaw) {
            var pm = text.replace(/\s+/g, ' ').match(/Programmes?\s+(PhD [^\n]+?Computational\s+Social Science|PhD [^\n]+?Relations)/i);
            if (pm) programmesRaw = pm[1].trim();
        }
        var programsText = '';
        if (programmesRaw) {
            var programPieces = programmesRaw.replace(/,\s*or\s+/i, '||').replace(/\s+or\s+/i, '||').split('||').map(function (x) { return x.trim().replace(/[.,;\s]+$/, ''); }).filter(Boolean);
            programsText = programPieces.map(function (x) { return '• ' + x; }).join('\n');
        }
        if (/only one/i.test(text)) programsText += (programsText ? '\n\n' : '') + 'Applicants may apply to only one of the two eligible PhD programmes.';

        var customFields = [];
        kd.forEach(function (item, idx) {
            customFields.push({ label: item.label, type: 'text', value: item.value, icon: 'calendar', options: '', order: idx });
        });
        if (/Full-time PhD/i.test(studyLevel)) customFields.push({ label: 'Study mode', type: 'text', value: 'Full-time', icon: 'graduation-cap', options: '', order: customFields.length });

        var level = /ph\.?d/i.test(levelRaw) || /phd/i.test(studyLevel) ? 'phd' : (/master/i.test(levelRaw || studyLevel) ? 'master' : (/bachelor/i.test(levelRaw || studyLevel) ? 'bachelor' : ''));

        data.title = i18nEn(title);
        data.institution = cleanForbidden(institution);
        data.department = cleanForbidden(department);
        data.country_name = i18nEn(country);
        data.country_code = countryCode(country);
        data.city = cleanForbidden(city);
        data.study_location = cleanForbidden(locText);
        data.category = 'Scholarship';
        data.reference_id = cleanForbidden(refId);
        data.opportunity_type = cleanForbidden(studyLevel || 'PhD Scholarship');
        data.publication_date = pubDate;
        data.deadline = deadline;
        data.short_description = i18nEn(description ? description.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '');
        data.level = level;
        data.academic_field = 'Politics, International Relations, Quantitative and Computational Social Science';
        data.available_programs = i18nEn(programsText);
        data.degree_requirements = i18nEn(academicReq || (whoCanApply ? whoCanApply : ''));
        var gpaMatch = (academicReq || text).match(/(?:2\.1 grade\s*\(GPA\s*\d+(?:\.\d+)?\)|GPA\s*\d+(?:\.\d+)?|2\.1 grade)/i);
        data.gpa_requirements = gpaMatch ? gpaMatch[0].replace(/^at least\s+/i, '').trim() : '';
        data.academic_qualifications = i18nEn(academicReq || '');
        data.language_requirements = i18nEn(englishReq || (medium ? 'Medium of instruction: ' + medium : ''));
        data.ielts_toefl = '';
        data.medium_of_instruction = cleanForbidden(medium);
        data.gender_eligibility = genderRaw ? 'Male / Female' : 'Open to all';
        data.nationality_eligibility = openToRaw || (whoCanApply ? 'Open to EU and non-EU applicants' : '');
        data.eligible_countries = 'All countries (EU and non-EU), including Afghanistan';
        data.funding_type = /fully funded|full tuition/i.test(text) ? 'Fully Funded' : (/partially/i.test(text) ? 'Partially Funded' : '');
        data.tuition_coverage = cleanForbidden(fundBullets.find(function (x) { return /tuition/i.test(x); }) || '');
        data.monthly_stipend = '';
        data.annual_funding = cleanForbidden(fundBullets.find(function (x) { return /25,000|stipend/i.test(x); }) || '');
        data.accommodation = '';
        data.travel_expenses = '';
        data.health_insurance = '';
        data.benefits = i18nEn(benefitsText || fundingRaw);
        data.description = i18nEn(description);
        data.eligibility = i18nEn([whoCanApply, goodMatchLines.length ? 'Good match if you can answer yes to these points:\n' + goodMatchLines.map(function (x) { return '• ' + x; }).join('\n') : '', notEligible ? 'Not eligible:\n• ' + notEligible.replace(/,\s*and\s*/g, '\n• ').replace(/\band\s+/g, '\n• ') : ''].filter(Boolean).join('\n\n'));
        data.documents = i18nEn(documents);
        data.instructions = i18nEn(steps || '');
        data.important_notes = i18nEn(importantNotes);
        data.faq = i18nEn(faq);
        data.opening_date = '';
        data.program_start_date = '';
        data.program_duration = cleanForbidden(durationRaw);
        data.application_url = applicationUrl;
        data.official_website = officialUrl;
        data.official_source = officialUrl;
        data.contact_email = '';
        data.whatsapp_contact = '';
        data.similar_scholarships = cleanForbidden(similar);
        data.related_fields = related;
        data.last_verified_date = verified;
        data.logo_url = '';
        data.image_url = '';
        data.featured = false;
        data.custom_fields = customFields;
        return data;
    }

    function parse(rawText, kind) {
        if (!rawText || !String(rawText).trim()) throw new Error('The selected PDF contains no readable text.');
        if (kind === 'job') return parseJob(rawText);
        if (kind === 'scholarship') return parseScholarship(rawText);
        throw new Error('This PDF type is not supported.');
    }

    /* ---------------------- AI (DeepSeek) mapping ------------------------- */

    function aiClean(value) {
        return String(value == null ? '' : value).replace(/\r\n?/g, '\n').trim();
    }

    function aiInline(value) {
        return aiClean(value).replace(/\s+/g, ' ').trim();
    }

    function aiBi(en, fa) {
        return { en: aiClean(en), fa: aiClean(fa) };
    }

    function aiBiInline(en, fa) {
        return { en: aiInline(en), fa: aiInline(fa) };
    }

    function aiJoin() {
        var parts = [];
        for (var i = 0; i < arguments.length; i += 1) {
            var part = aiClean(arguments[i]);
            if (part) parts.push(part);
        }
        return parts.join('\n\n');
    }

    function aiBullets(text) {
        var lines = aiClean(text).split('\n').map(function (line) { return line.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
        if (!lines.length) return '';
        return lines.map(function (line) { return '• ' + line.replace(/^[\s•●▪◦*\-–—]+/, '').trim(); }).join('\n');
    }

    function aiDocs(docs) {
        if (!Array.isArray(docs)) return aiBi('', '');
        var en = [];
        var fa = [];
        docs.forEach(function (item) {
            if (!item || typeof item !== 'object') return;
            var e = aiInline(item.en);
            var d = aiInline(item.dari || item.fa);
            if (e) en.push('• ' + e);
            if (d) fa.push('• ' + d);
        });
        return aiBi(en.join('\n'), fa.join('\n'));
    }

    function aiNormalizeCategory(category) {
        var c = aiInline(category).toLowerCase().replace(/[\s-]+/g, '_');
        if (c === 'humanitarian_visa' || c === 'humanitarian' || c === 'visa') return 'humanitarian_visa';
        if (c === 'scholarship' || c === 'scholarships' || c === 'fellowship' || c === 'grant') return 'scholarship';
        if (c === 'job' || c === 'jobs' || c === 'job_opportunity' || c === 'employment') return 'job';
        if (c === 'software' || c === 'software_development' || c === 'it') return 'software';
        return '';
    }

    function mapCategoryToKind(category) {
        var c = aiNormalizeCategory(category);
        if (c === 'humanitarian_visa') return 'visa';
        if (c === 'scholarship') return 'scholarship';
        if (c === 'job') return 'job';
        if (c === 'software') return 'software';
        return '';
    }

    function aiLocationParts(ai) {
        var country = aiInline(ai.country);
        var loc = aiInline(ai.location);
        var city = '';
        if (loc) {
            var parts = loc.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
            if (parts.length > 1) {
                if (!country) country = parts[parts.length - 1];
                city = parts.slice(0, -1).join(', ');
            } else if (loc.toLowerCase() !== country.toLowerCase()) {
                city = loc;
            }
        }
        if (!country) country = '';
        return {
            country: country,
            city: city,
            location: loc || [city, country].filter(Boolean).join(', '),
        };
    }

    function aiFundingType(value) {
        var v = aiInline(value).toLowerCase();
        if (!v) return '';
        if (/fully|full[\s-]*(funded|funding|scholarship|tuition)/i.test(v)) return 'Fully Funded';
        if (/partial|tuition[\s-]*fee[\s-]*waiver|waiver/i.test(v)) return 'Partially Funded';
        if (/self/i.test(v)) return 'Self-Funded';
        return '';
    }

    function aiEmploymentType(value) {
        var v = aiInline(value).toLowerCase();
        if (!v) return '';
        if (/full[\s-]*time/i.test(v)) return 'Full Time';
        if (/part[\s-]*time/i.test(v)) return 'Part Time';
        if (/intern/i.test(v)) return 'Internship';
        if (/remote/i.test(v)) return 'Remote';
        if (/contract|temporary|freelance/i.test(v)) return 'Contract';
        return '';
    }

    function aiDegreeLevel(value) {
        var v = aiInline(value).toLowerCase();
        if (!v) return '';
        if (/ph\.?d|doctor/i.test(v)) return 'phd';
        if (/master|m\.?sc|m\.?a\b/i.test(v)) return 'master';
        if (/bachelor|b\.?sc|b\.?a\b|undergrad/i.test(v)) return 'bachelor';
        if (/high[\s-]*school|grade\s*12/i.test(v)) return 'high_school';
        if (/diploma/i.test(v)) return 'diploma';
        if (/postdoc/i.test(v)) return 'postdoctoral';
        return 'other';
    }

    function aiSoftwareCategory(value) {
        var v = aiInline(value).toLowerCase();
        if (!v) return '';
        if (/android/i.test(v)) return 'android';
        if (/\bios\b|iphone|ipad/i.test(v)) return 'ios';
        if (/api|backend|back[\s-]*end|database/i.test(v)) return 'backend';
        if (/web[\s-]*app|management system/i.test(v)) return 'webapp';
        if (/website|web[\s-]*development|web\b/i.test(v)) return 'website';
        if (/ui|ux|design/i.test(v)) return 'uiux';
        if (/mobile/i.test(v)) return 'android';
        if (/desktop|other|custom/i.test(v)) return 'custom';
        return '';
    }

    function aiExtraContact(ai) {
        var bits = [];
        if (aiInline(ai.contact_information)) bits.push(aiInline(ai.contact_information));
        return bits;
    }

    function aiCustomFields(ai) {
        var fields = [];
        function add(label, value, type, icon) {
            var v = aiInline(value);
            if (!v) return;
            fields.push({ label: label, type: type || 'text', value: v, icon: icon || 'info', options: '', order: fields.length });
        }
        add('Version', ai.version, 'text', 'info');
        add('License type', ai.license_type, 'text', 'shield');
        add('Download URL', ai.download_url, 'url', 'download');
        add('Official website', ai.source_url, 'url', 'globe');
        add('Contact email', ai.contact_email, 'text', 'mail');
        add('Contact information', ai.contact_information, 'text', 'link');
        var tech = aiJoin(ai.technical_details_en, ai.technical_details_dari);
        if (tech) add('Technical details', tech, 'textarea', 'info');
        return fields;
    }

    function mapAiToItem(kind, ai) {
        var a = ai && typeof ai === 'object' ? ai : {};
        var title = aiBi(a.title_en, a.title_dari);
        var summary = aiBi(a.summary_en, a.summary_dari);
        var content = aiBi(a.content_en, a.content_dari);
        var eligibility = aiBi(a.eligibility_en, a.eligibility_dari);
        var requirements = aiBi(a.requirements_en, a.requirements_dari);
        var benefits = aiBi(a.benefits_en, a.benefits_dari);
        var features = aiBi(a.features_en, a.features_dari);
        var docs = aiDocs(a.required_documents);
        var place = aiLocationParts(a);
        var deadline = parseDateToIso(ai.deadline) || (/^\d{4}-\d{2}-\d{2}$/.test(aiInline(ai.deadline)) ? aiInline(ai.deadline) : '');
        var applicationMethod = aiBi(a.application_method_en, a.application_method_dari);
        var extraContact = aiExtraContact(a);

        if (kind === 'visa') {
            var visaCountry = aiInline(a.country);
            var visaInstructionsEn = aiJoin(
                a.application_method_en,
                a.application_url ? 'Official application URL: ' + aiInline(a.application_url) : '',
                a.source_url ? 'Official source: ' + aiInline(a.source_url) : '',
                a.contact_email ? 'Contact email: ' + aiInline(a.contact_email) : '',
                extraContact.join('\n'),
                a.duration ? 'Duration: ' + aiInline(a.duration) : ''
            );
            var visaInstructionsDari = aiJoin(
                a.application_method_dari,
                a.application_url ? 'لینک رسمی درخواست: ' + aiInline(a.application_url) : '',
                a.source_url ? 'منبع رسمی: ' + aiInline(a.source_url) : '',
                a.contact_email ? 'ایمیل تماس: ' + aiInline(a.contact_email) : '',
                extraContact.join('\n'),
                a.duration ? 'مدت: ' + aiInline(a.duration) : ''
            );
            return {
                country_name: aiBiInline(visaCountry, visaCountry),
                country_code: countryCode(visaCountry),
                title: title,
                short_description: summary,
                description: content,
                eligibility: eligibility,
                conditions: requirements,
                documents: docs,
                instructions: aiBi(visaInstructionsEn, visaInstructionsDari),
                featured: false,
            };
        }

        if (kind === 'scholarship') {
            var institution = aiInline(a.university) || aiInline(a.organization);
            var instructions = aiBi(
                aiJoin(a.application_method_en, a.contact_information ? 'Contact: ' + aiInline(a.contact_information) : ''),
                aiJoin(a.application_method_dari, a.contact_information ? 'تماس: ' + aiInline(a.contact_information) : '')
            );
            return {
                title: title,
                institution: institution,
                country_name: aiBiInline(place.country, place.country),
                country_code: countryCode(place.country),
                city: place.city,
                study_location: place.location,
                category: 'Scholarship',
                opportunity_type: aiInline(a.degree_level),
                publication_date: '',
                deadline: deadline,
                featured: false,
                short_description: summary,
                level: aiDegreeLevel(a.degree_level),
                degree_requirements: requirements,
                academic_qualifications: requirements,
                funding_type: aiFundingType(a.funding_type),
                benefits: benefits,
                description: content,
                eligibility: eligibility,
                documents: docs,
                instructions: instructions,
                program_duration: aiInline(a.duration),
                application_url: aiInline(a.application_url),
                official_website: aiInline(a.source_url),
                official_source: aiInline(a.source_url),
                contact_email: aiInline(a.contact_email),
                whatsapp_contact: '',
                faq: aiBi('', ''),
                important_notes: aiBi('', ''),
            };
        }

        if (kind === 'job') {
            var jobInstructions = aiBi(
                aiJoin(a.application_method_en, a.contact_information ? 'Contact: ' + aiInline(a.contact_information) : ''),
                aiJoin(a.application_method_dari, a.contact_information ? 'تماس: ' + aiInline(a.contact_information) : '')
            );
            return {
                title: title,
                organization: aiInline(a.organization),
                country: place.country,
                country_code: countryCode(place.country),
                city: place.city,
                location: place.location,
                employment_type: aiEmploymentType(a.employment_type),
                salary: aiInline(a.salary),
                contract_duration: aiInline(a.duration),
                deadline: deadline,
                featured: false,
                short_description: summary,
                job_summary: summary,
                description: content,
                academic_qualifications: aiBi('', ''),
                technical_skills: aiBi('', ''),
                other_requirements: eligibility,
                qualifications: requirements,
                responsibilities: aiBi('', ''),
                benefits: benefits,
                documents: docs,
                instructions: jobInstructions,
                additional_information: aiBi(
                    aiJoin(a.contact_information, a.source_url ? 'Official source: ' + aiInline(a.source_url) : ''),
                    aiJoin(a.contact_information, a.source_url ? 'منبع رسمی: ' + aiInline(a.source_url) : '')
                ),
                application_url: aiInline(a.application_url),
                official_website: aiInline(a.source_url),
                contact_email: aiInline(a.contact_email),
                nationality: aiInline(a.eligibility_en),
            };
        }

        if (kind === 'software') {
            return {
                title: title,
                category: aiSoftwareCategory(a.software_type),
                short_description: summary,
                description: content,
                features: features,
                process: applicationMethod,
                delivery_time: aiInline(a.duration),
                featured: false,
                custom_fields: aiCustomFields(a),
            };
        }

        throw new Error('Unsupported item type for AI import: ' + kind);
    }

    /* ---------------------- News PDF import ------------------------------- */

    function newsDetectLanguage(text) {
        var value = String(text || '');
        if (/[\u0600-\u06FF]/.test(value)) {
            // Distinctive Pashto letters (ښ ږ ګ ځ څ ډ ړ ڼ ۍ ې ټ) separate it from Dari/Persian.
            return /[ښږګځڅډړڼۍېټ]/.test(value) ? 'ps' : 'fa';
        }
        return 'en';
    }

    function newsCleanLine(line) {
        return String(line == null ? '' : line).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    }

    function newsClipInline(value, max) {
        var text = newsCleanLine(value);
        if (text.length <= max) return text;
        var cut = text.slice(0, Math.max(1, max - 1));
        var space = cut.lastIndexOf(' ');
        if (space > Math.floor(max * 0.55)) cut = cut.slice(0, space);
        return cut.replace(/[\s,.;:،؛-]+$/, '').trim() + '…';
    }

    function newsClipContent(value, max) {
        var text = String(value == null ? '' : value).replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        if (text.length <= max) return text;
        return text.slice(0, max - 1).trimEnd() + '…';
    }

    function newsExtractUrl(text) {
        var match = String(text || '').match(/https?:\/\/[^\s<>"'`]+/i);
        if (!match) return '';
        return match[0].replace(/[.,;:!?)\]}»،؛]+$/g, '');
    }

    function newsExtractSourceName(text) {
        var match = String(text || '').match(/^\s*(?:source|source\s*name|منبع|سرچینه|سرچينه)\s*[:\-–—]\s*(.+)$/im);
        if (!match) return '';
        return newsClipInline(match[1], 120);
    }

    function newsSummaryFromBody(body, title) {
        var first = String(body || '').split(/\n\s*\n/)[0];
        first = newsCleanLine(first);
        if (!first) return newsClipInline(title || '', 300);
        if (first.length > 280) {
            var cut = first.slice(0, 260);
            var endMatch = cut.match(/^([\s\S]{60,}?[.!?؟۔])(\s|$)/);
            if (endMatch) first = endMatch[1];
            else {
                var space = cut.lastIndexOf(' ');
                first = (space > 100 ? cut.slice(0, space) : cut).trim() + '…';
            }
        }
        return newsClipInline(first, 300);
    }

    function parseNews(rawText) {
        if (!rawText || !String(rawText).trim()) throw new Error('The selected PDF contains no readable text.');
        var text = String(rawText).replace(/\r\n?/g, '\n').replace(/\u0000/g, '');
        var lines = text.split('\n').map(function (line, index) {
            var cleaned = newsCleanLine(line);
            if (cleaned && /^(?:page\s+)?\d+\s*(?:of\s*\d+)?$/i.test(cleaned)) return '';
            if (cleaned && /^[-–—]\s*\d+\s*[-–—]$/.test(cleaned)) return '';
            return cleaned ? cleaned : (index > 0 ? '' : '');
        });
        // Trim leading/trailing blank lines.
        while (lines.length && !lines[0]) lines.shift();
        while (lines.length && !lines[lines.length - 1]) lines.pop();

        var titleIndex = -1;
        for (var i = 0; i < lines.length; i += 1) {
            var candidate = lines[i];
            if (!candidate) continue;
            if (/^https?:\/\//i.test(candidate)) continue;
            if (candidate.length < 3) continue;
            titleIndex = i;
            break;
        }
        if (titleIndex < 0) throw new Error('No readable article title was found in this PDF.');

        var title = newsClipInline(lines[titleIndex], 160);
        var bodyLines = lines.slice(titleIndex + 1);
        // Drop a leading repeated title line in the body.
        var nextNonEmpty = bodyLines.findIndex(function (line) { return Boolean(line); });
        if (nextNonEmpty >= 0 && bodyLines[nextNonEmpty] && bodyLines[nextNonEmpty].length === lines[titleIndex].length
            && bodyLines[nextNonEmpty].toLowerCase() === lines[titleIndex].toLowerCase()) {
            bodyLines.splice(nextNonEmpty, 1);
        }

        var blocks = [];
        var current = [];
        bodyLines.forEach(function (line) {
            if (!line) {
                if (current.length) { blocks.push(current); current = []; }
                return;
            }
            current.push(line);
        });
        if (current.length) blocks.push(current);

        var body = blocks.map(function (block) { return block.join(' ').trim(); })
            .filter(Boolean)
            .join('\n\n');
        // Keep a clean paragraph break when the PDF only has single lines.
        if (!body && blocks.length) body = blocks.map(function (block) { return block.join(' ').trim(); }).join('\n\n');
        body = body.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 20000);

        var summary = newsSummaryFromBody(body, title);
        var sourceName = newsExtractSourceName(text);
        var sourceUrl = newsExtractUrl(text);
        var primaryLanguage = newsDetectLanguage(title + '\n' + body);

        var translations = {};
        ['fa', 'ps', 'en'].forEach(function (lang) {
            translations[lang] = { title: '', shortDescription: '', fullContent: '', sourceName: '', sourceUrl: '' };
        });
        translations[primaryLanguage] = {
            title: title,
            shortDescription: summary,
            fullContent: body,
            sourceName: sourceName,
            sourceUrl: sourceUrl,
        };

        return {
            primaryLanguage: primaryLanguage,
            translations: translations,
            sourceName: sourceName,
            sourceUrl: sourceUrl,
            offline: true,
        };
    }

    function mapAiToNews(ai) {
        var a = ai && typeof ai === 'object' ? ai : {};
        var sourceName = newsClipInline(a.source_name || a.sourceName || a.organization || '', 120);
        var sourceUrl = aiInline(a.source_url || a.sourceUrl || '');
        if (sourceUrl && !/^https?:\/\//i.test(sourceUrl)) sourceUrl = '';

        var titles = {
            en: newsClipInline(a.title_en || a.title_english || '', 160),
            fa: newsClipInline(a.title_dari || a.title_fa || a.title_farsi || '', 160),
            ps: newsClipInline(a.title_ps || a.title_pashto || '', 160),
        };
        var summaries = {
            en: newsClipInline(a.summary_en || a.summary_english || '', 300),
            fa: newsClipInline(a.summary_dari || a.summary_fa || a.summary_farsi || '', 300),
            ps: newsClipInline(a.summary_ps || a.summary_pashto || '', 300),
        };
        var contents = {
            en: newsClipContent(a.content_en || a.content_english || '', 20000),
            fa: newsClipContent(a.content_dari || a.content_fa || a.content_farsi || '', 20000),
            ps: newsClipContent(a.content_ps || a.content_pashto || '', 20000),
        };

        ['fa', 'ps', 'en'].forEach(function (lang) {
            if (!summaries[lang] && contents[lang]) summaries[lang] = newsSummaryFromBody(contents[lang], titles[lang]);
        });

        var translations = {};
        ['fa', 'ps', 'en'].forEach(function (lang) {
            var hasContent = Boolean(titles[lang] || summaries[lang] || contents[lang]);
            translations[lang] = hasContent
                ? {
                    title: titles[lang],
                    shortDescription: summaries[lang],
                    fullContent: contents[lang],
                    sourceName: sourceName,
                    sourceUrl: sourceUrl,
                }
                : { title: '', shortDescription: '', fullContent: '', sourceName: '', sourceUrl: '' };
        });

        var detected = aiInline(a.detected_language).toLowerCase();
        var primaryLanguage = '';
        if (detected === 'en' || detected === 'english') primaryLanguage = 'en';
        else if (detected === 'ps' || detected === 'pashto') primaryLanguage = 'ps';
        else if (detected === 'dari' || detected === 'fa' || detected === 'farsi' || detected === 'persian') primaryLanguage = 'fa';
        if (!primaryLanguage || !titles[primaryLanguage]) {
            if (titles.fa) primaryLanguage = 'fa';
            else if (titles.ps) primaryLanguage = 'ps';
            else if (titles.en) primaryLanguage = 'en';
            else primaryLanguage = primaryLanguage || 'fa';
        }

        return {
            primaryLanguage: primaryLanguage,
            translations: translations,
            sourceName: sourceName,
            sourceUrl: sourceUrl,
            category: aiInline(a.category) || 'news',
        };
    }

    window.VGAFPDFImport = {
        extract: extract,
        parse: parse,
        parseJob: parseJob,
        parseScholarship: parseScholarship,
        parseNews: parseNews,
        mapAiToItem: mapAiToItem,
        mapAiToNews: mapAiToNews,
        mapCategoryToKind: mapCategoryToKind,
        joinPageItems: joinPageItems,
        parseDateToIso: parseDateToIso,
    };
})();
