'use strict';

/* ==========================================================================
   VISA GUIDE AF — Grounded website assistant (/ai)
   - Answers only from live website data (public_items / public_news) and
     facts published on the site's own pages (FAQ, guide, about, contact).
   - Trilingual (Dari / Pashto / English), RTL/LTR aware.
   - Human-team voice; never mentions an AI model or provider.
   - Exposes window.VGAF_AI for debugging / tests.
   ========================================================================== */

(function () {
    var T = {
        fa: {
            eyebrow: 'دستیار هوشمند',
            pageTitle: 'دستیار هوشمند',
            title: 'دستیار ویزا گاید اف',
            subtitle: 'پاسخ سریع و روشن بر اساس معلومات همین وب‌سایت درباره ویزای بشردوستانه، بورسیه‌ها، فرصت‌های شغلی و خدمات نرم‌افزاری.',
            chatTitle: 'دستیار ویزا گاید اف',
            status: 'آنلاین — آماده پاسخ‌گویی',
            resetLabel: 'گفتگوی جدید',
            inputPlaceholder: 'سوال خود را بنویسید…',
            inputLabel: 'سوال شما',
            sendLabel: 'ارسال',
            topicsLabel: 'موضوعات پرتکرار',
            footNote: 'پاسخ‌ها فقط بر اساس معلومات همین وب‌سایت است.',
            waInline: 'مشاوره انسانی در واتساپ',
            typing: 'در حال نوشتن پاسخ…',
            topics: { visa: 'ویزای بشردوستانه', scholarship: 'بورسیه‌ها', job: 'فرصت‌های شغلی', software: 'توسعه نرم‌افزار', faq: 'SIV و اسپانسرشیپ', contact: 'راه‌های تماس' },
            topicQueries: {
                visa: 'برنامه‌های ویزای بشردوستانه موجود کدام‌ها هستند؟',
                scholarship: 'بورسیه‌های تحصیلی موجود را معرفی کنید',
                job: 'فرصت‌های شغلی موجود را معرفی کنید',
                software: 'خدمات توسعه نرم‌افزار شما چیست؟',
                faq: 'درباره SIV، اسپانسرشیپ و USRAP معلومات بدهید',
                contact: 'راه‌های تماس با ویزا گاید اف چیست؟'
            },
            welcome: 'سلام! 👋 من دستیار ویزا گاید اف هستم. درباره ویزای بشردوستانه، بورسیه‌ها، فرصت‌های شغلی، خدمات نرم‌افزاری، فیس‌ها و روند ثبت درخواست بپرسید تا بر اساس معلومات همین وب‌سایت راهنمایی‌تان کنم.',
            welcomeHint: 'مثلاً: «شرایط ویزای سویس چیست؟» یا «بورسیه‌های موجود را معرفی کن».',
            greeting: 'سلام و خوش آمدید! چطور می‌توانم کمکتان کنم؟ درباره ویزای بشردوستانه، بورسیه‌ها، فرصت‌های شغلی یا خدمات نرم‌افزاری بپرسید.',
            thanks: 'خواهش می‌کنم! هر وقت سوال دیگری داشتید در خدمتم. 🙏',
            bye: 'خداحافظ و موفق باشید! هر زمان نیاز داشتید در واتساپ و همین صفحه در خدمت شما هستیم.',
            visaListIntro: 'این‌ها برنامه‌های ویزای بشردوستانه موجود در وب‌سایت هستند:',
            noVisa: 'در حال حاضر برنامه ویزای بشردوستانه‌ای در وب‌سایت ثبت نشده است. به‌زودی برنامه‌های جدید اضافه می‌شوند.',
            visaDetailIntro: 'معلومات این برنامه ویزای بشردوستانه در وب‌سایت:',
            allVisas: 'همه برنامه‌ها',
            visaUnsupported: 'در حال حاضر برای این کشور برنامه ویزای بشردوستانه در وب‌سایت ثبت نشده است. برنامه‌های فعال فعلی عبارت‌اند از:',
            matchedIntro: 'این مورد را در وب‌سایت داریم:',
            feeShort: 'فیس',
            noFee: 'فیس ثبت‌نام برای این مورد تنظیم نشده',
            scholarshipListIntro: 'بورسیه‌های تحصیلی موجود در وب‌سایت:',
            noScholarship: 'در حال حاضر بورسیه‌ای در وب‌سایت ثبت نشده است. می‌توانید از طریق واتساپ با تیم ما در تماس باشید.',
            scholarshipDetailIntro: 'جزئیات این بورسیه در وب‌سایت:',
            allScholarships: 'همه بورسیه‌ها',
            jobListIntro: 'فرصت‌های شغلی موجود در وب‌سایت:',
            noJob: 'در حال حاضر فرصت شغلی جدیدی ثبت نشده است. برای اطلاع از اعلان‌های بعدی با ما در تماس باشید.',
            jobDetailIntro: 'جزئیات این فرصت شغلی در وب‌سایت:',
            allJobs: 'همه فرصت‌ها',
            vacancies: 'تعداد بست',
            softwareListIntro: 'خدمات توسعه نرم‌افزار ویزا گاید اف:',
            softwareServicesIntro: 'در حال حاضر مورد نرم‌افزاری در وب‌سایت ثبت نشده، اما این خدمات در وب‌سایت معرفی شده‌اند:',
            noSoftware: 'هنوز خدمت نرم‌افزاری در وب‌سایت ثبت نشده است.',
            softwareDetailIntro: 'معلومات این خدمت نرم‌افزاری:',
            allSoftware: 'همه خدمات نرم‌افزاری',
            softwarePrice: 'قیمت',
            sivIntro: 'بر اساس بخش سوالات متداول وب‌سایت درباره برنامه SIV:',
            sivBullets: [
                'طبق اعلام وزارت امور خارجه ایالات متحده، برنامه SIV بر اساس تخصیص سال مالی ۲۰۲۴ همچنان در حال اجرا است.',
                'روند دریافت تأییدیه مأموریت (COM) برای متقاضیان SIV ادامه دارد.',
                'صدور ویزا برای برخی متقاضیان SIV با محدودیت یا توقف مواجه است.',
                'رفتن به مصاحبه در کشور ثالث ممکن است نتیجه قطعی نداشته باشد.',
                'فرمان F-212 شامل محدودیت‌های سفر و ورود برای برخی کشورها از جمله افغانستان است.',
                'متقاضیان SIV می‌توانند به سایر برنامه‌های مهاجرتی نیز درخواست بدهند.'
            ],
            sponsorIntro: 'بر اساس بخش سوالات متداول وب‌سایت درباره اسپانسرشیپ:',
            sponsorBullets: [
                'روند مصاحبه در برخی موارد ادامه دارد، اما صدور ویزا با محدودیت مواجه است.',
                'رفتن به مصاحبه در شرایط فعلی تضمینی برای دریافت ویزا نیست.',
                'در بسیاری از موارد متقاضیان می‌توانند درخواست تعویق مصاحبه بدهند.',
                'برخی از متقاضیان ممکن است مشمول محدودیت‌های سفر باشند.',
                'صدور ویزا در برخی پرونده‌ها با تأخیر مواجه است.'
            ],
            usrapIntro: 'بر اساس بخش سوالات متداول وب‌سایت درباره USRAP:',
            usrapBullets: [
                'برنامه USRAP برای متقاضیان P1 و P2 در حال حاضر در وضعیت تعلیق قرار دارد.',
                'شامل شدن متقاضیان در سال ۲۰۲۷ در حد احتمال است و به تصمیمات آینده دولت ایالات متحده بستگی دارد.',
                'اولویت‌بندی پذیرش پناهندگان بر اساس سیاست‌های جاری تعیین می‌شود.'
            ],
            faqLink: 'مشاهده سوالات متداول',
            feesIntro: 'فیس‌های ثبت‌نام خدمات ویزا گاید اف:',
            feeScholarship: 'فیس ثبت‌نام بورسیه',
            feeJob: 'فیس ثبت‌نام فرصت شغلی',
            feeSoftware: 'خدمات نرم‌افزاری: قیمت هر خدمت در صفحه همان خدمت درج شده است.',
            feesNote: 'مبلغ دقیق هر برنامه در صفحه جزئیات آن درج شده است. پرداخت آنلاین HesabPay هنوز فعال نشده و هماهنگی پرداخت از طریق واتساپ انجام می‌شود.',
            payNote: 'پرداخت آنلاین از طریق HesabPay هنوز فعال نشده است؛ فعلاً هیچ مبلغی از شما دریافت نمی‌شود و وضعیت پرداخت «در انتظار» باقی می‌ماند. پس از ثبت درخواست، تیم ما برای هماهنگی پرداخت در واتساپ با شما در تماس می‌شود.',
            payNoteActive: 'پرداخت آنلاین HesabPay فعال است و می‌توانید پس از ثبت درخواست مبلغ را از طریق HesabPay پرداخت کنید.',
            docsIntro: 'به‌طور کلی در وب‌سایت این موارد برای آماده‌سازی اسناد مطرح شده است:',
            docsBullets: [
                'اسناد هویتی و شخصی مانند تذکره و پاسپورت (در برخی برنامه‌ها پاسپورت حتی منقضی هم قابل قبول است).',
                'مدارک تحصیلی و کاری مرتبط با برنامه یا فرصت مورد نظر.',
                'آماده‌سازی و در صورت نیاز ترجمه اسناد.',
                'فهرست دقیق اسناد هر برنامه در صفحه جزئیات همان برنامه درج شده است.'
            ],
            docsMatchedIntro: 'اسناد مورد نیاز این مورد در وب‌سایت:',
            documentPage: 'راهنمای اسناد',
            stepsIntro: 'برای ثبت درخواست در ویزا گاید اف این مراحل را دنبال کنید:',
            steps: [
                'از بخش دسته‌بندی‌ها، برنامه یا خدمت مورد نظر (ویزا، بورسیه، شغل یا نرم‌افزار) را انتخاب کنید.',
                'صفحه جزئیات را باز کنید و شرایط، اسناد مورد نیاز و فیس ثبت‌نام را مطالعه کنید.',
                'گزینه «افزودن به درخواست» را بزنید تا مورد به سبد درخواست اضافه شود.',
                'در صفحه سبد، نام، شماره تماس و توضیحات خود را وارد کرده و درخواست را ثبت کنید؛ شماره مرجع را نگه دارید.',
                'وضعیت درخواست را از بخش پیگیری در صفحه سبد یا از طریق واتساپ دنبال کنید.'
            ],
            browseServices: 'مشاهده خدمات',
            guideLink: 'رهنمودها',
            trackIntro: 'برای پیگیری درخواست، به صفحه «سبد و درخواست‌ها» بروید و در بخش پیگیری، شماره مرجع (مثل VGAF-…) و شماره تماس ثبت‌شده را وارد کنید. درخواست‌های اخیر این دستگاه نیز در همان صفحه نمایش داده می‌شود؛ شماره مرجع را نزد خود نگه دارید.',
            openCart: 'رفتن به سبد و پیگیری',
            cartIntro: 'برای ثبت درخواست، خدمات مورد نظر را از دسته‌بندی‌ها انتخاب کرده و به سبد اضافه کنید. در صفحه سبد می‌توانید اقلام، مجموع مبلغ، فیس‌ها و معلومات ثبت‌نام (نام، شماره تماس، ایمیل و توضیحات) را بررسی کرده و درخواست را ثبت کنید.',
            contactIntro: 'راه‌های تماس با تیم ویزا گاید اف:',
            contactCoverage: 'ما به همه ولایات افغانستان و متقاضیان در سراسر جهان به‌صورت آنلاین خدمات ارائه می‌دهیم.',
            contactPage: 'صفحه تماس',
            agentsPage: 'نمایندگی‌ها',
            aboutIntro: 'درباره ویزا گاید اف:',
            aboutBullets: [
                'شرکت Visa Guide Af (راهنمای ویزا) از سال ۲۰۱۶ میلادی فعالیت دارد و بیش از ۱۰ سال سابقه کار در حوزه مشاوره و خدمات مهاجرتی دارد.',
                'شماره جواز فعالیت: ۵۵۵۹۸۰',
                'خدمات اصلی: مشاوره مهاجرتی، ویزای بشردوستانه، بورسیه‌های تحصیلی، فرصت‌های شغلی، خدمات دیجیتال و نشر اخبار مهاجرت.',
                'محدوده ارائه خدمات: افغانستان و متقاضیان در سراسر جهان.'
            ],
            aboutPage: 'درباره ما',
            guideIntro: 'در بخش رهنمودهای وب‌سایت این مسیرها معرفی شده‌اند:',
            guideBullets: [
                'مشاوره مهاجرتی از طریق واتساپ متناسب با وضعیت شما',
                'ویزاهای بشردوستانه: مشاهده کشورها، شرایط، اسناد و فیس ثبت‌نام',
                'بخش‌های خدمات: ویزا، بورسیه، فرصت‌های شغلی و توسعه نرم‌افزار',
                'اسناد و مدارک، پیگیری درخواست و سوالات متداول'
            ],
            categoriesIntro: 'دسته‌بندی‌های خدمات در وب‌سایت:',
            newsIntro: 'آخرین اخبار منتشرشده در وب‌سایت:',
            newsEmpty: 'فعلاً خبر تازه‌ای در وب‌سایت منتشر نشده است. اخبار جدید در صفحه اصلی نمایش داده می‌شوند.',
            newsLink: 'اخبار در صفحه اصلی',
            deadlinesIntro: 'مهلت‌های درج‌شده برای موارد موجود در وب‌سایت:',
            noDeadlines: 'در حال حاضر مهلت زمانی برای موارد موجود در وب‌سایت ثبت نشده است.',
            fallback: 'در حال حاضر فقط می‌توانم درباره موضوعات موجود در همین وب‌سایت پاسخ بدهم: ویزای بشردوستانه، بورسیه‌ها، فرصت‌های شغلی، خدمات نرم‌افزاری، فیس‌ها، اسناد و مدارک، سبد درخواست، پیگیری و راه‌های تماس. برای سوالات دیگر، تیم ویزا گاید اف در واتساپ و صفحه تماس پاسخگوی شماست.',
            contactUs: 'صفحه تماس'
        },
        ps: {
            eyebrow: 'هوښیار مرستیال',
            pageTitle: 'هوښیار مرستیال',
            title: 'د ویزا ګایډ اف مرستیال',
            subtitle: 'د همدې وېبسایټ له معلوماتو پر بنسټ د بشردوستانه ویزو، بورسیو، کاري فرصتونو او سافټویر خدماتو په اړه ژر او روښانه ځوابونه.',
            chatTitle: 'د ویزا ګایډ اف مرستیال',
            status: 'آنلاین — د ځواب ویلو ته چمتو',
            resetLabel: 'نوې خبرې اترې',
            inputPlaceholder: 'خپله پوښتنه ولیکئ…',
            inputLabel: 'ستاسو پوښتنه',
            sendLabel: 'لېږل',
            topicsLabel: 'تکراري موضوعات',
            footNote: 'ځوابونه یوازې د همدې وېبسایټ له معلوماتو پر بنسټ دي.',
            waInline: 'په واټساپ کې انساني مشوره',
            typing: 'ځواب لیکل کیږي…',
            topics: { visa: 'بشردوستانه ویزه', scholarship: 'بورسۍ', job: 'کاري فرصتونه', software: 'سافټویر جوړول', faq: 'SIV او سپانسرشيپ', contact: 'د اړیکې لارې' },
            topicQueries: {
                visa: 'د بشردوستانه ویزو موجود پروګرامونه کوم دي؟',
                scholarship: 'موجودې تحصیلي بورسۍ معرفي کړئ',
                job: 'موجود کاري فرصتونه معرفي کړئ',
                software: 'ستاسو د سافټویر جوړولو خدمات کوم دي؟',
                faq: 'د SIV، سپانسرشيپ او USRAP په اړه معلومات راکړئ',
                contact: 'د ویزا ګایډ اف سره د اړیکې لارې کومې دي؟'
            },
            welcome: 'سلام! 👋 زه د ویزا ګایډ اف مرستیال یم. د بشردوستانه ویزو، بورسیو، کاري فرصتونو، سافټویر خدماتو، فیسونو او د غوښتنې ثبت بهیر په اړه پوښتنه وکړئ څو د همدې وېبسایټ له معلوماتو پر بنسټ سم لارښوونه وکړم.',
            welcomeHint: 'د بېلګې په توګه: «د سویس د ویزې شرایط څه دي؟» یا «موجودې بورسۍ معرفي کړئ».',
            greeting: 'سلام او ښه راغلاست! څنګه کولی شم مرسته وکړم؟ د بشردوستانه ویزو، بورسیو، کاري فرصتونو یا سافټویر خدماتو په اړه پوښتنه وکړئ.',
            thanks: 'ډېره مننه! هر وخت چې بلې پوښتنې درلودې، زه حاضر یم. 🙏',
            bye: 'په مخه دې ښه او بریالئ وي! هر وخت چې اړتیا درلودله، په واټساپ او همدې پاڼه کې موږ سره اړیکه ونیسئ.',
            visaListIntro: 'دا په وېبسایټ کې موجود د بشردوستانه ویزو پروګرامونه دي:',
            noVisa: 'اوس مهال په وېبسایټ کې د بشردوستانه ویزې هیڅ پروګرام نه دی ثبت شوی. ژر به نوي پروګرامونه اضافه شي.',
            visaDetailIntro: 'په وېبسایټ کې د دې بشردوستانه ویزې پروګرام معلومات:',
            allVisas: 'ټول پروګرامونه',
            visaUnsupported: 'اوس مهال د دې هېواد لپاره په وېبسایټ کې د بشردوستانه ویزې پروګرام نه دی ثبت شوی. اوسني فعال پروګرامونه دا دي:',
            matchedIntro: 'دا مورد په وېبسایټ کې لرو:',
            feeShort: 'فیس',
            noFee: 'د دې مورد لپاره د ثبت فیس نه دی ټاکل شوی',
            scholarshipListIntro: 'په وېبسایټ کې موجودې تحصیلي بورسۍ:',
            noScholarship: 'اوس مهال په وېبسایټ کې هیڅ بورسه نه ده ثبت شوې. کولی شئ د واټساپ له لارې زموږ له ټیم سره اړیکه ونیسئ.',
            scholarshipDetailIntro: 'په وېبسایټ کې د دې بورسې تفصیلات:',
            allScholarships: 'ټولې بورسۍ',
            jobListIntro: 'په وېبسایټ کې موجود کاري فرصتونه:',
            noJob: 'اوس مهال نوی کاري فرصت نه دی ثبت شوی. د راتلونکو اعلانونو لپاره موږ سره اړیکه ونیسئ.',
            jobDetailIntro: 'په وېبسایټ کې د دې کاري فرصت تفصیلات:',
            allJobs: 'ټول فرصتونه',
            vacancies: 'د بستونو شمېر',
            softwareListIntro: 'د ویزا ګایډ اف سافټویر جوړولو خدمات:',
            softwareServicesIntro: 'اوس مهال په وېبسایټ کې د سافټویر مورد نه دی ثبت شوی، خو دا خدمات په وېبسایټ کې معرفي شوي دي:',
            noSoftware: 'لا په وېبسایټ کې د سافټویر خدمت نه دی ثبت شوی.',
            softwareDetailIntro: 'د دې سافټویر خدمت معلومات:',
            allSoftware: 'ټول سافټویر خدمات',
            softwarePrice: 'بیه',
            sivIntro: 'د وېبسایټ د ډېرو پوښتل شویو پوښتنو له مخې د SIV پروګرام په اړه:',
            sivBullets: [
                'د متحده ایالاتو د بهرنیو چارو وزارت په وینا، د SIV پروګرام د ۲۰۲۴ مالي کال د تخصیص له مخې روان دی.',
                'د SIV غوښتونکو لپاره د ماموریت تایید (COM) ترلاسه کولو بهیر دوام لري.',
                'د ځینو غوښتونکو لپاره د ویزو صادرول محدود شوي یا درول شوي دي.',
                'په دریم هېواد کې مرکې ته تلل ممکن حتمي پایله ونلري.',
                'د F-212 فرمان د سفر او ننوتلو محدودیتونه لري چې افغانستان هم پکې شامل دی.',
                'د SIV غوښتونکي کولی شي نورو مهاجرتي پروګرامونو ته هم غوښتنلیک ورکړي.'
            ],
            sponsorIntro: 'د وېبسایټ د ډېرو پوښتل شویو پوښتنو له مخې د سپانسرشيپ په اړه:',
            sponsorBullets: [
                'په ځینو مواردو کې مرکې دوام لري، خو د ویزو صادرول محدود دي.',
                'اوس مهال مرکې ته تلل د ویزې ترلاسه کولو تضمین نه کوي.',
                'په ډېرو مواردو کې غوښتونکي کولی شي د مرکې ځنډ غوښتنه وکړي.',
                'ځینې غوښتونکي ممکن د سفر محدودیتونو سره مخ وي.',
                'په ځینو قضیو کې د ویزو صادرول ځنډیدلي دي.'
            ],
            usrapIntro: 'د وېبسایټ د ډېرو پوښتل شویو پوښتنو له مخې د USRAP په اړه:',
            usrapBullets: [
                'د P1 او P2 غوښتونکو لپاره د USRAP پروګرام اوس مهال ځنډول شوی دی.',
                'په ۲۰۲۷ کې د غوښتونکو شاملیدل یو احتمال دی او د متحده ایالاتو د راتلونکو پریکړو پورې اړه لري.',
                'د کډوالو د منلو لومړیتوبونه د اوسنیو پالیسیو له مخې ټاکل کیږي.'
            ],
            faqLink: 'ډېرې پوښتل شوې پوښتنې',
            feesIntro: 'د ویزا ګایډ اف د خدماتو د ثبت فیسونه:',
            feeScholarship: 'د بورسې د ثبت فیس',
            feeJob: 'د کاري فرصت د ثبت فیس',
            feeSoftware: 'سافټویر خدمات: د هر خدمت بیه د هماغه خدمت په پاڼه کې درج شوې ده.',
            feesNote: 'د هر پروګرام دقیقه بیه په تفصیلی پاڼه کې درج شوې ده. آنلاین HesabPay تادیه لا فعاله نه ده او د تادیې همغږي د واټساپ له لارې کیږي.',
            payNote: 'د HesabPay آنلاین تادیه لا فعاله نه ده؛ اوس مهال له تاسو هیڅ مبلغ نه اخیستل کیږي او د تادیې حالت «په تمه» پاتې کیږي. له غوښتنې ثبت وروسته زموږ ټیم د تادیې همغږي لپاره په واټساپ کې تاسو سره اړیکه نیسي.',
            payNoteActive: 'HesabPay آنلاین تادیه فعاله ده او له غوښتنې ثبت وروسته کولی شئ مبلغ د HesabPay له لارې تادیه کړئ.',
            docsIntro: 'په وېبسایټ کې د اسنادو چمتو کولو لپاره په عمومي ډول دا موارد ذکر شوي دي:',
            docsBullets: [
                'د هویت او شخصي اسناد لکه تذکره او پاسپورت (په ځینو پروګرامونو کې پاسپورت که پای ته رسېدلی هم منل کیږي).',
                'د اړوند پروګرام یا فرصت سره سم تحصیلي او کاري مدرکونه.',
                'د اسنادو چمتو کول او په اړتیا کې ژباړه.',
                'د هر پروګرام دقیق د اسنادو لست د هماغه پروګرام په تفصیلی پاڼه کې درج شوی دی.'
            ],
            docsMatchedIntro: 'په وېبسایټ کې د دې مورد اړین اسناد:',
            documentPage: 'د اسنادو لارښود',
            stepsIntro: 'په ویزا ګایډ اف کې د غوښتنې ثبتولو لپاره دا مرحلې تعقیب کړئ:',
            steps: [
                'له کټګوریو څخه خپل ګټور پروګرام یا خدمت (ویزه، بورسه، دنده یا سافټویر) وټاکئ.',
                'د تفصیلاتو پاڼه پرانیزئ او شرایط، اړین اسناد او د ثبت فیس ولولئ.',
                'د «غوښتنې ته اضافه کړه» تڼۍ کېکاږئ څو مورد د غوښتنې سبد ته اضافه شي.',
                'د سبد په پاڼه کې خپل نوم، د تلیفون شمېره او توضیحات ولیکئ او غوښتنه ثبت کړئ؛ مرجع شمېره وساتئ.',
                'د غوښتنې حالت د سبد پاڼې د تعقیب برخې یا واټساپ له لارې تعقیب کړئ.'
            ],
            browseServices: 'خدمات وګورئ',
            guideLink: 'لارښوونې',
            trackIntro: 'د غوښتنې د تعقیب لپاره «سبد او غوښتنې» پاڼې ته لاړ شئ او د تعقیب په برخه کې مرجع شمېره (لکه VGAF-…) او ثبت شوې تلیفون شمېره ولیکئ. د دې وسیلې وروستنۍ غوښتنې هم په هماغه پاڼه ښکاري؛ مرجع شمېره له ځان سره وساتئ.',
            openCart: 'سبد او تعقیب ته لاړ شئ',
            cartIntro: 'د غوښتنې ثبتولو لپاره له کټګوریو خپلې اړوندې خدمات وټاکئ او سبد ته یې اضافه کړئ. د سبد په پاڼه کې کولی شئ اقلام، ټول مبلغ، فیسونه او د ثبت معلومات (نوم، تلیفون، ایمیل او توضیحات) وګورئ او غوښتنه ثبت کړئ.',
            contactIntro: 'د ویزا ګایډ اف ټیم سره د اړیکې لارې:',
            contactCoverage: 'موږ د افغانستان ټولو ولایتونو او په نړۍ کې غوښتونکو ته آنلاین خدمات وړاندې کوو.',
            contactPage: 'د اړیکې پاڼه',
            agentsPage: 'استازیتوبونه',
            aboutIntro: 'د ویزا ګایډ اف په اړه:',
            aboutBullets: [
                'د Visa Guide Af شرکت له ۲۰۱۶ میلادي کال راهیسې فعال دی او په کډوالۍ مشوره او خدماتو کې له ۱۰ کلونو ډېره تجربه لري.',
                'د جواز شمېره: ۵۵۵۹۸۰',
                'اصلي خدمات: د کډوالۍ مشوره، بشردوستانه ویزه، تحصیلي بورسۍ، کاري فرصتونه، ډیجیټل خدمات او د کډوالۍ خبرونه.',
                'د خدماتو ساحه: افغانستان او په نړیواله کچه غوښتونکي.'
            ],
            aboutPage: 'زموږ په اړه',
            guideIntro: 'د وېبسایټ د لارښوونو په برخه کې دا لارې معرفي شوي دي:',
            guideBullets: [
                'له واټساپ له لارې د خپل حالت سره سمه د کډوالۍ مشوره',
                'بشردوستانه ویزې: هېوادونه، شرایط، اسناد او د ثبت فیس وګورئ',
                'د خدماتو برخې: ویزه، بورسه، کاري فرصتونه او سافټویر جوړول',
                'اسناد او مدرکونه، د غوښتنې تعقیب او ډېرې پوښتل شوې پوښتنې'
            ],
            categoriesIntro: 'د وېبسایټ د خدماتو کټګورۍ:',
            newsIntro: 'په وېبسایټ کې وروستي خپاره شوي خبرونه:',
            newsEmpty: 'اوس مهال په وېبسایټ کې تازه خبر نه دی خپور شوی. نوي خبرونه په اصلي پاڼه ښکاري.',
            newsLink: 'په اصلي پاڼه کې خبرونه',
            deadlinesIntro: 'په وېبسایټ کې د موجودو مواردو لپاره درج شوې نېټې:',
            noDeadlines: 'اوس مهال په وېبسایټ کې د موجودو مواردو لپاره وروستۍ نېټه نه ده ثبت شوې.',
            fallback: 'اوس مهال یوازې د همدې وېبسایټ د موضوعاتو په اړه ځواب ورکولی شم: بشردوستانه ویزه، بورسۍ، کاري فرصتونه، سافټویر خدمات، فیسونه، اسناد او مدرکونه، د غوښتنې سبد، تعقیب او د اړیکې لارې. نورو پوښتنو لپاره د ویزا ګایډ اف ټیم په واټساپ او د اړیکې پاڼه کې ستاسو په ځواب کې چمتو دی.',
            contactUs: 'د اړیکې پاڼه'
        },
        en: {
            eyebrow: 'Smart assistant',
            pageTitle: 'Smart Assistant',
            title: 'Visa Guide AF Assistant',
            subtitle: 'Fast, clear answers based only on this website about humanitarian visas, scholarships, job opportunities and software services.',
            chatTitle: 'Visa Guide AF Assistant',
            status: 'Online — ready to help',
            resetLabel: 'New chat',
            inputPlaceholder: 'Type your question…',
            inputLabel: 'Your question',
            sendLabel: 'Send',
            topicsLabel: 'Popular topics',
            footNote: 'Answers are based only on information from this website.',
            waInline: 'Talk to a human on WhatsApp',
            typing: 'Typing a reply…',
            topics: { visa: 'Humanitarian visas', scholarship: 'Scholarships', job: 'Jobs', software: 'Software', faq: 'SIV & sponsorship', contact: 'Contact' },
            topicQueries: {
                visa: 'What humanitarian visa programs are available?',
                scholarship: 'Show me the available scholarships',
                job: 'Show me the available job opportunities',
                software: 'What software development services do you offer?',
                faq: 'Tell me about SIV, sponsorship and USRAP',
                contact: 'How can I contact Visa Guide AF?'
            },
            welcome: 'Hi! 👋 I am the Visa Guide AF assistant. Ask me about humanitarian visas, scholarships, job opportunities, software services, fees or the application process, and I will guide you using the information on this website.',
            welcomeHint: 'Try: “What are the Switzerland visa requirements?” or “Show me the available scholarships”.',
            greeting: 'Hello and welcome! How can I help you? Ask me about humanitarian visas, scholarships, job opportunities or software services.',
            thanks: 'You are welcome! I am here whenever you have another question. 🙏',
            bye: 'Goodbye and good luck! Whenever you need us, we are available on WhatsApp and on this page.',
            visaListIntro: 'These are the humanitarian visa programs currently listed on the website:',
            noVisa: 'There are no humanitarian visa programs listed on the website right now. New programs will be added soon.',
            visaDetailIntro: 'Details of this humanitarian visa program from the website:',
            allVisas: 'All programs',
            visaUnsupported: 'There is currently no humanitarian visa program for this country listed on the website. The active programs right now are:',
            matchedIntro: 'Here is what the website has:',
            feeShort: 'Fee',
            noFee: 'No registration fee is set for this item',
            scholarshipListIntro: 'Scholarships currently listed on the website:',
            noScholarship: 'There are no scholarships listed on the website right now. You can contact our team on WhatsApp.',
            scholarshipDetailIntro: 'Scholarship details from the website:',
            allScholarships: 'All scholarships',
            jobListIntro: 'Job opportunities currently listed on the website:',
            noJob: 'There are no new job opportunities listed right now. Contact us to hear about upcoming announcements.',
            jobDetailIntro: 'Job details from the website:',
            allJobs: 'All jobs',
            vacancies: 'Vacancies',
            softwareListIntro: 'Visa Guide AF software development services:',
            softwareServicesIntro: 'No specific software items are listed on the website right now, but these services are presented on the site:',
            noSoftware: 'No software service is listed on the website yet.',
            softwareDetailIntro: 'Details of this software service:',
            allSoftware: 'All software services',
            softwarePrice: 'Price',
            sivIntro: 'From the website FAQ about the SIV program:',
            sivBullets: [
                'According to the US State Department, the SIV program continues based on FY2024 allocations.',
                'The Chief of Mission (COM) approval process for SIV applicants continues.',
                'Visa issuance faces limitations or pauses for some SIV applicants.',
                'Attending interviews in third countries may not guarantee a result in current circumstances.',
                'Executive Order F-212 refers to travel and entry restrictions affecting certain countries including Afghanistan.',
                'SIV applicants may also apply for other immigration programs.'
            ],
            sponsorIntro: 'From the website FAQ about sponsorship:',
            sponsorBullets: [
                'Interviews continue in some cases, but visa issuance faces limitations.',
                'In current circumstances, attending interviews does not guarantee visa issuance.',
                'In many cases applicants can request to postpone their interviews.',
                'Some applicants may be subject to travel restrictions.',
                'Visa issuance faces delays in some cases.'
            ],
            usrapIntro: 'From the website FAQ about USRAP:',
            usrapBullets: [
                'The USRAP program for P1 and P2 applicants is currently on hold.',
                'Inclusion of applicants in 2027 is a possibility and depends on future US government decisions.',
                'Refugee admission priorities are determined by current policies.'
            ],
            faqLink: 'View FAQ',
            feesIntro: 'Visa Guide AF registration fees:',
            feeScholarship: 'Scholarship registration fee',
            feeJob: 'Job registration fee',
            feeSoftware: 'Software services: each service price is shown on its own page.',
            feesNote: 'The exact fee for each program is shown on its detail page. Online HesabPay payment is not active yet and payment coordination is handled on WhatsApp.',
            payNote: 'Online payment via HesabPay is not active yet; no amount is charged for now and the payment status stays “Pending”. After you submit an application, our team contacts you on WhatsApp to coordinate payment.',
            payNoteActive: 'Online HesabPay payment is active, and you can pay after submitting your application.',
            docsIntro: 'General guidance from the website on preparing documents:',
            docsBullets: [
                'Identity and personal documents such as Tazkira and passport (in some programs an expired passport is also accepted).',
                'Academic and work documents relevant to the program or opportunity.',
                'Preparing documents and translation if needed.',
                'The exact document list for each program is shown on that program’s detail page.'
            ],
            docsMatchedIntro: 'Required documents for this item from the website:',
            documentPage: 'Documents guide',
            stepsIntro: 'Follow these steps to submit an application on Visa Guide AF:',
            steps: [
                'Choose your program or service (visa, scholarship, job or software) from the categories.',
                'Open the detail page and read the requirements, required documents and registration fee.',
                'Tap “Add to application” to add the item to your application cart.',
                'On the cart page, enter your name, phone number and notes, then submit; keep your reference number.',
                'Track your application status from the tracking section on the cart page or via WhatsApp.'
            ],
            browseServices: 'Browse services',
            guideLink: 'Guides',
            trackIntro: 'To track your application, open “Cart & Applications” and use the tracking section with your reference number (for example VGAF-…) and registered phone number. Recent applications from this device are also shown there; keep your reference number safe.',
            openCart: 'Open cart & tracking',
            cartIntro: 'To apply, choose services from the categories and add them to your cart. On the cart page you can review the items, total amount, fees and registration details (name, phone, email and notes) and submit your application.',
            contactIntro: 'How to reach the Visa Guide AF team:',
            contactCoverage: 'We serve all provinces of Afghanistan and applicants worldwide online.',
            contactPage: 'Contact page',
            agentsPage: 'Agents',
            aboutIntro: 'About Visa Guide AF:',
            aboutBullets: [
                'Visa Guide AF has been active since 2016 with more than 10 years of experience in immigration consulting and services.',
                'License number: 555980',
                'Main services: immigration consultation, humanitarian visas, international scholarships, job opportunities, digital services and immigration news.',
                'Service coverage: Afghanistan and applicants worldwide.'
            ],
            aboutPage: 'About us',
            guideIntro: 'The website’s guides cover these paths:',
            guideBullets: [
                'Immigration consultation on WhatsApp tailored to your situation',
                'Humanitarian visas: countries, requirements, documents and registration fees',
                'Service sections: visa, scholarships, job opportunities and software development',
                'Documents, application tracking and frequently asked questions'
            ],
            categoriesIntro: 'Service categories on the website:',
            newsIntro: 'Latest news published on the website:',
            newsEmpty: 'No recent news has been published on the website yet. New articles appear on the home page.',
            newsLink: 'News on the home page',
            deadlinesIntro: 'Deadlines listed for items on the website:',
            noDeadlines: 'No deadlines are currently listed for the items on the website.',
            fallback: 'Right now I can only answer questions about topics covered on this website: humanitarian visas, scholarships, job opportunities, software services, fees, documents, the application cart, tracking and contact options. For anything else, the Visa Guide AF team is ready to help you on WhatsApp and the contact page.',
            contactUs: 'Contact page'
        }
    };

    var TOPICS = [
        { key: 'visa', icon: 'plane' },
        { key: 'scholarship', icon: 'graduation-cap' },
        { key: 'job', icon: 'briefcase' },
        { key: 'software', icon: 'code' },
        { key: 'faq', icon: 'flag' },
        { key: 'contact', icon: 'phone' }
    ];

    var LEVEL_ALIASES = {
        phd: ['phd', 'doctorate', 'doctoral', 'دوکتورا', 'دکتورا', 'دکتری', 'ډاکټری'],
        master: ['master', 'masters', 'ماستری', 'ماسټري', 'کارشناسی ارشد'],
        bachelor: ['bachelor', 'bachelors', 'لیسانس', 'بکالوریا', 'بکلوریا'],
        high_school: ['high school', 'baccalaureate', 'صنف دوازدهم', 'دوازدهم', 'څوولسم']
    };

    var DEST_GROUPS = [
        { key: 'switzerland', aliases: ['switzerland', 'swiss', 'سویس', 'سوئیس', 'سويس'] },
        { key: 'france', aliases: ['france', 'french', 'فرانسه', 'فرانسوی', 'فرانس'] },
        { key: 'australia', aliases: ['australia', 'australian', 'استرالیا', 'اسټرالیا'] },
        { key: 'uk', aliases: ['uk', 'u k', 'britain', 'british', 'england', 'london', 'بریتانیا', 'برتانیا', 'برتانیه', 'انگلستان', 'انګلستان'] },
        { key: 'newzealand', aliases: ['new zealand', 'zealand', 'nz', 'نیوزیلند', 'نیوزلند', 'نیوزیلنډ', 'زیلاند', 'زېلاند'] },
        { key: 'netherlands', aliases: ['netherlands', 'holland', 'dutch', 'هلند', 'هالند', 'هالنډ'] },
        { key: 'italy', aliases: ['italy', 'italian', 'ایتالیا', 'ایټالیا'] },
        { key: 'brazil', aliases: ['brazil', 'brazilian', 'برازیل'] },
        { key: 'ireland', aliases: ['ireland', 'irish', 'dublin', 'ایرلند', 'ایرلنډ', 'دوبلین', 'دوبلن'] },
        { key: 'herat', aliases: ['herat', 'هرات'] }
    ];

    var UNSUPPORTED = ['germany', 'german', 'canada', 'canadian', 'usa', 'america', 'american', 'united states', 'turkey', 'turkish', 'turkiye', 'uae', 'dubai', 'emirates', 'saudi', 'qatar', 'kuwait', 'oman', 'bahrain', 'japan', 'japanese', 'korea', 'korean', 'china', 'chinese', 'india', 'indian', 'pakistan', 'pakistani', 'iran', 'tajikistan', 'uzbekistan', 'russia', 'sweden', 'norway', 'denmark', 'finland', 'spain', 'portugal', 'belgium', 'austria', 'poland', 'greece', 'romania', 'hungary', 'المان', 'جرمنی', 'کانادا', 'امریکا', 'امریکه', 'ترکیه', 'ترکیه', 'امارات', 'دبی', 'عربستان', 'قطر', 'کویت', 'عمان', 'بحرین', 'جاپان', 'ژاپن', 'کوریا', 'کوریا', 'چین', 'هند', 'پاکستان', 'ایران', 'تاجیکستان', 'ازبکستان', 'روسیه', 'سویډن', 'ناروې', 'ډنمارک', 'فنلنډ', 'اسپانیا', 'پرتګال', 'بلجیم', 'اتریش', 'پولنډ', 'یونان', 'رومانیا', 'هنګریا'];

    var STOP_WORDS = ('visa visas humanitarian immigration immigrate asylum residence residency ' +
        'scholarship scholarships study studying university universities phd master masters bachelor funded tuition ' +
        'job jobs vacancy vacancies employment hiring career recruit recruitment position positions ' +
        'software website websites web android ios app apps application applications ui ux design developer development backend frontend database hosting programming ' +
        'service services category categories guide guides news contact whatsapp phone email address about company license ' +
        'apply applying register registration submit submission process procedure steps step document documents docs passport translation ' +
        'payment payments pay paid hesabpay checkout order orders total fee fees price prices cost costs charge ' +
        'track tracking reference deadline deadlines fee ' +
        'please info information hello hi hey thanks thank want need tell help the and for with from this that have does can you your what when where which there are was how much about more').split(' ');

    var OFF_TOPIC = ['طلا', 'gold', 'دلار', 'dollar', 'bitcoin', 'بیت کوین', 'crypto', 'کریپتو', 'forex', 'فورکس', 'weather', 'هوا', 'football', 'فوتبال', 'cricket', 'کرکت', 'movie', 'فلم', 'music', 'موسیقی', 'recipe', 'آشپزی', 'cooking', 'game', 'بازی', 'lottery', 'لاتاری', 'stock market', 'بورس سهام', 'بورس اوراق', 'قیمت ارز', 'exchange rate'];

    var STOP_PERSIAN = ('ویزا ویزای ویزای ویزې ویزو ویزه بشردوستانه بشری مهاجرت مهاجرتی مهاجر کډوالۍ اقامت ' +
        'بورسیه بورسیه بورسیه های بورسۍ بورسې بورس تحصیلی تحصيلي زده کړې دوکتورا دکتورا دکتری ماستری ماسټري لیسانس پوهنتون دانشگاه پوهنتون ' +
        'کار کاری کارمند شغل شغلونه کاریابی استخدام وظیفه وظایف فرصت فرصتونه بست بستونه دنده دندې ' +
        'نرم افزار سافټویر سافتویر ویبسایت وبسایت وب سایت اپلیکیشن موبایل اندروید آیفون ایفون دیتابیس ' +
        'خدمات خدمت کټګوری کټګورۍ دسته بندی بخش بخشها برخې ' +
        'تماس واتساپ واټساپ شماره ایمیل آدرس ساعت کاری نماینده نمایندگی اړیکه تلیفون پته استازی ' +
        'درباره شرکت جواز سابقه زموږ اړه ' +
        'اسناد مدارک سند ترجمه ژباړه تذکره پاسپورت ' +
        'فیس قیمت هزینه مبلغ بیه لګښت پرداخت تادیه سبد سفارش پیگیری مرجع تعقیب ' +
        'مهلت ددلاین آخرین تاریخ ' +
        'مراحل نحوه چگونه چطور ثبت نام غوښتنلیک څنګه مرحلې طرز ' +
        'SIV USRAP P1 P2 اسپانسر سپانسر اسپانسرشیپ سپانسرشیپ پناهند پناهجو ' +
        'سلام درود تشکر ممنون مرسی سپاس مننه خداحافظ بدرود ' +
        'اخبار خبرونه خبر تازه ' +
        'معلومات پوښتنه پوښتنې شرایط چې څه دي ده کې په ته زه غواړم لطفا لطفاً برنامه پروګرام پروګرامونه موجود موجوده لاسرسي زموږ ستاسو ' +
        'برای در با از به که این آن را های کنید معرفی بدهید بده بگو بگویید چیست چیه هست هستند است بود شود میشه میتوانم میتوانید دارید دارم میخواهم میخوام روی تا هم یا ولی اگر بعد قبل ' +
        'د یو یوه دا دغه هغه له سره څخه تر او خو نه موږ تاسو هغوی غواړئ راکړئ ولیکئ وګورئ معرفي کړئ کوم کومه ' +
        'about more how what when where which who why tell show give answer question questions').split(' ');

    var STOP_MAP = {};
    STOP_WORDS.concat(STOP_PERSIAN).forEach(function (w) { if (w) STOP_MAP[normalize(w)] = true; });

    function normalize(raw) {
        return String(raw == null ? '' : raw)
            .toLowerCase()
            .replace(/[\u064A\u0626\u0649]/g, 'ی')
            .replace(/\u0643/g, 'ک')
            .replace(/[\u0629\u06C0\u06C1]/g, 'ه')
            .replace(/[\u0622\u0623\u0625]/g, 'ا')
            .replace(/\u0624/g, 'و')
            .replace(/[\u064B-\u065F\u0670\u0621]/g, '')
            .replace(/[\u200B-\u200F\u202A-\u202E\u2060]/g, ' ')
            .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
            .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
            .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
            .replace(/(^| )(visa guide af|ویزا ګایډ اف|ویزا گاید اف|ویزا ګایډ|ویزا گاید)(?= |$)/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function termMatch(text, term) {
        var t = String(term || '').toLowerCase();
        if (!t) return false;
        if (/^[a-z0-9 ]+$/.test(t)) return (' ' + text + ' ').indexOf(' ' + t + ' ') !== -1;
        return text.indexOf(t) !== -1;
    }

    function matchAny(text, list) {
        for (var i = 0; i < list.length; i += 1) {
            if (termMatch(text, list[i])) return true;
        }
        return false;
    }

    function detect(text) {
        var toks = text.split(' ');
        function inTokens(list) {
            for (var i = 0; i < list.length; i += 1) {
                if (toks.indexOf(list[i]) !== -1) return true;
            }
            return false;
        }
        function stems(list) { return matchAny(text, list); }
        var f = {};

        f.siv = inTokens(['siv']) || stems(['اس آی وی', 'ویژه مهاجر', 'ویزای ویژه', 'ځانګړې کډوالۍ', 'special immigrant']);
        f.usrap = inTokens(['usrap', 'p1', 'p2', 'refugee', 'refugees', 'resettlement']) || stems(['پناهند', 'پناهجو', 'پناهنګ', 'ری اسکان', 'اسکان مجدد', 'بیا میشت', 'بیا ځای پر ځای']);
        f.sponsor = inTokens(['sponsor', 'sponsors', 'sponsorship', 'sponsored']) || stems(['اسپانسر', 'سپانسر', 'سپانسرشیپ', 'حمایت مالی', 'کفیل', 'ضامن']);

        f.scholarship = inTokens(['scholarship', 'scholarships', 'study', 'studying', 'university', 'universities', 'phd', 'funded', 'tuition', 'bachelor', 'master', 'masters', 'doctorate']) ||
            stems(['بورسیه', 'بورس', 'تحصیل', 'تحصيلي', 'زده کړ', 'دوکتورا', 'دکتورا', 'دکتری', 'ماستری', 'ماسټري', 'لیسانس', 'پوهنتون', 'دانشگاه', 'بورسیې', 'بورسۍ']);
        f.job = inTokens(['job', 'jobs', 'vacancy', 'vacancies', 'employment', 'hiring', 'career', 'recruit', 'recruitment', 'position', 'positions', 'staff']) ||
            stems(['کاریابی', 'فرصت شغلی', 'فرصت های شغلی', 'اشتغال', 'استخدام', 'وظیفه', 'وظایف', 'وظیفې', 'شغل', 'کارمند', 'دندو', 'دندې', 'کاري فرصت']) ||
            inTokens(['کار', 'کاری', 'بست', 'دنده']);
        f.software = inTokens(['software', 'website', 'websites', 'web', 'android', 'ios', 'app', 'apps', 'application', 'applications', 'ui', 'ux', 'design', 'developer', 'development', 'backend', 'frontend', 'database', 'hosting', 'programming']) ||
            stems(['نرم افزار', 'سافټویر', 'سافتویر', 'ویبسایت', 'وبسایت', 'وب سایت', 'ویب سایټ', 'اپلیکیشن', 'موبایل', 'اندروید', 'اندروېډ', 'آیفون', 'ایفون', 'طراحی سایت', 'طراحی وب', 'برنامه نویسی', 'دیتابیس', 'ډیټابیس', 'ډېټابیس', 'سرور', 'هاست', 'مشاوره تخنیکی']);
        f.visa = inTokens(['visa', 'visas', 'immigration', 'immigrate', 'humanitarian', 'asylum', 'residency', 'residence']) ||
            stems(['ویزا', 'ویزې', 'ویزو', 'ویزه', 'بشردوستانه', 'بشری', 'مهاجرت', 'مهاجرتی', 'مهاجر', 'کډوالۍ', 'اقامت']);

        f.docs = inTokens(['document', 'documents', 'docs', 'tazkira', 'translation', 'passport']) ||
            stems(['مدارک', 'اسناد', 'سند', 'ترجمه', 'ژباړه', 'تذکره', 'پاسپورت']);
        f.deadline = inTokens(['deadline', 'deadlines']) || stems(['مهلت', 'ددلاین', 'ددل', 'پای نېټه', 'واروستۍ نېټه', 'آخرین تاریخ']);
        f.process = inTokens(['apply', 'applying', 'register', 'registration', 'submit', 'submission', 'process', 'procedure', 'steps', 'step']) ||
            stems(['مراحل', 'نحوه', 'چگونه', 'چطور', 'ثبت نام', 'ثبت درخواست', 'غوښتنلیک', 'څنګه', 'مرحلې', 'طرز']);
        f.track = inTokens(['track', 'tracking', 'reference']) || stems(['پیگیری', 'شماره مرجع', 'مرجع', 'تعقیب', 'رسید', 'تراک']);
        f.cart = inTokens(['cart', 'payment', 'payments', 'pay', 'paid', 'hesabpay', 'hesab', 'checkout', 'order', 'orders', 'invoice', 'total']) ||
            stems(['سبد', 'پرداخت', 'پرداختي', 'تادیه', 'حساب پی', 'سفارش', 'فاکتور']);
        f.pay = f.cart;
        f.fees = inTokens(['fee', 'fees', 'price', 'prices', 'cost', 'costs', 'charge', 'charges']) ||
            stems(['فیس', 'قیمت', 'هزینه', 'مبلغ', 'بیه', 'لګښت', 'څومره', 'چقدر', 'پول', 'how much']);

        f.contact = inTokens(['contact', 'whatsapp', 'phone', 'email', 'address', 'hours', 'office', 'agent', 'agents', 'support', 'call', 'number']) ||
            stems(['تماس', 'واتساپ', 'واټساپ', 'شماره', 'ایمیل', 'آدرس', 'ساعت کاری', 'نماینده', 'نمایندگی', 'اړیکه', 'ټیلیفون', 'پته', 'استازی', 'استازیتوب']);
        f.about = inTokens(['about', 'company', 'license', 'licence', 'founded', 'history']) ||
            stems(['درباره', 'زموږ په اړه', 'کی هستید', 'شما کی', 'شرکت', 'جواز', 'سابقه', 'تاسیس', 'بنسټ', 'about you', 'about us', 'about visa guide', 'who are you']);
        f.guide = inTokens(['guide', 'guides', 'guidelines', 'resources']) || stems(['رهنمود', 'راهنما', 'لارښود', 'لارښوونې', 'رهنمایي']);
        f.categories = inTokens(['categories', 'category', 'services', 'service']) || stems(['دسته بندی', 'بخش ها', 'خدمات', 'کټګورۍ', 'څانګې', 'برخې']);
        f.news = inTokens(['news', 'updates', 'latest', 'headlines']) || stems(['اخبار', 'خبرونه', 'تازه ترین', 'به روزرسانی', 'خبر', 'راپور']);

        f.greeting = inTokens(['hello', 'hi', 'hey', 'salam', 'salaam', 'سلام', 'درود', 'السلام']) ||
            stems(['سلام علیکم', 'صبح بخیر', 'شب بخیر', 'ښه سهار', 'ښه ماښام', 'ښه ورځ']);
        f.thanks = inTokens(['thanks', 'thank', 'thx', 'merci', 'تشکر', 'ممنون', 'مرسی', 'سپاس', 'مننه', 'تشکری', 'ممنونم']);
        f.bye = inTokens(['bye', 'goodbye', 'farewell', 'خداحافظ', 'بدرود']) || stems(['الله حافظ', 'په مخه دې ښه', 'خدای پامان']);

        f.country = null;
        for (var g = 0; g < DEST_GROUPS.length; g += 1) {
            if (matchAny(text, DEST_GROUPS[g].aliases)) { f.country = DEST_GROUPS[g].key; break; }
        }
        f.unsupported = matchAny(text, UNSUPPORTED);
        return f;
    }

    function itemData(item) { return item && item.data ? item.data : (item || {}); }

    function hayValues(item, lang) {
        var d = itemData(item);
        var fields = ['title', 'country_name', 'country', 'city', 'location', 'institution', 'organization', 'category', 'level', 'funding_type', 'employment_type', 'department', 'reference_number', 'reference_id'];
        var parts = [];
        fields.forEach(function (key) {
            var v = d[key];
            if (v == null) return;
            if (typeof v === 'object') {
                Object.keys(v).forEach(function (k) {
                    if (v[k] != null && typeof v[k] === 'string') parts.push(v[k]);
                });
            } else {
                parts.push(String(v));
            }
        });
        return normalize(parts.join(' '));
    }

    function findItems(text, items) {
        if (!items || !items.length) return [];
        var toks = text.split(' ');
        var grouped = [];
        items.forEach(function (item) {
            var hay = hayValues(item);
            var hit = false;
            for (var g = 0; g < DEST_GROUPS.length; g += 1) {
                if (matchAny(text, DEST_GROUPS[g].aliases) && matchAny(hay, DEST_GROUPS[g].aliases)) { hit = true; break; }
            }
            if (!hit) {
                var d = itemData(item);
                var lvl = String(d.level || '').toLowerCase();
                if (lvl && LEVEL_ALIASES[lvl] && matchAny(text, LEVEL_ALIASES[lvl])) hit = true;
            }
            if (hit) grouped.push(item);
        });
        if (grouped.length) {
            return grouped.filter(function (x, i) { return grouped.indexOf(x) === i; });
        }
        var byToken = [];
        items.forEach(function (item) {
            var hay = hayValues(item);
            for (var i = 0; i < toks.length; i += 1) {
                var w = toks[i];
                if (!w || STOP_MAP[w]) continue;
                var latin = /^[a-z0-9]+$/.test(w);
                if (latin && w.length < 3) continue;
                if (!latin && w.length < 4) continue;
                if (termMatch(hay, w)) { byToken.push(item); break; }
            }
        });
        return byToken.filter(function (x, i) { return byToken.indexOf(x) === i; });
    }

    function clip(value, max) {
        var s = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
        if (s.length <= max) return s;
        s = s.slice(0, max);
        return s.replace(/\s+\S*$/, '') + '…';
    }

    function oneLine(value, lang, max) {
        var V = window.VGAF;
        var s = V && V.pickLang ? V.pickLang(value, lang) : (typeof value === 'string' ? value : '');
        s = String(s || '').replace(/\r/g, '').replace(/^[\s•\-*]+/gm, '').replace(/\n+/g, ' • ').replace(/\s+/g, ' ').trim();
        return max ? clip(s, max) : s;
    }

    function itemTitle(item, lang) {
        var V = window.VGAF;
        var d = itemData(item);
        var t = V && V.pickLang ? (V.pickLang(d.title, lang) || V.pickLang(d.country_name, lang)) : '';
        return t || (d.title && typeof d.title === 'string' ? d.title : '');
    }

    function itemCountryName(item, lang) {
        var V = window.VGAF;
        var d = itemData(item);
        var v = V && V.pickLang ? (V.pickLang(d.country_name, lang) || V.pickLang(d.country, lang)) : '';
        if (!v) v = d.location || d.city || d.country || '';
        if (d.city && v && String(v).toLowerCase().indexOf(String(d.city).toLowerCase()) === -1) v = String(v) + ' — ' + d.city;
        return String(v || '');
    }

    function feeRowsText(d) {
        var V = window.VGAF;
        var rows = V && V.visaFees ? V.visaFees(d) : [];
        var cur = d.currency || 'AFN';
        if (!rows.length) return '';
        return rows.map(function (r) {
            var shortLabel = V && V.t ? V.t(r.shortKey) : r.type;
            return V.formatMoney(r.amount, cur) + ' (' + shortLabel + ')';
        }).join(' / ');
    }

    function genericFeeText(d, tr) {
        var V = window.VGAF;
        var cur = d.currency || 'AFN';
        var raw = d.fee != null && d.fee !== '' ? d.fee : (d.price != null && d.price !== '' ? d.price : '');
        if (raw === '' || !Number.isFinite(Number(raw)) || Number(raw) <= 0) return '';
        return V.formatMoney(Number(raw), cur);
    }

    function deadlineInfo(d) {
        var V = window.VGAF;
        var raw = d.deadline || d.application_deadline || d.last_date || '';
        if (!raw) return null;
        var expired = V && V.isExpired ? V.isExpired(raw) : false;
        return { text: V.formatDate(raw), expired: expired };
    }

    function deadlineLine(d, lang, tr) {
        var V = window.VGAF;
        var info = deadlineInfo(d);
        if (!info) return '';
        return V.t('deadline') + ': ' + info.text + (info.expired ? ' (' + V.t('expired') + ')' : '');
    }

    function link(label, href, icon, variant, external) {
        return { label: label, href: href, icon: icon || 'arrow-up-right', variant: variant || '', external: !!external };
    }

    function waButton(prefill) {
        var V = window.VGAF;
        var label = V.t('agentWhatsApp') || 'WhatsApp';
        return link(label, V.waLink(prefill || 'AI assistant'), 'wa', 'wa', true);
    }

    function answerOnly(text, bullets, links) {
        return { text: text, bullets: bullets || [], links: links || [] };
    }

    function fallbackAnswer(tr) {
        return answerOnly([tr.fallback], [], [
            link(tr.browseServices, '/categories', 'layers', 'primary'),
            link(tr.contactUs, '/contact', 'mail'),
            waButton()
        ]);
    }

    function answerFaq(intro, bullets, lang, tr) {
        return answerOnly([intro], bullets, [
            link(tr.faqLink, '/faq', 'info', 'primary'),
            waButton()
        ]);
    }

    function visaSummary(item, lang, tr) {
        var V = window.VGAF;
        var d = itemData(item);
        var fees = feeRowsText(d);
        var parts = [itemTitle(item, lang)];
        if (fees) parts.push(tr.feeShort + ': ' + fees);
        var line = parts.join(' — ');
        return clip(line, 190);
    }

    function visaDetail(item, lang, tr) {
        var V = window.VGAF;
        var d = itemData(item);
        var title = itemTitle(item, lang);
        var desc = oneLine(d.short_description, lang) || oneLine(d.description, lang);
        var bullets = [];
        var country = itemCountryName(item, lang);
        if (country) bullets.push(V.t('country') + ': ' + country);
        var fees = feeRowsText(d);
        bullets.push(V.t('registrationFee') + ': ' + (fees || V.t('noFeeConfigured') || tr.noFee));
        var dl = deadlineLine(d, lang, tr);
        if (dl) bullets.push(dl);
        var docs = oneLine(d.documents, lang, 170);
        if (docs) bullets.push(V.t('documents') + ': ' + docs);
        var elig = oneLine(d.eligibility, lang, 160);
        if (elig) bullets.push(V.t('eligibility') + ': ' + elig);
        var links = [
            link(V.t('viewDetails') || tr.allVisas, V.permanentUrl('visa', item.id), 'plane', 'primary'),
            link(V.t('visaTitle') || tr.allVisas, '/humanitarian-visa', 'plane'),
            waButton(title)
        ];
        return answerOnly([tr.visaDetailIntro, desc ? clip(desc, 240) : title], bullets, links);
    }

    function answerVisa(text, lang, tr, ctx, f) {
        var V = window.VGAF;
        var items = (ctx.data && ctx.data.visa) || [];
        if (!items.length) {
            return answerOnly([tr.noVisa], [], [
                link(V.t('visaTitle') || tr.allVisas, '/humanitarian-visa', 'plane', 'primary'),
                waButton()
            ]);
        }
        var matched = findItems(text, items);
        if (matched.length === 1) return visaDetail(matched[0], lang, tr);
        var bullets = items.map(function (it) { return visaSummary(it, lang, tr); });
        var intro = tr.visaListIntro;
        if (f && ((f.country && !matched.length) || (f.unsupported && !matched.length))) intro = tr.visaUnsupported;
        return answerOnly([intro], bullets, [
            link(V.t('visaTitle') || tr.allVisas, '/humanitarian-visa', 'plane', 'primary'),
            waButton()
        ]);
    }

    function scholarshipSummary(item, lang, tr) {
        var V = window.VGAF;
        var d = itemData(item);
        var parts = [itemTitle(item, lang)];
        var org = d.institution || d.organization || '';
        var loc = itemCountryName(item, lang);
        var meta = [org, loc].filter(Boolean).join(', ');
        if (meta) parts.push(meta);
        if (d.funding_type) parts.push(String(d.funding_type));
        var fee = genericFeeText(d, tr);
        if (fee) parts.push(tr.feeShort + ': ' + fee);
        var info = deadlineInfo(d);
        if (info) parts.push(V.t('deadline') + ': ' + info.text + (info.expired ? ' (' + V.t('expired') + ')' : ''));
        return clip(parts.join(' — '), 210);
    }

    function scholarshipDetail(item, lang, tr) {
        var V = window.VGAF;
        var d = itemData(item);
        var title = itemTitle(item, lang);
        var bullets = [];
        var org = [d.institution || d.organization, d.department, itemCountryName(item, lang)].filter(Boolean).join(', ');
        if (org) bullets.push(V.t('organization') + ': ' + clip(org, 140));
        var funding = [d.funding_type, d.annual_funding, d.tuition_coverage].filter(Boolean).map(function (x) { return String(x); }).join(' — ');
        if (funding) bullets.push(V.t('funding') + ': ' + clip(funding, 180));
        if (d.level) bullets.push(V.t('educationLevel') + ': ' + String(V.levelLabel ? V.levelLabel(d.level) : d.level));
        var fee = genericFeeText(d, tr);
        if (fee) bullets.push(V.t('registrationFee') + ': ' + fee);
        var dl = deadlineLine(d, lang, tr);
        if (dl) bullets.push(dl);
        var req = oneLine(d.eligibility, lang) || oneLine(d.degree_requirements, lang) || oneLine(d.academic_qualifications, lang);
        if (req) bullets.push(V.t('requirements') + ': ' + clip(req, 170));
        var desc = oneLine(d.short_description, lang) || oneLine(d.description, lang);
        return answerOnly([tr.scholarshipDetailIntro, desc ? clip(desc, 240) : title], bullets, [
            link(V.t('viewDetails') || tr.allScholarships, V.permanentUrl('scholarship', item.id), 'graduation-cap', 'primary'),
            link(tr.allScholarships, '/scholarships', 'graduation-cap'),
            waButton(title)
        ]);
    }

    function answerScholarship(text, lang, tr, ctx) {
        var V = window.VGAF;
        var items = (ctx.data && ctx.data.scholarship) || [];
        if (!items.length) {
            return answerOnly([tr.noScholarship], [], [
                link(V.t('scholarshipsTitle') || tr.allScholarships, '/scholarships', 'graduation-cap', 'primary'),
                waButton()
            ]);
        }
        var matched = findItems(text, items);
        if (matched.length === 1) return scholarshipDetail(matched[0], lang, tr);
        return answerOnly([tr.scholarshipListIntro], items.map(function (it) { return scholarshipSummary(it, lang, tr); }), [
            link(tr.allScholarships, '/scholarships', 'graduation-cap', 'primary'),
            waButton()
        ]);
    }

    function jobSummary(item, lang, tr) {
        var V = window.VGAF;
        var d = itemData(item);
        var parts = [itemTitle(item, lang)];
        if (d.organization) parts.push(String(d.organization));
        var loc = d.location || itemCountryName(item, lang);
        if (loc) parts.push(String(loc));
        if (d.vacancies) parts.push(tr.vacancies + ': ' + d.vacancies);
        if (d.salary) parts.push(V.t('salary') + ': ' + d.salary);
        var fee = genericFeeText(d, tr);
        if (fee) parts.push(tr.feeShort + ': ' + fee);
        var info = deadlineInfo(d);
        if (info) parts.push(V.t('deadline') + ': ' + info.text + (info.expired ? ' (' + V.t('expired') + ')' : ''));
        return clip(parts.join(' — '), 210);
    }

    function jobDetail(item, lang, tr) {
        var V = window.VGAF;
        var d = itemData(item);
        var title = itemTitle(item, lang);
        var bullets = [];
        if (d.organization) bullets.push(V.t('organization') + ': ' + d.organization);
        var loc = d.location || itemCountryName(item, lang);
        if (loc) bullets.push(V.t('location') + ': ' + loc);
        if (d.vacancies) bullets.push(tr.vacancies + ': ' + d.vacancies);
        if (d.employment_type) bullets.push(V.t('employmentType') + ': ' + d.employment_type);
        if (d.salary) bullets.push(V.t('salary') + ': ' + d.salary);
        var fee = genericFeeText(d, tr);
        if (fee) bullets.push(V.t('registrationFee') + ': ' + fee);
        var dl = deadlineLine(d, lang, tr);
        if (dl) bullets.push(dl);
        var qual = oneLine(d.qualifications, lang) || oneLine(d.education_required, lang);
        if (qual) bullets.push(V.t('qualifications') + ': ' + clip(qual, 170));
        var desc = oneLine(d.short_description, lang) || oneLine(d.description, lang) || oneLine(d.job_summary, lang);
        return answerOnly([tr.jobDetailIntro, desc ? clip(desc, 240) : title], bullets, [
            link(V.t('viewDetails') || tr.allJobs, V.permanentUrl('job', item.id), 'briefcase', 'primary'),
            link(tr.allJobs, '/jobs', 'briefcase'),
            waButton(title)
        ]);
    }

    function answerJob(text, lang, tr, ctx) {
        var V = window.VGAF;
        var items = (ctx.data && ctx.data.job) || [];
        if (!items.length) {
            return answerOnly([tr.noJob], [], [
                link(V.t('jobsTitle') || tr.allJobs, '/jobs', 'briefcase', 'primary'),
                waButton()
            ]);
        }
        var matched = findItems(text, items);
        if (matched.length === 1) return jobDetail(matched[0], lang, tr);
        return answerOnly([tr.jobListIntro], items.map(function (it) { return jobSummary(it, lang, tr); }), [
            link(tr.allJobs, '/jobs', 'briefcase', 'primary'),
            waButton()
        ]);
    }

    function softwareServiceBullets() {
        var V = window.VGAF;
        var keys = ['swWebsite', 'swAndroid', 'swIos', 'swWebApp', 'swUiUx', 'swCustom', 'swBackend', 'swConsulting'];
        return keys.map(function (k) { return V.t(k); });
    }

    function softwareDetail(item, lang, tr) {
        var V = window.VGAF;
        var d = itemData(item);
        var title = itemTitle(item, lang);
        var bullets = [];
        if (d.category) bullets.push(V.softwareCategoryLabel ? V.softwareCategoryLabel(d.category) : String(d.category));
        var fee = genericFeeText(d, tr);
        if (fee) bullets.push(tr.softwarePrice + ': ' + fee);
        var desc = oneLine(d.short_description, lang) || oneLine(d.description, lang);
        return answerOnly([tr.softwareDetailIntro, desc ? clip(desc, 240) : title], bullets, [
            link(V.t('viewDetails') || tr.allSoftware, V.permanentUrl('software', item.id), 'code', 'primary'),
            link(tr.allSoftware, '/software-development', 'code'),
            waButton(title)
        ]);
    }

    function answerSoftware(text, lang, tr, ctx) {
        var V = window.VGAF;
        var items = (ctx.data && ctx.data.software) || [];
        var matched = findItems(text, items);
        if (matched.length === 1) return softwareDetail(matched[0], lang, tr);
        var linkList = [
            link(tr.allSoftware, '/software-development', 'code', 'primary'),
            waButton()
        ];
        if (!items.length) {
            return answerOnly([tr.softwareServicesIntro], softwareServiceBullets(), linkList);
        }
        return answerOnly([tr.softwareListIntro], items.map(function (it) {
            var d = itemData(it);
            var parts = [itemTitle(it, lang)];
            if (d.category) parts.push(V.softwareCategoryLabel ? V.softwareCategoryLabel(d.category) : d.category);
            var fee = genericFeeText(d, tr);
            if (fee) parts.push(tr.softwarePrice + ': ' + fee);
            return clip(parts.join(' — '), 200);
        }), linkList);
    }

    function findFirstAny(text, ctx) {
        var kinds = ['visa', 'scholarship', 'job'];
        for (var i = 0; i < kinds.length; i += 1) {
            var arr = (ctx.data && ctx.data[kinds[i]]) || [];
            var m = findItems(text, arr);
            if (m.length) return { kind: kinds[i], item: m[0] };
        }
        return null;
    }

    function answerDocs(text, lang, tr, ctx) {
        var V = window.VGAF;
        var matched = findFirstAny(text, ctx);
        if (matched) {
            var d = itemData(matched.item);
            var docs = oneLine(d.documents, lang, 280);
            var title = itemTitle(matched.item, lang);
            var bullets = docs ? [V.t('documents') + ': ' + docs] : [];
            bullets.push(V.t('documents') + ': ' + oneLine(tr.docsBullets[3], lang));
            return answerOnly([tr.docsMatchedIntro, title], bullets, [
                link(V.t('viewDetails') || tr.documentPage, V.permanentUrl(matched.kind, matched.item.id), 'file-check', 'primary'),
                link(tr.documentPage, '/document', 'file-text'),
                waButton(title)
            ]);
        }
        return answerOnly([tr.docsIntro], tr.docsBullets, [
            link(tr.documentPage, '/document', 'file-text', 'primary'),
            link(tr.browseServices, '/categories', 'layers'),
            waButton()
        ]);
    }

    function answerDeadlines(lang, tr, ctx) {
        var V = window.VGAF;
        var bullets = [];
        ['visa', 'scholarship', 'job'].forEach(function (kind) {
            var arr = (ctx.data && ctx.data[kind]) || [];
            arr.forEach(function (it) {
                var d = itemData(it);
                var info = deadlineInfo(d);
                if (!info) return;
                bullets.push(clip(itemTitle(it, lang) + ' — ' + V.t('deadline') + ': ' + info.text + (info.expired ? ' (' + V.t('expired') + ')' : ''), 200));
            });
        });
        if (!bullets.length) return answerOnly([tr.noDeadlines], [], [link(tr.browseServices, '/categories', 'layers', 'primary'), waButton()]);
        return answerOnly([tr.deadlinesIntro], bullets, [link(tr.browseServices, '/categories', 'layers', 'primary'), waButton()]);
    }

    function answerProcess(text, lang, tr, ctx) {
        var V = window.VGAF;
        var links = [];
        var matched = findFirstAny(text, ctx);
        if (matched) {
            links.push(link(V.t('viewDetails') || tr.browseServices, V.permanentUrl(matched.kind, matched.item.id), 'arrow-right', 'primary'));
            links.push(link(tr.guideLink, '/guide', 'book-open'));
        } else {
            links.push(link(tr.browseServices, '/categories', 'layers', 'primary'));
            links.push(link(tr.guideLink, '/guide', 'book-open'));
        }
        links.push(waButton());
        return answerOnly([tr.stepsIntro], tr.steps, links);
    }

    function feeSettings(ctx) {
        var s = (ctx.settings && ctx.settings.website) || {};
        var fees = (s.fees && typeof s.fees === 'object') ? s.fees : {};
        function num(v, fallback) {
            var n = Number(v);
            return v != null && v !== '' && Number.isFinite(n) ? n : fallback;
        }
        return {
            currency: s.default_currency || 'AFN',
            visa_individual: num(fees.visa_individual, 2000),
            visa_family: num(fees.visa_family, 2500),
            scholarship: num(fees.scholarship, 3000),
            job: num(fees.job, 1500)
        };
    }

    function answerFees(lang, tr, ctx) {
        var V = window.VGAF;
        var fs = feeSettings(ctx);
        var bullets = [
            V.t('visaFeeIndividual') + ': ' + V.formatMoney(fs.visa_individual, fs.currency),
            V.t('visaFeeFamily') + ': ' + V.formatMoney(fs.visa_family, fs.currency),
            tr.feeScholarship + ': ' + V.formatMoney(fs.scholarship, fs.currency),
            tr.feeJob + ': ' + V.formatMoney(fs.job, fs.currency),
            tr.feeSoftware
        ];
        return answerOnly([tr.feesIntro, tr.feesNote], bullets, [
            link(tr.browseServices, '/categories', 'layers', 'primary'),
            waButton()
        ]);
    }

    function answerCart(lang, tr, ctx) {
        var hp = (ctx.settings && ctx.settings.hesabpay) || {};
        var payText = hp.enabled ? tr.payNoteActive : tr.payNote;
        return answerOnly([tr.cartIntro, payText], [], [
            link(tr.openCart, '/cart', 'wallet', 'primary'),
            waButton()
        ]);
    }

    function answerTrack(lang, tr, ctx) {
        return answerOnly([tr.trackIntro], [], [
            link(tr.openCart, '/cart', 'wallet', 'primary'),
            waButton()
        ]);
    }

    function answerContact(lang, tr, ctx) {
        var V = window.VGAF;
        var s = (ctx.settings && ctx.settings.website) || {};
        var bullets = [
            V.t('agentPhoneLabel') + ': ' + (s.whatsapp_number || '0792665622'),
            V.t('agentEmailLabel') + ': ' + (s.contact_email || 'visa.guide.af.123@gmail.com'),
            V.t('agentAddressLabel') + ': ' + V.t('agentAddressValue'),
            V.t('agentHoursLabel') + ': ' + V.t('agentHoursValue')
        ];
        return answerOnly([tr.contactIntro, tr.contactCoverage], bullets, [
            waButton(),
            link(tr.contactPage, '/contact', 'mail'),
            link(tr.agentsPage, '/agents', 'users')
        ]);
    }

    function answerAbout(lang, tr, ctx) {
        return answerOnly([tr.aboutIntro], tr.aboutBullets, [
            link(tr.aboutPage, '/about', 'shield', 'primary'),
            waButton()
        ]);
    }

    function answerGuide(lang, tr, ctx) {
        return answerOnly([tr.guideIntro], tr.guideBullets, [
            link(tr.guideLink, '/guide', 'book-open', 'primary'),
            link(tr.browseServices, '/categories', 'layers'),
            waButton()
        ]);
    }

    function answerCategories(lang, tr, ctx) {
        var V = window.VGAF;
        var bullets = [
            V.t('catVisa') + ': ' + V.t('catVisaDesc'),
            V.t('catScholarships') + ': ' + V.t('catScholarshipsDesc'),
            V.t('catJobs') + ': ' + V.t('catJobsDesc'),
            V.t('catSoftware') + ': ' + V.t('catSoftwareDesc')
        ];
        return answerOnly([tr.categoriesIntro], bullets, [
            link(tr.browseServices, '/categories', 'layers', 'primary'),
            waButton()
        ]);
    }

    function answerNews(lang, tr, ctx) {
        var V = window.VGAF;
        var news = (ctx.news && ctx.news.length) ? ctx.news : [];
        if (!news.length) {
            return answerOnly([tr.newsEmpty], [], [link(tr.newsLink, '/', 'book-open', 'primary'), waButton()]);
        }
        var bullets = news.slice(0, 4).map(function (n) {
            var title = n && (n.title || (Array.isArray(n.content) ? n.content[0] : n.content)) || '';
            var date = n && (n.published_at || n.created_at || n.published_on) ? V.formatDate(n.published_at || n.created_at || n.published_on) : '';
            return clip(String(title) + (date ? ' — ' + date : ''), 180);
        });
        return answerOnly([tr.newsIntro], bullets, [
            link(tr.newsLink, '/', 'book-open', 'primary'),
            waButton()
        ]);
    }

    function buildAnswer(raw, lang, ctx) {
        var tr = T[lang] || T.fa;
        ctx = ctx || { data: {}, settings: null, news: [] };
        var text = normalize(raw);
        if (!text) {
            return answerOnly([tr.welcome, tr.welcomeHint], [], [
                link(tr.browseServices, '/categories', 'layers', 'primary'),
                waButton()
            ]);
        }
        if (matchAny(text, OFF_TOPIC)) return fallbackAnswer(tr);
        var f = detect(text);

        var faqCount = (f.siv ? 1 : 0) + (f.usrap ? 1 : 0) + (f.sponsor ? 1 : 0);
        if (faqCount > 1) {
            var faqIntro = lang === 'en'
                ? 'From the website FAQ about SIV, sponsorship and USRAP:'
                : (lang === 'ps'
                    ? 'د وېبسایټ د ډېرو پوښتل شویو پوښتنو له مخې د SIV، سپانسرشيپ او USRAP په اړه:'
                    : 'بر اساس بخش سوالات متداول وب‌سایت درباره SIV، اسپانسرشیپ و USRAP:');
            var faqBullets = [];
            if (f.siv) tr.sivBullets.slice(0, 4).forEach(function (b) { faqBullets.push('SIV: ' + b); });
            if (f.sponsor) tr.sponsorBullets.slice(0, 4).forEach(function (b) { faqBullets.push('Sponsorship: ' + b); });
            if (f.usrap) tr.usrapBullets.slice(0, 3).forEach(function (b) { faqBullets.push('USRAP: ' + b); });
            return answerFaq(faqIntro, faqBullets, lang, tr);
        }
        if (f.siv) return answerFaq(tr.sivIntro, tr.sivBullets, lang, tr);
        if (f.usrap) return answerFaq(tr.usrapIntro, tr.usrapBullets, lang, tr);
        if (f.sponsor) return answerFaq(tr.sponsorIntro, tr.sponsorBullets, lang, tr);
        if (f.docs) return answerDocs(text, lang, tr, ctx);
        if (f.deadline) return answerDeadlines(lang, tr, ctx);
        if (f.process && !f.fees && !f.pay && !f.cart && !f.track) return answerProcess(text, lang, tr, ctx);
        if (f.scholarship) return answerScholarship(text, lang, tr, ctx);
        if (f.job) return answerJob(text, lang, tr, ctx);
        if (f.software) return answerSoftware(text, lang, tr, ctx);
        if (f.visa || f.country || f.unsupported) return answerVisa(text, lang, tr, ctx, f);
        if (f.track) return answerTrack(lang, tr, ctx);
        if (f.cart || f.pay) return answerCart(lang, tr, ctx);
        if (f.fees) return answerFees(lang, tr, ctx);
        if (f.contact) return answerContact(lang, tr, ctx);
        if (f.guide) return answerGuide(lang, tr, ctx);
        if (f.categories) return answerCategories(lang, tr, ctx);
        if (f.about) return answerAbout(lang, tr, ctx);
        if (f.news) return answerNews(lang, tr, ctx);
        if (f.greeting) return answerOnly([tr.greeting], [], []);
        if (f.thanks) return answerOnly([tr.thanks], [], []);
        if (f.bye) return answerOnly([tr.bye], [], []);
        return fallbackAnswer(tr);
    }

    /* ----------------------------- Data cache ---------------------------- */
    var DATA_KINDS = ['visa', 'scholarship', 'job', 'software'];
    var state = {
        inited: false,
        lang: 'fa',
        data: { visa: [], scholarship: [], job: [], software: [] },
        newsByLang: {},
        newsPending: {},
        loading: null,
        busy: false,
        session: 0
    };

    function currentT(lang) { return T[lang || state.lang] || T.fa; }

    function ensureItems() {
        if (state.loading) return state.loading;
        var V = window.VGAF;
        if (!V || !V.rpc) return Promise.resolve();
        state.loading = Promise.all(DATA_KINDS.map(function (kind) {
            return V.rpc('public_items', { p_kind: kind }).then(function (res) {
                if (res && Array.isArray(res.items)) state.data[kind] = res.items;
                else if (Array.isArray(res)) state.data[kind] = res;
            }).catch(function () { /* keep empty list; answers still point to site pages */ });
        }));
        return state.loading;
    }

    function ensureNews(lang) {
        var V = window.VGAF;
        if (!V || !V.rpc) return Promise.resolve([]);
        if (state.newsByLang[lang]) return Promise.resolve(state.newsByLang[lang]);
        if (state.newsPending[lang]) return state.newsPending[lang];
        state.newsPending[lang] = V.rpc('public_news', { p_lang: lang, p_category: null, p_page: 1, p_limit: 4 }).then(function (res) {
            var items = res && Array.isArray(res.items) ? res.items : (Array.isArray(res) ? res : []);
            state.newsByLang[lang] = items;
            return items;
        }).catch(function () {
            state.newsByLang[lang] = [];
            return [];
        });
        return state.newsPending[lang];
    }

    function ensureData(lang) {
        return Promise.all([ensureItems(), ensureNews(lang)]);
    }

    function getCtx(lang) {
        var V = window.VGAF;
        var useLang = lang || state.lang;
        return {
            data: state.data,
            settings: V && V.settings ? V.settings : null,
            news: state.newsByLang[useLang] || []
        };
    }

    /* ------------------------------- DOM UI ------------------------------ */
    function byId(id) { return document.getElementById(id); }
    function setText(id, value) { var el = byId(id); if (el) el.textContent = value || ''; }
    function setHtml(id, value) { var el = byId(id); if (el) el.innerHTML = value || ''; }
    function delay(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

    function linkHtml(l) {
        var V = window.VGAF;
        var cls = 'ai-link' + (l.variant ? ' ai-link--' + l.variant : '');
        var ico = l.icon === 'wa' ? V.waIcon() : V.icon(l.icon || 'arrow-up-right', 14);
        var external = l.external || /^https?:\/\//i.test(l.href);
        return '<a class="' + cls + '" href="' + V.esc(l.href) + '"' + (external ? ' target="_blank" rel="noopener"' : '') + '>' + ico + '<span>' + V.esc(l.label) + '</span></a>';
    }

    function agentBubbleHtml(ans) {
        var V = window.VGAF;
        var html = '';
        (ans.text || []).forEach(function (p) { if (p) html += '<p>' + V.esc(p) + '</p>'; });
        if (ans.bullets && ans.bullets.length) {
            html += '<ul class="ai-list">' + ans.bullets.map(function (b) { return '<li>' + V.esc(b) + '</li>'; }).join('') + '</ul>';
        }
        if (ans.links && ans.links.length) {
            html += '<div class="ai-links">' + ans.links.map(linkHtml).join('') + '</div>';
        }
        return html;
    }

    function scrollEnd() {
        var log = byId('aiLog');
        if (log) log.scrollTop = log.scrollHeight;
    }

    function appendAgent(ans) {
        var V = window.VGAF;
        var log = byId('aiLog');
        if (!log) return null;
        var row = document.createElement('div');
        row.className = 'ai-msg ai-msg--agent';
        row.innerHTML = '<span class="ai-msg-av" aria-hidden="true">' + V.icon('sparkles', 14) + '</span>' +
            '<div class="ai-bubble">' + agentBubbleHtml(ans) + '</div>';
        log.appendChild(row);
        scrollEnd();
        return row;
    }

    function appendUser(text) {
        var V = window.VGAF;
        var log = byId('aiLog');
        if (!log) return null;
        var row = document.createElement('div');
        row.className = 'ai-msg ai-msg--user';
        row.innerHTML = '<div class="ai-bubble"><p>' + V.esc(text) + '</p></div>';
        log.appendChild(row);
        scrollEnd();
        return row;
    }

    function appendTyping() {
        var V = window.VGAF;
        var log = byId('aiLog');
        if (!log) return null;
        var tr = currentT();
        var row = document.createElement('div');
        row.className = 'ai-msg ai-msg--agent ai-msg--typing';
        row.innerHTML = '<span class="ai-msg-av" aria-hidden="true">' + V.icon('sparkles', 14) + '</span>' +
            '<div class="ai-bubble"><span class="ai-typing" aria-hidden="true"><span></span><span></span><span></span></span><span class="ai-sr">' + V.esc(tr.typing) + '</span></div>';
        log.appendChild(row);
        scrollEnd();
        return row;
    }

    function removeTyping(row) {
        if (row && row.parentNode) row.parentNode.removeChild(row);
    }

    function paintFooterWa() {
        var V = window.VGAF;
        var tr = currentT();
        var wa = byId('aiWaInline');
        if (wa) {
            wa.href = V.waLink('AI assistant');
            wa.innerHTML = V.waIcon() + '<span>' + V.esc(tr.waInline) + '</span>';
        }
    }

    function paintChrome() {
        var V = window.VGAF;
        state.lang = V.getLang();
        var tr = currentT();
        var lang = state.lang;
        document.documentElement.setAttribute('lang', lang);
        document.documentElement.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
        setText('aiEyebrow', tr.eyebrow);
        setText('aiTitle', tr.title);
        setText('aiSubtitle', tr.subtitle);
        setText('aiChatTitle', tr.chatTitle);
        setText('aiAgentStatus', tr.status);
        setText('aiResetLabel', tr.resetLabel);
        setText('aiInputLabel', tr.inputLabel);
        setText('aiSendLabel', tr.sendLabel);
        setText('aiFootNote', tr.footNote);
        var input = byId('aiInput');
        if (input) {
            input.setAttribute('placeholder', tr.inputPlaceholder);
            input.setAttribute('aria-label', tr.inputLabel);
        }
        var reset = byId('aiReset');
        if (reset) reset.setAttribute('aria-label', tr.resetLabel);
        var send = byId('aiSend');
        if (send) send.setAttribute('aria-label', tr.sendLabel);
        var back = byId('aiBackIcon');
        if (back) back.innerHTML = V.icon('arrow-left', 15);
        setHtml('aiAvatar', V.icon('sparkles', 22));
        setHtml('aiResetIcon', V.icon('refresh', 14));
        setHtml('aiSendIcon', V.icon('send', 16));
        var topics = byId('aiTopics');
        if (topics) {
            topics.setAttribute('aria-label', tr.topicsLabel);
            topics.innerHTML = TOPICS.map(function (tp) {
                return '<button type="button" class="ai-topic" data-topic="' + tp.key + '">' + V.icon(tp.icon, 14) + '<span>' + V.esc(tr.topics[tp.key]) + '</span></button>';
            }).join('');
        }
        paintFooterWa();
        document.title = 'VISA GUIDE AF — ' + tr.pageTitle;
    }

    function setBusy(busy) {
        var send = byId('aiSend');
        if (send) send.disabled = !!busy;
        var log = byId('aiLog');
        if (log) log.setAttribute('aria-busy', busy ? 'true' : 'false');
        var topics = document.querySelectorAll('#aiTopics .ai-topic');
        for (var i = 0; i < topics.length; i += 1) topics[i].disabled = !!busy;
    }

    function resetChat() {
        state.session += 1;
        state.busy = false;
        setBusy(false);
        var log = byId('aiLog');
        if (!log) return;
        log.innerHTML = '';
        var tr = currentT();
        appendAgent(answerOnly([tr.welcome, tr.welcomeHint], [], [
            link(tr.browseServices, '/categories', 'layers', 'primary'),
            waButton()
        ]));
    }

    function respond(query, lang) {
        state.busy = true;
        setBusy(true);
        var token = state.session;
        var typing = appendTyping();
        Promise.all([ensureData(lang), delay(380)]).then(function () {
            if (token !== state.session) return;
            var answer = buildAnswer(query, lang, getCtx(lang));
            removeTyping(typing);
            appendAgent(answer);
            state.busy = false;
            setBusy(false);
        }).catch(function () {
            if (token !== state.session) return;
            removeTyping(typing);
            appendAgent(fallbackAnswer(currentT(lang)));
            state.busy = false;
            setBusy(false);
        });
    }

    function sendMessage(displayText, queryText) {
        if (state.busy) return;
        var display = String(displayText == null ? '' : displayText).trim();
        var query = String(queryText == null ? display : queryText).trim();
        if (!query) return;
        appendUser(display || query);
        respond(query, state.lang);
    }

    function bindUi() {
        var form = byId('aiForm');
        var input = byId('aiInput');
        var topics = byId('aiTopics');
        var reset = byId('aiReset');
        if (form) {
            form.addEventListener('submit', function (event) {
                event.preventDefault();
                if (state.busy) return;
                var raw = input ? input.value.trim() : '';
                if (!raw) { if (input) input.focus(); return; }
                if (input) input.value = '';
                sendMessage(raw, raw);
            });
        }
        if (topics) {
            topics.addEventListener('click', function (event) {
                var btn = event.target.closest ? event.target.closest('[data-topic]') : null;
                if (!btn || state.busy) return;
                var tr = currentT();
                var key = btn.getAttribute('data-topic');
                if (!tr.topics[key]) return;
                sendMessage(tr.topics[key], (tr.topicQueries && tr.topicQueries[key]) || tr.topics[key]);
            });
        }
        if (reset) {
            reset.addEventListener('click', function () {
                resetChat();
                var log = byId('aiLog');
                if (log) log.scrollTop = 0;
            });
        }
    }

    function init() {
        if (state.inited || !window.VGAF) return;
        state.inited = true;
        state.lang = window.VGAF.getLang();
        paintChrome();
        resetChat();
        bindUi();
        ensureData(state.lang);
        window.addEventListener('vgaf:langchange', function () {
            state.lang = window.VGAF.getLang();
            paintChrome();
            resetChat();
            ensureData(state.lang);
        });
        window.addEventListener('vgaf:settings', function () {
            if (!state.inited) return;
            paintChrome();
            setBusy(state.busy);
        });
    }

    function start() {
        if (!window.VGAF) return;
        window.VGAF.ready.then(init, init);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();

    window.VGAF_AI = {
        answer: function (raw, lang, ctx) {
            var useLang = lang || state.lang || 'fa';
            return buildAnswer(String(raw == null ? '' : raw), useLang, ctx || getCtx(useLang));
        },
        normalize: normalize,
        detect: detect,
        findItems: findItems,
        state: state,
        T: T
    };
})();
