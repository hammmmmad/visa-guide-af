'use strict';

/* ==========================================================================
   VISA GUIDE AF — Public Web App shared runtime
   - Language (Dari / Pashto / English) + theme (light / dark) persistence
   - Fixed bottom navigation (More · Categories · Home · Agent · AI)
   - Supabase public RPC client (publishable key from meta tags)
   - Cart (localStorage) + WhatsApp / fees settings helpers
   ========================================================================== */

(function () {
    var ALL_LANGS = ['fa', 'ps', 'en'];
    var LANGS = ALL_LANGS;
    var DEFAULT_LANG = 'fa';
    function getPageLangs() {
        var raw = (document.body && document.body.dataset && document.body.dataset.vgafLangs) ? document.body.dataset.vgafLangs : '';
        if (!raw) return ALL_LANGS;
        var allowed = raw.split(',').map(function (x) { return x.trim(); }).filter(function (x) { return ALL_LANGS.indexOf(x) !== -1; });
        return allowed.length ? allowed : ALL_LANGS;
    }

    function metaContent(name) {
        var el = document.querySelector('meta[name="' + name + '"]');
        return el && el.content ? el.content.trim() : '';
    }
    var SUPABASE_URL = metaContent('vgaf-supabase-url').replace(/\/+$/, '');
    var SUPABASE_KEY = metaContent('vgaf-supabase-key');

    var DEFAULT_SETTINGS = {
        website: {
            site_name: { en: 'VISA GUIDE AF', fa: 'ویزا گاید اف', ps: 'ویزا ګایډ اف' },
            whatsapp_number: '0792665622',
            whatsapp_link: 'https://wa.me/93792665622',
            contact_email: 'visa.guide.af.123@gmail.com',
            contact_phone: '0792665622',
            default_currency: 'AFN',
            default_language: 'fa',
            whatsapp_message_template: '',
            payment_url: '',
            fees: { visa_individual: 2000, visa_family: 2500, scholarship: 3000, job: 1500 }
        },
        hesabpay: {
            provider_label: 'HesabPay',
            enabled: false,
            currency: 'AFN',
            integration_ready: false,
            notes: ''
        }
    };

    var STR = {
        fa: {
            navMore: 'بیشتر', navCategories: 'دسته‌بندی‌ها', navHome: 'خانه', navRep: 'نماینده', navPayments: 'پرداخت‌ها', navAi: 'هوش مصنوعی',
            moreTitle: 'بیشتر', moreSubtitle: 'دسترسی سریع به همه بخش‌ها', close: 'بستن',
            selectLanguage: 'انتخاب زبان', language: 'زبان', themeLight: 'حالت روشن', themeDark: 'حالت تاریک',
            loading: 'در حال بارگذاری…', loadError: 'بارگذاری اطلاعات ناموفق بود', retry: 'تلاش مجدد',
            noItems: 'هنوز موردی اضافه نشده است', noResults: 'نتیجه‌ای یافت نشد', viewDetails: 'مشاهده جزئیات', details: 'جزئیات',
            addedToCart: 'به سبد درخواست اضافه شد', addToCart: 'افزودن به درخواست', whatsapp: 'واتساپ', contactWhatsApp: 'تماس از طریق واتساپ',
            priceOnRequest: 'قیمت بعداً اعلام می‌شود', expired: 'منقضی شده', deadline: 'آخرین مهلت', registrationFee: 'فیس ثبت‌نام',
            currencyAfn: 'افغانی', currencyLabel: 'واحد پول', back: 'بازگشت', home: 'خانه',
            moreHumanitarian: 'ویزای بشردوستانه', moreScholarships: 'بورسیه‌ها', moreJobs: 'فرصت‌های شغلی', moreSoftware: 'توسعه نرم‌افزار',
            moreCart: 'سبد و درخواست‌ها', moreNews: 'اخبار', moreContact: 'تماس', moreFaq: 'سوالات', moreGuide: 'رهنمودها', moreRep: 'نمایندگی', moreAbout: 'درباره ما',
            catTitle: 'دسته‌بندی خدمات', catSubtitle: 'خدمات مورد نیاز خود را انتخاب کنید و به‌صورت آنلاین درخواست ثبت نمایید.',
            catVisa: 'ویزای بشردوستانه', catVisaDesc: 'برنامه‌ها و کشورهای ویزای بشردوستانه همراه با شرایط، اسناد و فیس ثبت‌نام.',
            catScholarships: 'بورسیه‌های تحصیلی', catScholarshipsDesc: 'فرصت‌های بورسیه برای فارغان صنف دوازدهم، لیسانس، ماستری و دوکتورا.',
            catJobs: 'فرصت‌های شغلی', catJobsDesc: 'اعلان‌های کاریابی از شرکت‌ها و سازمان‌ها در کشورهای مختلف.',
            catSoftware: 'توسعه نرم‌افزار', catSoftwareDesc: 'طراحی وب‌سایت، اپلیکیشن اندروید و iOS، سیستم‌های وب و مشاوره تخنیکی.',
            openSection: 'مشاهده بخش',
            agentsEyebrow: 'نماینده', agentsTitle: 'نمایندگی‌ها', agentsSubtitle: 'از طریق اطلاعات زیر با نماینده یا تیم آنلاین ما در تماس شوید.',
            agentAibakTitle: 'نمایندگی ایبک', agentOnlineTitle: 'خدمات آنلاین',
            agentAddressLabel: 'آدرس', agentAddressValue: 'ایبک، سمنگان، افغانستان',
            agentPhoneLabel: 'تلفن', agentEmailLabel: 'ایمیل', agentHoursLabel: 'ساعت کاری',
            agentHoursValue: 'شنبه تا پنجشنبه — ۸:۰۰ تا ۱۷:۰۰',
            agentCoverageLabel: 'پوشش خدمات', agentCoverageValue: 'همه ولایات افغانستان و خارج از افغانستان: ترکیه، پاکستان، تاجیکستان، ایران، مالزی و همه کشورهای جهان',
            agentOnlineHeading: 'خدمات آنلاین در سراسر جهان', agentOnlineDesc: 'ما از هر نقطه‌ای در افغانستان و جهان در کنار شما هستیم. خدمات مشاوره ویزا و مهاجرت به‌صورت آنلاین ارائه می‌شود.',
            agentCountriesLabel: 'کشورهای تحت پوشش', agentCountryAf: 'افغانستان', agentCountryTr: 'ترکیه', agentCountryPk: 'پاکستان',
            agentCountryTj: 'تاجیکستان', agentCountryIr: 'ایران', agentCountryMy: 'مالزی', agentCountryWorld: 'همه جهان',
            agentWhatsApp: 'گفتگو در واتساپ', agentCall: 'تماس تلفنی', agentEmailBtn: 'ارسال ایمیل', agentMapTitle: 'موقعیت روی نقشه',
            visaTitle: 'ویزای بشردوستانه', visaSubtitle: 'کشورها و برنامه‌های ویزای بشردوستانه را مشاهده کرده و درخواست خود را ثبت کنید.',
            visaIndividual: 'انفرادی', visaFamily: 'فامیلی', registrationType: 'نوع ثبت‌نام',
            programInfo: 'معلومات برنامه', eligibility: 'شرایط واجد شرایط بودن', conditions: 'شرایط درخواست', documents: 'اسناد مورد نیاز',
            instructions: 'رهنمودهای درخواست', addToApplication: 'افزودن به درخواست', serviceFees: 'فیس خدمات',
            visaEmpty: 'هنوز برنامه ویزای بشردوستانه ثبت نشده', visaEmptyHint: 'به‌زودی برنامه‌های جدید از طریق پنل مدیریت اضافه خواهد شد.',
            visaProgram: 'برنامه ویزای بشردوستانه', country: 'کشور',
            scholarshipsTitle: 'بورسیه‌های تحصیلی', scholarshipsSubtitle: 'بر اساس سطح تحصیلی خود بورسیه مناسب را انتخاب و درخواست نمایید.',
            allLevels: 'همه', levelHighSchool: 'فارغان صنف دوازدهم', levelDiploma: 'دیپلوم', levelBachelor: 'لیسانس', levelMaster: 'ماستری', levelPhD: 'دوکتورا', levelPostdoc: 'پسادوکتورا', levelOther: 'سایر فرصت‌ها',
            scholarshipDetails: 'جزئیات بورسیه', destinationCountry: 'کشور مقصد', educationLevel: 'سطح تحصیلی', applicationDeadline: 'آخرین مهلت درخواست',
            benefitsFunding: 'مزایا و بودجه', requirements: 'شرایط واجد شرایط', requiredDocuments: 'اسناد مورد نیاز', applicationInstructions: 'رهنمودهای درخواست',
            registrationFee: 'فیس ثبت‌نام ویزا گاید', paymentOptions: 'گزینه‌های ثبت‌نام و پرداخت',
            scholarshipsEmpty: 'هنوز بورسیه‌ای ثبت نشده', scholarship: 'بورسیه', deadlinePassed: 'مهلت به پایان رسیده', noDeadline: 'اعلام نشده',
            funding: 'بودجه و مزایا', description: 'توضیحات',
            jobsTitle: 'فرصت‌های شغلی', jobsSubtitle: 'آخرین اعلان‌های کاریابی از سازمان‌ها و شرکت‌ها.',
            jobsEmpty: 'هنوز فرصت شغلی ثبت نشده', jobsEmptyHint: 'اعلان‌های جدید کاریابی از طریق پنل مدیریت منتشر خواهند شد.',
            jobDetails: 'جزئیات فرصت شغلی', organization: 'سازمان / شرکت', location: 'موقعیت', employmentType: 'نوع استخدام', jobDeadline: 'آخرین مهلت',
            salary: 'معاش', contactInfo: 'معلومات تماس', jobDescription: 'شرح وظیفه', responsibilities: 'وظایف و مسئولیت‌ها',
            qualifications: 'شرایط و صلاحیت‌ها', applicationProcedure: 'طرز درخواست', applicationLink: 'لینک درخواست', applyNow: 'درخواست دهید',
            expiredJob: 'این اعلان شغلی منقضی شده است', job: 'فرصت شغلی', paidRegistrationService: 'ثبت‌نام از طریق ویزا گاید',
            softwareTitle: 'توسعه نرم‌افزار', softwareSubtitle: 'راهکارهای دیجیتال مدرن برای کسب‌وکار شما — طراحی، ساخت و پشتیبانی.',
            allCategories: 'همه خدمات', swWebsite: 'طراحی وب‌سایت', swAndroid: 'اپلیکیشن اندروید', swIos: 'اپلیکیشن iOS',
            swWebApp: 'اپلیکیشن‌های وب', swUiUx: 'طراحی UI/UX', swCustom: 'نرم‌افزار سفارشی', swBackend: 'دیتابیس و بک‌اند', swConsulting: 'مشاوره تخنیکی',
            serviceDescription: 'توضیحات خدمت', features: 'ویژگی‌های موجود', projectProcess: 'مراحل پروژه', deliveryTime: 'زمان تخمینی تحویل',
            requestService: 'درخواست این خدمت', softwareEmpty: 'هنوز خدمتی ثبت نشده', software: 'خدمت نرم‌افزاری', startingPrice: 'قیمت',
            cartTitle: 'سبد و درخواست‌ها', cartSubtitle: 'خدمات انتخاب‌شده را بررسی کنید، معلومات خود را ثبت نمایید و درخواست را ارسال کنید.',
            cartEmpty: 'سبد درخواست شما خالی است', cartEmptyHint: 'از بخش دسته‌بندی‌ها یک خدمت را انتخاب و به سبد اضافه کنید.',
            continueShopping: 'مشاهده دسته‌بندی‌ها', quantity: 'تعداد', unitPrice: 'قیمت واحد', lineTotal: 'مجموع', remove: 'حذف',
            orderSummary: 'خلاصه درخواست', items: 'اقلام', total: 'مبلغ کل', registrationDetails: 'معلومات ثبت‌نام', fullName: 'نام کامل',
            phone: 'شماره تماس / واتساپ', email: 'ایمیل (اختیاری)', notes: 'توضیحات (اختیاری)', submitApplication: 'ثبت درخواست',
            submitting: 'در حال ثبت…', applicationSubmitted: 'درخواست شما با موفقیت ثبت شد', applicationRef: 'شماره مرجع درخواست',
            paymentStatus: 'وضعیت پرداخت', applicationStatus: 'وضعیت درخواست', trackTitle: 'پیگیری درخواست‌ها', trackSubtitle: 'با شماره مرجع و شماره تماس، وضعیت درخواست خود را ببینید.',
            trackButton: 'پیگیری', trackPlaceholderRef: 'مثلاً VGAF-261218-ABC123', trackPlaceholderPhone: 'شماره تماس ثبت‌شده',
            trackNotFound: 'درخواستی با این مشخصات یافت نشد', recentApplications: 'درخواست‌های اخیر این دستگاه', noRecentApplications: 'هنوز درخواستی ثبت نکرده‌اید',
            hesabpayTitle: 'پرداخت آنلاین HesabPay', hesabpayNote: 'پرداخت آنلاین از طریق HesabPay پس از تکمیل اتصال رسمی فعال می‌شود. فعلاً هیچ مبلغی از شما دریافت نمی‌شود و وضعیت پرداخت «در انتظار» باقی می‌ماند.',
            payWithHesabPay: 'ادامه به پرداخت HesabPay', paymentPending: 'در انتظار پرداخت', paymentPaid: 'پرداخت‌شده', paymentFailed: 'ناموفق', paymentRefunded: 'مسترد شده',
            statusPending: 'در انتظار', statusUnderReview: 'تحت بررسی', statusApproved: 'تأییدشده', statusRejected: 'ردشده', statusCompleted: 'تکمیل‌شده',
            paymentNotConfigured: 'اتصال HesabPay هنوز فعال نشده است', paymentNotConfiguredText: 'معلومات رسمی API حساب‌پی هنوز در اختیار ما قرار نگرفته است. لطفاً برای هماهنگی پرداخت از طریق واتساپ با ما تماس بگیرید.',
            copyReference: 'کپی شماره مرجع', copied: 'کپی شد', service: 'خدمت', serviceFee: 'فیس ثبت‌نام', noFee: 'بدون فیس',
            errRequired: 'لطفاً فیلدهای الزامی را تکمیل کنید.', errPhone: 'شماره تماس معتبر وارد کنید.', errEmail: 'آدرس ایمیل معتبر نیست.',
            errGeneric: 'خطایی رخ داد. لطفاً دوباره تلاش کنید.', errNetwork: 'اتصال به سرور برقرار نشد. اتصال خود را بررسی کنید.', errSubmit: 'ثبت درخواست ناموفق بود.',
            browseCategories: 'مشاهده خدمات', goToCart: 'رفتن به سبد', noContent: 'اطلاعات موجود نیست', added: 'اضافه شد',
            visaFeeIndividual: 'فیس ثبت‌نام انفرادی', visaFeeFamily: 'فیس ثبت‌نام فامیلی', specialOptions: 'موارد ویژه', applyNowBtn: 'درخواست / تماس',
            noFeeConfigured: 'فیس ثبت‌نام برای این مورد تنظیم نشده', viewCart: 'مشاهده سبد', appFollowing: 'برای پیگیری، شماره مرجع را نزد خود نگه دارید.'
        },
        ps: {
            navMore: 'نور', navCategories: 'کټګورۍ', navHome: 'کور', navRep: 'استازی', navPayments: 'تادیات', navAi: 'هوش مصنوعي',
            moreTitle: 'نور', moreSubtitle: 'ټولو برخو ته ژر لاسرسی', close: 'بندول',
            selectLanguage: 'ژبه وټاکه', language: 'ژبه', themeLight: 'روښانه حالت', themeDark: 'تیاره حالت',
            loading: 'بارېږي…', loadError: 'معلومات بار نشول', retry: 'بیا هڅه',
            noItems: 'لا هیڅ مواد نه دي اضافه شوي', noResults: 'پایله و نه موندل شوه', viewDetails: 'تفصیلات وګورئ', details: 'تفصیلات',
            addedToCart: 'د غوښتنې سبد ته اضافه شو', addToCart: 'غوښتنې ته اضافه کړه', whatsapp: 'واټساپ', contactWhatsApp: 'د واټساپ له لارې اړیکه',
            priceOnRequest: 'بیه به وروسته وویل شي', expired: 'پای ته رسېدلی', deadline: 'وروستۍ نېټه', registrationFee: 'د ثبت فیس',
            currencyAfn: 'افغانۍ', currencyLabel: 'پیسې', back: 'بېرته', home: 'کور',
            moreHumanitarian: 'بشردوستانه ویزه', moreScholarships: 'بورسۍ', moreJobs: 'کاري فرصتونه', moreSoftware: 'سافټویر جوړول',
            moreCart: 'سبد او غوښتنې', moreNews: 'خبرونه', moreContact: 'اړیکه', moreFaq: 'پوښتنې', moreGuide: 'لارښوونې', moreRep: 'استازیتوب', moreAbout: 'زموږ په اړه',
            catTitle: 'د خدماتو کټګورۍ', catSubtitle: 'خپل اړین خدمت وټاکئ او آنلاین غوښتنه ثبت کړئ.',
            catVisa: 'بشردوستانه ویزه', catVisaDesc: 'د بشردوستانه ویزې پروګرامونه او هېوادونه د شرایطو، اسنادو او فیس سره.',
            catScholarships: 'د زده کړې بورسۍ', catScholarshipsDesc: 'د دولسم ټولګي فارغانو، لېسانس، ماسټرۍ او دوکتورا لپاره بورس فرصتونه.',
            catJobs: 'کاري فرصتونه', catJobsDesc: 'د بېلابېلو هېوادونو د شرکتونو او ادارو کاري اعلانونه.',
            catSoftware: 'سافټویر جوړول', catSoftwareDesc: 'وېبسایټ ډیزاین، اندروید او iOS اپلیکیشنونه، وېب سیستمونه او تخنیکي مشوره.',
            openSection: 'برخه وګورئ',
            agentsEyebrow: 'استازی', agentsTitle: 'استازیتوبونه', agentsSubtitle: 'له لاندې معلوماتو له لارې زموږ له استازي یا آنلاین ټیم سره اړیکه ونیسئ.',
            agentAibakTitle: 'د ایبک استازیتوب', agentOnlineTitle: 'آنلاین خدمات',
            agentAddressLabel: 'پته', agentAddressValue: 'ایبک، سمنګان، افغانستان',
            agentPhoneLabel: 'تلیفون', agentEmailLabel: 'ایمیل', agentHoursLabel: 'کاري ساعتونه',
            agentHoursValue: 'شنبه تر پنجشنبې — ۸:۰۰ تر ۱۷:۰۰',
            agentCoverageLabel: 'د خدماتو پوښښ', agentCoverageValue: 'د افغانستان ټول ولایتونه او بهر: ترکیه، پاکستان، تاجیکستان، ایران، مالیزیا او د نړۍ ټول هېوادونه',
            agentOnlineHeading: 'په ټوله نړۍ کې آنلاین خدمات', agentOnlineDesc: 'موږ له افغانستان او نړۍ له هر ځایه ستاسو سره یو. د ویزې او مهاجرت مشورې خدمتونه آنلاین وړاندې کیږي.',
            agentCountriesLabel: 'پوښل شوي هېوادونه', agentCountryAf: 'افغانستان', agentCountryTr: 'ترکیه', agentCountryPk: 'پاکستان',
            agentCountryTj: 'تاجکستان', agentCountryIr: 'ایران', agentCountryMy: 'مالیزیا', agentCountryWorld: 'ټوله نړۍ',
            agentWhatsApp: 'په واټساپ کې خبرې', agentCall: 'تلیفوني اړیکه', agentEmailBtn: 'ایمیل واستوئ', agentMapTitle: 'په نقشه کې ځای',
            visaTitle: 'بشردوستانه ویزه', visaSubtitle: 'د بشردوستانه ویزې هېوادونه او پروګرامونه وګورئ او غوښتنه ثبت کړئ.',
            visaIndividual: 'انفرادي', visaFamily: 'کورنی', registrationType: 'د ثبت ډول',
            programInfo: 'د پروګرام معلومات', eligibility: 'د وړتیا شرایط', conditions: 'د غوښتنې شرایط', documents: 'اړین اسناد',
            instructions: 'د غوښتنې لارښوونې', addToApplication: 'غوښتنې ته اضافه کړه', serviceFees: 'د خدمت فیس',
            visaEmpty: 'لا د بشردوستانه ویزې پروګرام نه دی ثبت شوی', visaEmptyHint: 'ژر به له مدیریت پنل څخه نوي پروګرامونه اضافه شي.',
            visaProgram: 'بشردوستانه ویزې پروګرام', country: 'هېواد',
            scholarshipsTitle: 'د زده کړې بورسۍ', scholarshipsSubtitle: 'د خپلې زده کړې کچې له مخې مناسبه بورس وټاکئ او غوښتنه وکړئ.',
            allLevels: 'ټول', levelHighSchool: 'د ۱۲ ټولګي فارغان', levelBachelor: 'لېسانس', levelMaster: 'ماسټري', levelPhD: 'دوکتورا', levelOther: 'نور فرصتونه',
            scholarshipDetails: 'د بورسۍ تفصیلات', destinationCountry: 'مقصد هېواد', educationLevel: 'د زده کړې کچه', applicationDeadline: 'د غوښتنې وروستۍ نېټه',
            benefitsFunding: 'ګټې او بودیجه', requirements: 'د وړتیا شرایط', requiredDocuments: 'اړین اسناد', applicationInstructions: 'د غوښتنې لارښوونې',
            registrationFee: 'د ویزا ګایډ د ثبت فیس', paymentOptions: 'د ثبت او تادیې لارې',
            scholarshipsEmpty: 'لا بورس نه ده ثبت شوې', scholarship: 'بورسه', deadlinePassed: 'نېټه پای ته رسېدلې', noDeadline: 'نه دی اعلان شوی',
            funding: 'بودیجه او ګټې', description: 'تشریح',
            jobsTitle: 'کاري فرصتونه', jobsSubtitle: 'د ادارو او شرکتونو وروستي کاري اعلانونه.',
            jobsEmpty: 'لا کاري فرصت نه دی ثبت شوی', jobsEmptyHint: 'نوي کاري اعلانونه به له مدیریت پنل څخه خپاره شي.',
            jobDetails: 'د کاري فرصت تفصیلات', organization: 'اداره / شرکت', location: 'ځای', employmentType: 'د استخدام ډول', jobDeadline: 'وروستۍ نېټه',
            salary: 'معاش', contactInfo: 'د اړیکې معلومات', jobDescription: 'د دندې تشریح', responsibilities: 'دندې او مسؤلیتونه',
            qualifications: 'شرایط او وړتیاوې', applicationProcedure: 'د غوښتنې طریقه', applicationLink: 'د غوښتنې لینک', applyNow: 'غوښتنه وکړئ',
            expiredJob: 'دا کاري اعلان پای ته رسېدلی', job: 'کاري فرصت', paidRegistrationService: 'د ویزا ګایډ له لارې ثبت',
            softwareTitle: 'سافټویر جوړول', softwareSubtitle: 'ستاسو د سوداګرۍ لپاره عصري ډیجیټل حلونه — ډیزاین، جوړول او ملاتړ.',
            allCategories: 'ټول خدمات', swWebsite: 'وېبسایټ ډیزاین', swAndroid: 'اندروید اپلیکیشن', swIos: 'iOS اپلیکیشن',
            swWebApp: 'وېب اپلیکیشنونه', swUiUx: 'UI/UX ډیزاین', swCustom: 'ځانګړی سافټویر', swBackend: 'ډېټابیس او بک‌انډ', swConsulting: 'تخنیکي مشوره',
            serviceDescription: 'د خدمت تشریح', features: 'شته ځانګړتیاوې', projectProcess: 'د پروژې پړاوونه', deliveryTime: 'د سپارلو اټکلي وخت',
            requestService: 'دې خدمت غوښتنه', softwareEmpty: 'لا خدمت نه دی ثبت شوی', software: 'سافټویر خدمت', startingPrice: 'بیه',
            cartTitle: 'سبد او غوښتنې', cartSubtitle: 'ټاکل شوي خدمات وګورئ، خپل معلومات ولیکئ او غوښتنه واستوئ.',
            cartEmpty: 'ستاسو د غوښتنې سبد خالي دی', cartEmptyHint: 'له کټګوریو څخه یو خدمت وټاکئ او سبد ته یې اضافه کړئ.',
            continueShopping: 'کټګورۍ وګورئ', quantity: 'شمېر', unitPrice: 'واحد بیه', lineTotal: 'ټول', remove: 'لرې کول',
            orderSummary: 'د غوښتنې لنډیز', items: 'توکي', total: 'ټوله بیه', registrationDetails: 'د ثبت معلومات', fullName: 'بشپړ نوم',
            phone: 'تلیفون / واټساپ شمېره', email: 'ایمیل (اختیاري)', notes: 'توضیحات (اختیاري)', submitApplication: 'غوښتنه ثبت کړه',
            submitting: 'ثبتېږي…', applicationSubmitted: 'ستاسو غوښتنه په بریالیتوب سره ثبت شوه', applicationRef: 'د غوښتنې مرجع شمېره',
            paymentStatus: 'د تادیې حالت', applicationStatus: 'د غوښتنې حالت', trackTitle: 'د غوښتنو تعقیب', trackSubtitle: 'د مرجع شمېرې او تلیفون شمېرې سره خپله غوښتنه وګورئ.',
            trackButton: 'تعقیب', trackPlaceholderRef: 'لکه VGAF-261218-ABC123', trackPlaceholderPhone: 'ثبت شوې تلیفون شمېره',
            trackNotFound: 'په دې معلوماتو سره غوښتنه و نه موندل شوه', recentApplications: 'د دې وسیلې وروستي غوښتنې', noRecentApplications: 'لا مو غوښتنه نه ده ثبت کړې',
            hesabpayTitle: 'دلته آنلاین تادیه', hesabpayNote: 'د حساب پی له لارې آنلاین تادیه به د رسمي اتصال له بشپړېدو وروسته فعاله شي. اوس مهال له تاسو هیڅ پیسې نه اخیستل کیږي او د تادیې حالت «په تمه» پاتې کیږي.',
            payWithHesabPay: 'حساب پی تادیې ته دوام', paymentPending: 'د تادیې په تمه', paymentPaid: 'تادیه شوې', paymentFailed: 'ناکامه', paymentRefunded: 'بېرته ورکړل شوې',
            statusPending: 'په تمه', statusUnderReview: 'تر څېړنې لاندې', statusApproved: 'منظور شوې', statusRejected: 'رد شوې', statusCompleted: 'بشپړه شوې',
            paymentNotConfigured: 'د حساب پی اتصال لا فعال نه دی', paymentNotConfiguredText: 'د حساب پی رسمي API معلومات لا نه دي راکړل شوي. مهرباني وکړئ د تادیې همغږۍ لپاره له واټساپ له لارې اړیکه ونیسئ.',
            copyReference: 'مرجع شمېره کاپي کړه', copied: 'کاپي شوه', service: 'خدمت', serviceFee: 'د ثبت فیس', noFee: 'بې فیس',
            errRequired: 'مهرباني وکړئ اړین ځایونه ډک کړئ.', errPhone: 'سمه تلیفون شمېره ولیکئ.', errEmail: 'ایمیل پته سمه نه ده.',
            errGeneric: 'یوه ستونزه رامنځته شوه. بیا هڅه وکړئ.', errNetwork: 'سرور ته لاسرسی نه شو. خپل اتصال وګورئ.', errSubmit: 'غوښتنه ثبت نشوه.',
            browseCategories: 'خدمات وګورئ', goToCart: 'سبد ته لاړ شه', noContent: 'معلومات نشته', added: 'اضافه شو',
            visaFeeIndividual: 'انفرادي ثبت فیس', visaFeeFamily: 'کورنی ثبت فیس', specialOptions: 'ځانګړي انتخابونه', applyNowBtn: 'غوښتنه / اړیکه',
            noFeeConfigured: 'د دې مورد لپاره د ثبت فیس نه دی ټاکل شوی', viewCart: 'سبد وګورئ', appFollowing: 'د تعقیب لپاره مرجع شمېره له ځان سره وساتئ.'
        },
        en: {
            navMore: 'More', navCategories: 'Categories', navHome: 'Home', navRep: 'Agent', navPayments: 'Payments', navAi: 'AI Assistant',
            moreTitle: 'More', moreSubtitle: 'Quick access to all sections', close: 'Close',
            selectLanguage: 'Select language', language: 'Language', themeLight: 'Light mode', themeDark: 'Dark mode',
            loading: 'Loading…', loadError: 'Could not load data', retry: 'Try again',
            noItems: 'Nothing has been added yet', noResults: 'No results found', viewDetails: 'View details', details: 'Details',
            addedToCart: 'Added to your application cart', addToCart: 'Add to application', whatsapp: 'WhatsApp', contactWhatsApp: 'Contact on WhatsApp',
            priceOnRequest: 'Price on request', expired: 'Expired', deadline: 'Deadline', registrationFee: 'Registration fee',
            currencyAfn: 'AFN', currencyLabel: 'Currency', back: 'Back', home: 'Home',
            moreHumanitarian: 'Humanitarian Visa', moreScholarships: 'Scholarships', moreJobs: 'Job Opportunities', moreSoftware: 'Software Development',
            moreCart: 'Cart & Applications', moreNews: 'News', moreContact: 'Contact', moreFaq: 'FAQ', moreGuide: 'Guides', moreRep: 'Agent', moreAbout: 'About Us',
            catTitle: 'Service Categories', catSubtitle: 'Choose the service you need and submit your application online.',
            catVisa: 'Humanitarian Visa', catVisaDesc: 'Humanitarian visa programs and countries with requirements, documents and registration fees.',
            catScholarships: 'Scholarships & Education', catScholarshipsDesc: 'Scholarships for Grade 12 graduates, Bachelor, Master and PhD students.',
            catJobs: 'Job Opportunities', catJobsDesc: 'Job announcements from organizations and companies in different countries.',
            catSoftware: 'Software Development', catSoftwareDesc: 'Website design, Android & iOS apps, web applications and technical consulting.',
            openSection: 'Open section',
            agentsEyebrow: 'Agent', agentsTitle: 'Agents', agentsSubtitle: 'Reach our agent or online team using the information below.',
            agentAibakTitle: 'Aibak Agency', agentOnlineTitle: 'Online Services',
            agentAddressLabel: 'Address', agentAddressValue: 'Aibak, Samangan, Afghanistan',
            agentPhoneLabel: 'Phone', agentEmailLabel: 'Email', agentHoursLabel: 'Working Hours',
            agentHoursValue: 'Saturday to Thursday — 8:00 AM to 5:00 PM',
            agentCoverageLabel: 'Service Coverage', agentCoverageValue: 'All provinces of Afghanistan and abroad: Turkey, Pakistan, Tajikistan, Iran, Malaysia and all countries worldwide',
            agentOnlineHeading: 'Online Services Worldwide', agentOnlineDesc: 'We are with you from anywhere in Afghanistan and the world. Visa and immigration consultation services are provided online.',
            agentCountriesLabel: 'Countries covered', agentCountryAf: 'Afghanistan', agentCountryTr: 'Turkey', agentCountryPk: 'Pakistan',
            agentCountryTj: 'Tajikistan', agentCountryIr: 'Iran', agentCountryMy: 'Malaysia', agentCountryWorld: 'Worldwide',
            agentWhatsApp: 'Chat on WhatsApp', agentCall: 'Call now', agentEmailBtn: 'Send email', agentMapTitle: 'Location on map',
            visaTitle: 'Humanitarian Visa', visaSubtitle: 'Browse humanitarian visa countries and programs and submit your application.',
            visaIndividual: 'Individual', visaFamily: 'Family', registrationType: 'Registration type',
            programInfo: 'Program information', eligibility: 'Eligibility requirements', conditions: 'Application conditions', documents: 'Required documents',
            instructions: 'Application instructions', addToApplication: 'Add to application', serviceFees: 'Service fees',
            visaEmpty: 'No humanitarian visa programs yet', visaEmptyHint: 'New programs will appear here automatically from the Admin Dashboard.',
            visaProgram: 'Humanitarian Visa Program', country: 'Country',
            scholarshipsTitle: 'Scholarships & Education', scholarshipsSubtitle: 'Choose a scholarship based on your education level and apply.',
            allLevels: 'All', levelHighSchool: 'High School Graduates (Grade 12)', levelDiploma: 'Diploma', levelBachelor: 'Bachelor\'s Degree', levelMaster: 'Master\'s Degree', levelPhD: 'PhD', levelPostdoc: 'Postdoctoral', levelOther: 'Other Opportunities',
            scholarshipDetails: 'Scholarship details', destinationCountry: 'Destination country', educationLevel: 'Education level', applicationDeadline: 'Application deadline',
            benefitsFunding: 'Benefits & funding', requirements: 'Eligibility requirements', requiredDocuments: 'Required documents', applicationInstructions: 'Application instructions',
            registrationFee: 'Visa Guide registration fee', paymentOptions: 'Registration & payment options',
            scholarshipsEmpty: 'No scholarships yet', scholarship: 'Scholarship', deadlinePassed: 'Deadline passed', noDeadline: 'Not announced',
            funding: 'Funding & benefits', description: 'Description',
            jobsTitle: 'Job Opportunities', jobsSubtitle: 'Latest job announcements from organizations and companies.',
            jobsEmpty: 'No job announcements yet', jobsEmptyHint: 'New job announcements will be published from the Admin Dashboard.',
            jobDetails: 'Job details', organization: 'Organization / Company', location: 'Location', employmentType: 'Employment type', jobDeadline: 'Application deadline',
            salary: 'Salary', contactInfo: 'Contact information', jobDescription: 'Job description', responsibilities: 'Responsibilities',
            qualifications: 'Qualifications & requirements', applicationProcedure: 'Application procedure', applicationLink: 'Application link', applyNow: 'Apply now',
            expiredJob: 'This job announcement has expired', job: 'Job Announcement', paidRegistrationService: 'Paid Visa Guide registration',
            softwareTitle: 'Software Development', softwareSubtitle: 'Modern digital solutions for your business — design, build and support.',
            allCategories: 'All services', swWebsite: 'Website Development', swAndroid: 'Android App Development', swIos: 'iOS App Development',
            swWebApp: 'Web Applications', swUiUx: 'UI/UX Design', swCustom: 'Custom Software', swBackend: 'Database & Backend Development', swConsulting: 'Technical Consultation',
            serviceDescription: 'Service description', features: 'Available features', projectProcess: 'Project process', deliveryTime: 'Estimated delivery time',
            requestService: 'Request a Service', softwareEmpty: 'No services yet', software: 'Software Service', startingPrice: 'Price',
            cartTitle: 'Cart & Applications', cartSubtitle: 'Review your selected services, submit your registration details and send your application.',
            cartEmpty: 'Your application cart is empty', cartEmptyHint: 'Choose a service from Categories and add it to your cart.',
            continueShopping: 'Browse categories', quantity: 'Quantity', unitPrice: 'Unit price', lineTotal: 'Total', remove: 'Remove',
            orderSummary: 'Order summary', items: 'Items', total: 'Total amount', registrationDetails: 'Registration details', fullName: 'Full name',
            phone: 'Phone / WhatsApp number', email: 'Email (optional)', notes: 'Notes (optional)', submitApplication: 'Submit application',
            submitting: 'Submitting…', applicationSubmitted: 'Your application has been submitted', applicationRef: 'Application reference',
            paymentStatus: 'Payment status', applicationStatus: 'Application status', trackTitle: 'Track applications', trackSubtitle: 'Enter your reference number and phone to check your application status.',
            trackButton: 'Track', trackPlaceholderRef: 'e.g. VGAF-261218-ABC123', trackPlaceholderPhone: 'Registered phone number',
            trackNotFound: 'No application found with these details', recentApplications: 'Recent applications on this device', noRecentApplications: 'No applications submitted yet',
            hesabpayTitle: 'HesabPay online payment', hesabpayNote: 'Online payment through HesabPay will be enabled after the official integration is completed. No payment is charged now and the payment status remains Pending.',
            payWithHesabPay: 'Continue to HesabPay payment', paymentPending: 'Pending', paymentPaid: 'Paid', paymentFailed: 'Failed', paymentRefunded: 'Refunded',
            statusPending: 'Pending', statusUnderReview: 'Under Review', statusApproved: 'Approved', statusRejected: 'Rejected', statusCompleted: 'Completed',
            paymentNotConfigured: 'HesabPay integration is not configured yet', paymentNotConfiguredText: 'Official HesabPay API details have not been provided yet. Please contact us on WhatsApp to coordinate payment.',
            copyReference: 'Copy reference', copied: 'Copied', service: 'Service', serviceFee: 'Registration fee', noFee: 'No fee',
            errRequired: 'Please complete the required fields.', errPhone: 'Enter a valid phone number.', errEmail: 'Email address is not valid.',
            errGeneric: 'Something went wrong. Please try again.', errNetwork: 'Could not reach the server. Check your connection.', errSubmit: 'Could not submit the application.',
            browseCategories: 'Browse services', goToCart: 'Go to cart', noContent: 'No information available', added: 'Added',
            visaFeeIndividual: 'Individual registration fee', visaFeeFamily: 'Family registration fee', specialOptions: 'Special options', applyNowBtn: 'Apply / Contact',
            noFeeConfigured: 'No registration fee is configured for this item', viewCart: 'View cart', appFollowing: 'Keep your reference number to track your application.'
        }
    };


    Object.assign(STR.fa, {
        "register": "ثبت‌نام",
        "payServiceFee": "پرداخت فیس خدمات",
        "officialApplication": "درخواست رسمی",
        "officialLinkUnavailable": "لینک رسمی در دسترس نیست",
        "viewDetails": "مشاهده جزئیات",
        "opportunityDetails": "جزئیات فرصت",
        "registerTitle": "ثبت‌نام در فرصت",
        "registerSubtitle": "معلومات خود را وارد کنید تا شماره ثبت‌نام یکتا دریافت کنید.",
        "whatsappNumber": "شماره واتساپ",
        "emailOptional": "ایمیل (اختیاری)",
        "countryResidence": "کشور اقامت",
        "opportunityTitle": "عنوان فرصت",
        "referenceNumber": "شماره مرجع",
        "additionalInfo": "معلومات اضافی (اختیاری)",
        "submitRegistration": "ارسال ثبت‌نام",
        "submittingRegistration": "در حال ثبت…",
        "registrationSuccess": "ثبت‌نام شما با موفقیت انجام شد",
        "registrationId": "شماره ثبت‌نام یکتا",
        "registrationStatusNote": "وضعیت اولیه: جدید · وضعیت پرداخت: در انتظار پرداخت",
        "registrationSavedHint": "این شماره را برای پیگیری نگه دارید. تیم ویزا گاید اف از طریق واتساپ با شما تماس می‌گیرد.",
        "trackInCart": "پیگیری در بخش پرداخت‌ها",
        "continueOnWhatsApp": "ادامه در واتساپ",
        "payTitle": "پرداخت فیس خدمات ویزا گاید",
        "payExplain": "فیس خدمات ویزا گاید جدا از هزینه‌های کارفرما یا دانشگاه است. پرداخت آنلاین حساب‌پی هنوز فعال نشده و هیچ پرداخت ساختگی انجام نمی‌شود؛ پس از ثبت‌نام، هماهنگی پرداخت از طریق واتساپ انجام می‌شود.",
        "payGoRegister": "ثبت‌نام و هماهنگی پرداخت",
        "serviceFeeNote": "فیس خدمات ثبت‌نام ویزا گاید",
        "feeSeparateNote": "این مبلغ فقط فیس خدمات ثبت‌نام ویزا گاید است و جدا از هرگونه هزینه کارفرما یا دانشگاه می‌باشد.",
        "officialWebsite": "وب‌سایت رسمی",
        "applicationLinkLabel": "لینک رسمی درخواست",
        "showMore": "نمایش بیشتر",
        "showLess": "نمایش کمتر",
        "publishedOn": "تاریخ انتشار",
        "fundingStatus": "وضعیت بودجه",
        "employmentStatus": "وضعیت استخدام",
        "vacanciesLabel": "تعداد بست‌ها",
        "categoryLabel": "دسته‌بندی",
        "institutionLabel": "دانشگاه / نهاد",
        "departmentLabel": "دیپارتمنت",
        "levelLabel": "سطح تحصیلی",
        "opportunityTypeLabel": "نوع فرصت",
        "cityLabel": "شهر",
        "studyLocationLabel": "محل تحصیل",
        "sectionJobSummary": "خلاصه شغل",
        "sectionEmployment": "جزئیات استخدام",
        "sectionAcademic": "معلومات تحصیلی",
        "sectionFunding": "بودجه و مزایا",
        "sectionApplication": "معلومات درخواست",
        "sectionNotes": "یادداشت‌های مهم",
        "sectionOrgInfo": "معلومات سازمان",
        "sectionFAQ": "سوالات متداول",
        "sectionSimilar": "بورسیه‌های مشابه",
        "sectionRelated": "رشته‌های مرتبط",
        "sectionExtra": "معلومات اضافی",
        "sectionEligibility": "شرایط واجد شرایط بودن",
        "sectionSummary": "درباره فرصت",
        "statusNew": "جدید",
        "statusPending": "در انتظار",
        "statusPendingPayment": "در انتظار پرداخت",
        "statusPaid": "پرداخت‌شده",
        "deadlinePassedNotice": "مهلت این فرصت به پایان رسیده است.",
        "officialSource": "منبع رسمی",
        "lastVerified": "آخرین بررسی",
        "programDuration": "مدت برنامه",
        "fundingTypeLabel": "نوع بودجه",
        "tuitionCoverage": "پوشش شهریه",
        "annualFunding": "بودجه سالانه",
        "monthlyStipend": "کمک هزینه ماهانه",
        "accommodation": "اقامت",
        "travelExpenses": "هزینه‌های سفر",
        "healthInsurance": "بیمه صحی",
        "otherBenefits": "سایر مزایا و جزئیات بودجه",
        "degreeRequirements": "شرایط مدرک تحصیلی",
        "gpaRequirements": "شرایط معدل (GPA)",
        "languageRequirements": "شرایط زبان",
        "mediumOfInstruction": "زبان تدریس",
        "genderEligibility": "شرایط جنسیت",
        "nationalityEligibility": "شرایط تابعیت",
        "eligibleCountries": "کشورهای واجد شرایط",
        "availablePrograms": "برنامه‌های موجود",
        "academicField": "رشته تحصیلی",
        "contactEmailLabel": "ایمیل تماس",
        "whatsappContactLabel": "واتساپ تماس",
        "openingDateLabel": "تاریخ آغاز درخواست",
        "programStartLabel": "تاریخ شروع برنامه",
        "faqLabel": "سوالات متداول",
        "similarLabel": "بورسیه‌های مشابه",
        "relatedLabel": "رشته‌های مرتبط",
        "experienceRequiredLabel": "تجربه مورد نیاز",
        "educationRequiredLabel": "تحصیلات مورد نیاز",
        "salaryLabel": "معاش",
        "contractTypeLabel": "نوع قرارداد",
        "contractDurationLabel": "مدت قرارداد",
        "probationLabel": "دوره آزمایشی",
        "contractExtensionLabel": "تمدید قرارداد",
        "travelRequiredLabel": "نیاز به سفر",
        "nationalityLabel": "تابعیت",
        "genderLabel": "جنسیت",
        "functionalAreaLabel": "حوزه کاری",
        "announcementTypeLabel": "نوع اعلان",
        "jobReferenceLabel": "شماره مرجع شغل",
        "organizationInfo": "معلومات سازمان",
        "jobLocationLabel": "موقعیت",
        "lastDateLabel": "آخرین مهلت",
        "applicationLinkUnavailable": "لینک رسمی درخواست ثبت نشده است",
        "registrationStepNote": "پس از ثبت‌نام، تیم ویزا گاید اف در واتساپ با شما تماس می‌گیرد.",
        "notSpecified": "مشخص نشده",
        "sharedBy": "منتشرشده توسط ویزا گاید اف",
        "noDeadlineLabel": "مهلت اعلام نشده",
        "selectFileHint": "فایل PDF را انتخاب کنید",
        "officialSourceNote": "برای معلومات کامل به منبع رسمی مراجعه کنید."
});
    Object.assign(STR.en, {
        "register": "Register",
        "payServiceFee": "Pay Service Fee",
        "officialApplication": "Official Application",
        "officialLinkUnavailable": "Official link not available",
        "viewDetails": "View Details",
        "opportunityDetails": "Opportunity details",
        "registerTitle": "Register for this opportunity",
        "registerSubtitle": "Enter your details to receive a unique registration ID.",
        "whatsappNumber": "WhatsApp number",
        "emailOptional": "Email (optional)",
        "countryResidence": "Country of residence",
        "opportunityTitle": "Opportunity title",
        "referenceNumber": "Reference number",
        "additionalInfo": "Additional information (optional)",
        "submitRegistration": "Submit registration",
        "submittingRegistration": "Submitting…",
        "registrationSuccess": "Your registration was submitted successfully",
        "registrationId": "Unique registration ID",
        "registrationStatusNote": "Initial status: New · Payment status: Pending Payment",
        "registrationSavedHint": "Keep this ID for tracking. The Visa Guide AF team will contact you on WhatsApp.",
        "trackInCart": "Track in Payments",
        "continueOnWhatsApp": "Continue on WhatsApp",
        "payTitle": "Pay Visa Guide AF service fee",
        "payExplain": "The Visa Guide AF service fee is separate from any employer or university fees. HesabPay online payment is not enabled yet and no payment is simulated; after registration, payment is coordinated via WhatsApp.",
        "payGoRegister": "Register & coordinate payment",
        "serviceFeeNote": "Visa Guide AF registration service fee",
        "feeSeparateNote": "This amount is only the Visa Guide AF registration service fee and is separate from any employer or university fee.",
        "officialWebsite": "Official website",
        "applicationLinkLabel": "Official application link",
        "showMore": "Show more",
        "showLess": "Show less",
        "publishedOn": "Published",
        "fundingStatus": "Funding",
        "employmentStatus": "Employment",
        "vacanciesLabel": "Vacancies",
        "categoryLabel": "Category",
        "institutionLabel": "University / Institution",
        "departmentLabel": "Department",
        "levelLabel": "Study level",
        "opportunityTypeLabel": "Opportunity type",
        "cityLabel": "City",
        "studyLocationLabel": "Study location",
        "sectionJobSummary": "Job summary",
        "sectionEmployment": "Employment details",
        "sectionAcademic": "Academic information",
        "sectionFunding": "Funding & benefits",
        "sectionApplication": "Application information",
        "sectionNotes": "Important notes",
        "sectionOrgInfo": "Organization information",
        "sectionFAQ": "Frequently asked questions",
        "sectionSimilar": "Similar scholarships",
        "sectionRelated": "Related fields",
        "sectionExtra": "Additional information",
        "sectionEligibility": "Eligibility criteria",
        "sectionSummary": "About the opportunity",
        "statusNew": "New",
        "statusPending": "Pending",
        "statusPendingPayment": "Pending Payment",
        "statusPaid": "Paid",
        "deadlinePassedNotice": "The deadline for this opportunity has passed.",
        "officialSource": "Official source",
        "lastVerified": "Last verified",
        "programDuration": "Program duration",
        "fundingTypeLabel": "Funding type",
        "tuitionCoverage": "Tuition coverage",
        "annualFunding": "Annual funding",
        "monthlyStipend": "Monthly stipend",
        "accommodation": "Accommodation",
        "travelExpenses": "Travel expenses",
        "healthInsurance": "Health insurance",
        "otherBenefits": "Other benefits & funding details",
        "degreeRequirements": "Degree requirements",
        "gpaRequirements": "GPA requirements",
        "languageRequirements": "Language requirements",
        "mediumOfInstruction": "Medium of instruction",
        "genderEligibility": "Gender eligibility",
        "nationalityEligibility": "Nationality eligibility",
        "eligibleCountries": "Eligible countries",
        "availablePrograms": "Available programs",
        "academicField": "Academic field",
        "contactEmailLabel": "Contact email",
        "whatsappContactLabel": "WhatsApp contact",
        "openingDateLabel": "Application opening date",
        "programStartLabel": "Program start date",
        "faqLabel": "Frequently asked questions",
        "similarLabel": "Similar scholarships",
        "relatedLabel": "Related fields",
        "experienceRequiredLabel": "Experience required",
        "educationRequiredLabel": "Education required",
        "salaryLabel": "Salary",
        "contractTypeLabel": "Contract type",
        "contractDurationLabel": "Contract duration",
        "probationLabel": "Probation period",
        "contractExtensionLabel": "Contract extension",
        "travelRequiredLabel": "Travel required",
        "nationalityLabel": "Nationality",
        "genderLabel": "Gender",
        "functionalAreaLabel": "Functional area",
        "announcementTypeLabel": "Announcement type",
        "jobReferenceLabel": "Job reference number",
        "organizationInfo": "Organization information",
        "jobLocationLabel": "Location",
        "lastDateLabel": "Application deadline",
        "applicationLinkUnavailable": "Official application link is not available",
        "registrationStepNote": "After registration, the Visa Guide AF team will contact you on WhatsApp.",
        "notSpecified": "Not specified",
        "sharedBy": "Published by Visa Guide AF",
        "noDeadlineLabel": "Deadline not announced",
        "selectFileHint": "Choose a PDF file",
        "officialSourceNote": "Refer to the official source for full details."
});


    Object.assign(STR.fa, {
        hesabpayNoteReady: 'پس از ثبت درخواست، می‌توانید فیس خدمات را به‌صورت آنلاین از طریق HesabPay پرداخت کنید. پرداخت شما فقط پس از تأیید رسمی HesabPay نهایی می‌شود.',
        payStarting: 'در حال اتصال به HesabPay…',
        payRedirectNote: 'در حال انتقال به درگاه امن HesabPay…',
        payStartError: 'اتصال به درگاه HesabPay ناموفق بود. لطفاً بعداً دوباره تلاش کنید.',
        paySubmitFirst: 'ابتدا فرم ثبت‌نام را تکمیل و درخواست را ارسال کنید.',
        payAlreadyPaid: 'این درخواست قبلاً پرداخت شده است.',
        payPendingConfirm: 'پرداخت در حال تأیید است. پس از تأیید رسمی HesabPay وضعیت به‌روزرسانی می‌شود.'
    });
    Object.assign(STR.ps, {
        hesabpayNoteReady: 'له غوښتنې ثبت وروسته، تاسو کولی شئ د خدماتو فیس د HesabPay له لارې آنلاین تادیه کړئ. ستاسو تادیه یوازې د HesabPay له رسمي تصدیق وروسته نهایي کیږي.',
        payStarting: 'HesabPay سره نښلول کیږي…',
        payRedirectNote: 'HesabPay خوندي دروازې ته لارښوونه کیږي…',
        payStartError: 'HesabPay دروازې سره نښلول ناکام شو. مهرباني وکړئ وروسته بیا هڅه وکړئ.',
        paySubmitFirst: 'لومړی د ثبت فورمه ډکه کړئ او غوښتنه واستوئ.',
        payAlreadyPaid: 'دا غوښتنه مخکې تادیه شوې ده.',
        payPendingConfirm: 'تادیه د تأیید په حال کې ده. د HesabPay له رسمي تصدیق وروسته به حالت تازه شي.'
    });
    Object.assign(STR.en, {
        hesabpayNoteReady: 'After submitting your application, you can pay the service fee online through HesabPay. Payment is confirmed only after official HesabPay verification.',
        payStarting: 'Connecting to HesabPay…',
        payRedirectNote: 'Redirecting to the secure HesabPay checkout…',
        payStartError: 'Could not connect to HesabPay. Please try again later.',
        paySubmitFirst: 'Please complete and submit the registration form first.',
        payAlreadyPaid: 'This application has already been paid.',
        payPendingConfirm: 'Payment is being confirmed. The status will update after official HesabPay verification.'
    });


    Object.assign(STR.fa, {
        manualPayTitle: 'روش‌های پرداخت مستقیم',
        manualPayNote: 'مبلغ فیس را به یکی از حساب‌های زیر انتقال دهید، سپس اطلاعات پرداخت و تصویر رسید را ثبت کنید تا پس از تأیید مدیر، وضعیت درخواست به «پرداخت‌شده» تغییر کند.',
        manualPayOpen: 'ثبت اطلاعات پرداخت و رسید',
        manualPaySuccess: 'اطلاعات پرداخت شما ثبت شد و در انتظار تأیید مدیر است.',
        manualPayCopy: 'کپی',
        manualPayCopied: 'کپی شد',
        manualPayMethodAfpay: 'حساب AfPay / حساب‌پی (قابل دریافت حواله بانکی)',
        manualPayMethodHesabpay: 'شماره حساب‌پی',
        manualPayMethodAtoma: 'حساب ATOMA / Momo',
        manualPayQrTitle: 'اسکن QR حساب‌پی',
        manualPayQrHint: 'برای پرداخت با اپلیکیشن حساب‌پی، کد QR را اسکن کنید.',
        manualPayModalTitle: 'ثبت اطلاعات پرداخت',
        manualPayModalLead: 'پس از انتقال مبلغ به یکی از حساب‌های بالا، اطلاعات پرداخت و تصویر رسید را وارد کنید.',
        manualPayMethodLabel: 'روش پرداخت',
        manualPayPayer: 'نام پرداخت‌کننده',
        manualPaySender: 'شماره حساب / والت فرستنده',
        manualPayTxRef: 'شماره تراکنش / رسید',
        manualPayNoteLabel: 'یادداشت (اختیاری)',
        manualPayProof: 'تصویر رسید (اختیاری - حداکثر ۵ مگابایت)',
        manualPaySubmit: 'ارسال اطلاعات پرداخت',
        manualPaySubmitting: 'در حال ارسال…',
        manualPayErr: 'لطفاً فیلدهای الزامی را کامل کنید.',
        manualPayErrFile: 'تصویر رسید باید JPG، PNG یا WebP و کمتر از ۵ مگابایت باشد.',
        manualPayPending: 'در انتظار تأیید پرداخت',
        manualPayGuideTitle: 'رهنمودهای پرداخت',
        manualPayGuideStep1: 'به نمایندگی یکی از شرکت‌ها مراجعه کنید و به نماینده حساب‌پی (HesabPay) یا اتوما پی (ATOMA) شمارهٔ زیر را بدهید تا مبلغ فیس را برای شما پرداخت نماید:',
        manualPayGuideStep2: 'یا از طریق بانک اقدام کنید: به د افغانستان بانک مراجعه کرده و شمارهٔ حساب بانکی ذکرشده در زیر را ارائه دهید.',
        manualPayGuideStep3: 'پس از پرداخت، تصویر رسید را نگه دارید و اطلاعات پرداخت را در همین بخش ثبت کنید تا تأیید شود.',
        manualPayGuideHesabpay: 'شماره حساب‌پی',
        manualPayGuideAtoma: 'شماره اتوما پی',
        manualPayGuideBank: 'شماره حساب بانکی / AfPay'
    });
    Object.assign(STR.ps, {
        manualPayTitle: 'د مستقیم تادیې لارې',
        manualPayNote: 'فیس مبلغ لاندې یوې حساب ته انتقال کړئ، بیا د تادیې معلومات او د رسید انځور ثبت کړئ ترڅو د مدیر له تصدیق وروسته د غوښتنې حالت «تادیه شوې» ته بدل شي.',
        manualPayOpen: 'د تادیې معلومات او رسید ثبت کړئ',
        manualPaySuccess: 'ستاسو د تادیې معلومات ثبت شول او د مدیر د تصدیق په تمه دي.',
        manualPayCopy: 'کاپي',
        manualPayCopied: 'کاپي شو',
        manualPayMethodAfpay: 'AfPay / حساب پی حساب (بانکي حواله مني)',
        manualPayMethodHesabpay: 'د حساب پی شمېره',
        manualPayMethodAtoma: 'ATOMA / Momo حساب',
        manualPayQrTitle: 'د حساب پی QR سکن',
        manualPayQrHint: 'د حساب پی اپلیکیشن سره د تادیې لپاره QR کوډ سکن کړئ.',
        manualPayModalTitle: 'د تادیې معلومات ثبت کړئ',
        manualPayModalLead: 'له مبلغ انتقال وروسته، د تادیې معلومات او د رسید انځور ولیکئ.',
        manualPayMethodLabel: 'د تادیې طریقه',
        manualPayPayer: 'د تادیې کوونکي نوم',
        manualPaySender: 'د لیږدونکي حساب / والټ شمېره',
        manualPayTxRef: 'د معاملې / رسید شمېره',
        manualPayNoteLabel: 'یادښت (اختیاري)',
        manualPayProof: 'د رسید انځور (اختیاري - تر ۵ MB)',
        manualPaySubmit: 'د تادیې معلومات واستوئ',
        manualPaySubmitting: 'لیږل کیږي…',
        manualPayErr: 'مهرباني وکړئ اړین ځایونه ډک کړئ.',
        manualPayErrFile: 'د رسید انځور باید JPG، PNG یا WebP او له ۵ MB کم وي.',
        manualPayPending: 'د تادیې د تصدیق په تمه',
        manualPayGuideTitle: 'د تادیې لارښوونې',
        manualPayGuideStep1: 'د یوې شرکت استازولۍ ته لاړ شئ او د حساب پی (HesabPay) یا اتوما پی (ATOMA) استازي ته لاندې شمېره ورکړئ څو د فیس مبلغ ستاسو لپاره تادیه کړي:',
        manualPayGuideStep2: 'یا د بانک له لارې اقدام وکړئ: د افغانستان بانک ته لاړ شئ او لاندې ذکر شوې بانکي حساب شمېره وښایاست.',
        manualPayGuideStep3: 'له تادیې وروسته، د رسید انځور وساتئ او د تادیې معلومات په همدې برخه کې ثبت کړئ څو تصدیق شي.',
        manualPayGuideHesabpay: 'د حساب پی شمېره',
        manualPayGuideAtoma: 'د اتوما پی شمېره',
        manualPayGuideBank: 'بانکي حساب / AfPay شمېره'
    });
    Object.assign(STR.en, {
        manualPayTitle: 'Direct payment methods',
        manualPayNote: 'Transfer the fee to one of the accounts below, then submit your payment details and receipt image. After admin verification, the application payment status changes to Paid.',
        manualPayOpen: 'Submit payment details & receipt',
        manualPaySuccess: 'Your payment details were submitted and are awaiting admin verification.',
        manualPayCopy: 'Copy',
        manualPayCopied: 'Copied',
        manualPayMethodAfpay: 'AfPay / HesabPay account (accepts bank transfers)',
        manualPayMethodHesabpay: 'HesabPay number',
        manualPayMethodAtoma: 'ATOMA / Momo account',
        manualPayQrTitle: 'HesabPay QR scan',
        manualPayQrHint: 'Scan the QR code with the HesabPay app to pay.',
        manualPayModalTitle: 'Submit payment details',
        manualPayModalLead: 'After transferring the amount to one of the accounts above, enter your payment details and upload the receipt image.',
        manualPayMethodLabel: 'Payment method',
        manualPayPayer: 'Payer name',
        manualPaySender: 'Sender account / wallet number',
        manualPayTxRef: 'Transaction / receipt number',
        manualPayNoteLabel: 'Note (optional)',
        manualPayProof: 'Receipt image (optional — max 5 MB)',
        manualPaySubmit: 'Submit payment details',
        manualPaySubmitting: 'Submitting…',
        manualPayErr: 'Please complete the required fields.',
        manualPayErrFile: 'Receipt image must be JPG, PNG or WebP under 5 MB.',
        manualPayPending: 'Awaiting payment verification',
        manualPayGuideTitle: 'Payment instructions',
        manualPayGuideStep1: 'Go to the representative office of one of the companies and give the following number to the HesabPay or ATOMA representative so they can pay the fee for you:',
        manualPayGuideStep2: 'Or pay through a bank: go to Da Afghanistan Bank and provide the bank account number shown below.',
        manualPayGuideStep3: 'After payment, keep the receipt and submit your payment details in this section for verification.',
        manualPayGuideHesabpay: 'HesabPay number',
        manualPayGuideAtoma: 'ATOMA number',
        manualPayGuideBank: 'Bank account / AfPay number'
    });

    Object.assign(STR.fa, {
        expandDetails: 'مشاهده جزئیات',
        collapseDetails: 'بستن جزئیات',
        permanentLink: 'لینک ثابت و دائمی',
        copyLink: 'کپی لینک',
        linkCopied: 'لینک به کلیپ‌بورد کپی شد',
        linkCopyFailed: 'کپی لینک ناموفق بود. لینک را دستی کاپی کنید.',
        openDetailPage: 'باز کردن صفحه',
        inlineDetailsTitle: 'همه معلومات',
        quickDetails: 'جزئیات کامل'
    });
    Object.assign(STR.ps, {
        expandDetails: 'تفصیلات وګورئ',
        collapseDetails: 'تفصیلات بند کړئ',
        permanentLink: 'ثابت او دایمي لینک',
        copyLink: 'لینک کاپي کړئ',
        linkCopied: 'لینک کلیپ بورډ ته کاپي شو',
        linkCopyFailed: 'د لینک کاپي ناکام شو. لینک لاسي کاپي کړئ.',
        openDetailPage: 'صفحه پرانیزئ',
        inlineDetailsTitle: 'ټول معلومات',
        quickDetails: 'بشپړ تفصیلات'
    });
    Object.assign(STR.en, {
        expandDetails: 'View details',
        collapseDetails: 'Hide details',
        permanentLink: 'Permanent public link',
        copyLink: 'Copy link',
        linkCopied: 'Link copied to clipboard',
        linkCopyFailed: 'Could not copy the link. Please copy it manually.',
        openDetailPage: 'Open page',
        inlineDetailsTitle: 'All details',
        quickDetails: 'Full details'
    });

    function safeStorageGet(key) {
        try { return window.localStorage.getItem(key); } catch (e) { return null; }
    }
    function safeStorageSet(key, value) {
        try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
    }
    function getLang() {
        var saved = safeStorageGet('vgaf-lang');
        var allowed = getPageLangs();
        if (allowed.indexOf(saved) !== -1) return saved;
        return allowed.indexOf(DEFAULT_LANG) !== -1 ? DEFAULT_LANG : allowed[0];
    }
    function getTheme() {
        return safeStorageGet('srs-theme') === 'dark' ? 'dark' : 'light';
    }
    function t(key) {
        var lang = getLang();
        var dict = STR[lang] || STR.fa;
        if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
        if (Object.prototype.hasOwnProperty.call(STR.en, key)) return STR.en[key];
        return key;
    }
    function pickLang(obj, lang) {
        if (obj == null) return '';
        if (typeof obj === 'string' || typeof obj === 'number') return String(obj);
        if (typeof obj !== 'object') return '';
        var order = [lang || getLang(), 'en', 'fa', 'ps'];
        for (var i = 0; i < order.length; i += 1) {
            var v = obj[order[i]];
            if (typeof v === 'string' && v.trim()) return v.trim();
        }
        var keys = Object.keys(obj);
        for (var j = 0; j < keys.length; j += 1) {
            if (typeof obj[keys[j]] === 'string' && obj[keys[j]].trim()) return obj[keys[j]].trim();
        }
        return '';
    }
    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
        });
    }
    function richText(value, lang) {
        var text = typeof value === 'string' ? value : pickLang(value, lang || getLang());
        var trimmed = String(text || '').trim();
        if (!trimmed) return '<p class="vgaf-empty-value">' + esc(t('noContent')) + '</p>';
        var parts = trimmed.replace(/\r\n?/g, '\n').split(/\n\s*\n+/).map(function (part) {
            return '<p>' + esc(part.trim()).replace(/\n/g, '<br>') + '</p>';
        }).filter(Boolean);
        return parts.join('');
    }

    var ICON_PATHS = {
        globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/>',
        moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
        'layout-grid': '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
        layers: '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',
        house: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>',
        user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',
        wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
        'shopping-cart': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h2l2.6 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L19 7H5"/>',
        plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.4-.1.8.3 1L9 12l-3 3-2.5-.5c-.4-.1-.8.1-1 .5l-.2.4c-.1.4 0 .8.4 1L6 18l1.6 3.3c.2.4.6.5 1 .4l.4-.2c.4-.2.6-.6.5-1L9 18l3-3 4.3 5.3c.2.3.6.5 1 .3l.5-.3c.4-.2.6-.6.5-1.1Z"/>',
        'graduation-cap': '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/>',
        briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
        code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
        'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
        'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
        'chevron-down': '<path d="m6 9 6 6 6-6"/>',
        'chevron-left': '<path d="m15 18-6-6 6-6"/>',
        'chevron-right': '<path d="m9 18 6-6-6-6"/>',
        x: '<path d="M18 6 6 18M6 6l12 12"/>',
        search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
        'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/>',
        'alert-circle': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
        info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
        'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
        clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
        banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
        'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
        'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        minus: '<path d="M5 12h14"/>',
        trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
        phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.1 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
        mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
        flag: '<path d="M4 22V4M4 4c4-2 8 2 12 0v10c-4 2-8-2-12 0"/>',
        send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
        sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/>',
        refresh: '<path d="M3 12a9 9 0 0 1 15.3-6.4L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.3 6.4L3 16"/><path d="M3 21v-5h5"/>',
        folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
        download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
        'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
        'file-check': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M9 15l2 2 4-4"/>',
        'badge-check': '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
        link: '<path d="M10 13a5 5 0 0 0 7.1.1l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1-.1l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/>',
        copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
        share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
        'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>'
    };
    function icon(name, size) {
        var path = ICON_PATHS[name] || ICON_PATHS.info;
        var px = Number(size) > 0 ? Number(size) : 20;
        return '<svg class="vgaf-icon" xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + path + '</svg>';
    }
    function waIcon() {
        return '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';
    }

    /* ---------------------------- Supabase RPC ---------------------------- */
    async function rpc(name, args) {
        if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error(t('errNetwork'));
        var response;
        try {
            response = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + encodeURIComponent(name), {
                method: 'POST',
                headers: {
                    apikey: SUPABASE_KEY,
                    Authorization: 'Bearer ' + SUPABASE_KEY,
                    'Content-Type': 'application/json',
                    Accept: 'application/json'
                },
                body: JSON.stringify(args || {})
            });
        } catch (e) {
            var netErr = new Error(t('errNetwork'));
            netErr.status = 0;
            throw netErr;
        }
        var text = await response.text().catch(function () { return ''; });
        var payload = null;
        if (text) { try { payload = JSON.parse(text); } catch (e) { payload = null; } }
        if (!response.ok) {
            var err = new Error((payload && (payload.message || payload.error_description || payload.error)) || t('errGeneric'));
            err.status = response.status;
            throw err;
        }
        if (payload && typeof payload === 'object' && payload.ok === false && typeof payload.status === 'number') {
            var appErr = new Error(payload.error || t('errGeneric'));
            appErr.status = payload.status;
            appErr.details = payload.details || null;
            throw appErr;
        }
        return payload || {};
    }

    async function edgeFunction(name, body, method) {
        if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error(t('errNetwork'));
        var opts = {
            method: method || 'POST',
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: 'Bearer ' + SUPABASE_KEY,
                Accept: 'application/json'
            }
        };
        if (body != null) {
            opts.headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(body);
        }
        var response;
        try { response = await fetch(SUPABASE_URL + '/functions/v1/' + name, opts); }
        catch (e) { var netErr = new Error(t('errNetwork')); netErr.status = 0; throw netErr; }
        var text = await response.text().catch(function () { return ''; });
        var payload = null;
        if (text) { try { payload = JSON.parse(text); } catch (e) { payload = null; } }
        if (!response.ok || (payload && payload.ok === false)) {
            var err = new Error((payload && (payload.error || payload.message)) || t('errGeneric'));
            err.status = response.status;
            err.details = payload || null;
            throw err;
        }
        return payload || {};
    }
    function hesabpayStatus() {
        return edgeFunction('hesabpay/status', null, 'GET');
    }
    function hesabpayStart(application, phone) {
        return edgeFunction('hesabpay/create', {
            application_id: Number(application && application.id),
            reference: String(application && application.reference || ''),
            phone: String(phone || '')
        });
    }
    function hesabpayVerify(reference, phone) {
        return edgeFunction('hesabpay/verify', { reference: String(reference || ''), phone: String(phone || '') });
    }
    function hesabpayManualSubmit(payload) {
        return edgeFunction('hesabpay/manual-payment', payload || {});
    }
    function manualPaymentGuideHtml(acc) {
        function ref(label, value) {
            if (!value) return '';
            return '<span class="vgaf-pay-guide-ref"><span class="vgaf-pay-guide-ref-label">' + esc(label) + '</span><strong class="vgaf-pay-guide-ref-number" dir="ltr">' + esc(value) + '</strong></span>';
        }
        var repRefs = ref(t('manualPayGuideHesabpay'), acc.hesabpay_number) + ref(t('manualPayGuideAtoma'), acc.atoma_account);
        var bankRef = ref(t('manualPayGuideBank'), acc.afpay_account);
        return '<div class="vgaf-payment-guide">' +
            '<div class="vgaf-payment-guide-head">' + icon('info', 16) + '<strong>' + esc(t('manualPayGuideTitle')) + '</strong></div>' +
            '<ol class="vgaf-payment-guide-list">' +
                '<li><span>' + esc(t('manualPayGuideStep1')) + '</span>' + (repRefs ? '<div class="vgaf-pay-guide-refs">' + repRefs + '</div>' : '') + '</li>' +
                '<li><span>' + esc(t('manualPayGuideStep2')) + '</span>' + (bankRef ? '<div class="vgaf-pay-guide-refs">' + bankRef + '</div>' : '') + '</li>' +
                '<li><span>' + esc(t('manualPayGuideStep3')) + '</span></li>' +
            '</ol>' +
        '</div>';
    }
    function manualAccountsHtml() {
        var hb = (currentSettings && currentSettings.hesabpay) || {};
        if (hb.enabled !== true) return '';
        var acc = hb.accounts && typeof hb.accounts === 'object' ? hb.accounts : {};
        var cards = [];
        if (acc.afpay_account) {
            cards.push('<div class="vgaf-pay-card">' +
                '<div class="vgaf-pay-card-top"><span class="vgaf-pay-card-brand"><span class="vgaf-pay-card-chip" aria-hidden="true"></span><span>AfPay</span></span><span class="vgaf-pay-card-type">' + esc(getLang() !== 'en' ? 'کارت بانکی' : 'Bank Card') + '</span></div>' +
                '<span class="vgaf-pay-card-label">' + esc(t('manualPayMethodAfpay')) + '</span>' +
                '<strong class="vgaf-pay-card-number" dir="ltr">' + esc(acc.afpay_account) + '</strong>' +
                '<div class="vgaf-pay-card-bottom"><span class="vgaf-pay-card-note">' + icon('check-circle', 13) + '<span>' + esc(getLang() !== 'en' ? 'قابل دریافت حواله بانکی' : 'Accepts bank transfers') + '</span></span>' +
                    '<button type="button" class="vgaf-pay-copy is-on-red" data-pay-copy="' + esc(acc.afpay_account) + '">' + esc(t('manualPayCopy')) + '</button></div>' +
            '</div>');
        }
        function walletCard(logo, logoAlt, label, value, extraClass) {
            if (!value) return '';
            return '<div class="vgaf-pay-wallet' + (extraClass ? ' ' + extraClass : '') + '">' +
                '<span class="vgaf-pay-wallet-logo"><img src="' + esc(logo) + '" alt="' + esc(logoAlt) + '"></span>' +
                '<div class="vgaf-pay-wallet-info"><span class="vgaf-pay-wallet-label">' + esc(label) + '</span><strong class="vgaf-pay-wallet-number" dir="ltr">' + esc(value) + '</strong></div>' +
                '<button type="button" class="vgaf-pay-copy" data-pay-copy="' + esc(value) + '">' + esc(t('manualPayCopy')) + '</button>' +
            '</div>';
        }
        if (acc.hesabpay_number) cards.push(walletCard('/images/hesabpay.png', 'HesabPay', t('manualPayMethodHesabpay'), acc.hesabpay_number, 'is-hesabpay'));
        if (acc.atoma_account) cards.push(walletCard('/images/atoma-logo.png', 'ATOMA', t('manualPayMethodAtoma'), acc.atoma_account, 'is-atoma'));
        var qr = acc.qr_image_url ? '<div class="vgaf-pay-qr-wrap"><a class="vgaf-pay-qr" href="' + esc(acc.qr_image_url) + '" target="_blank" rel="noopener" title="' + esc(t('manualPayQrTitle')) + '"><img src="' + esc(acc.qr_image_url) + '" alt="' + esc(t('manualPayQrTitle')) + '" loading="lazy"></a><div class="vgaf-pay-qr-copy"><strong>' + esc(t('manualPayQrTitle')) + '</strong><span>' + esc(t('manualPayQrHint')) + '</span></div></div>' : '';
        return '<div class="vgaf-manual-pay">' +
            '<div class="vgaf-manual-pay-head"><span class="vgaf-manual-pay-icon">' + icon('wallet', 19) + '</span><h3>' + esc(t('manualPayTitle')) + '</h3></div>' +
            '<p class="vgaf-manual-pay-note">' + esc(t('manualPayNote')) + '</p>' +
            manualPaymentGuideHtml(acc) +
            '<div class="vgaf-pay-cards">' + cards.filter(Boolean).join('') + '</div>' +
            qr +
            (hb.instructions && String(hb.instructions).trim() ? '<div class="vgaf-manual-pay-extra">' + icon('info', 15) + '<span>' + esc(hb.instructions) + '</span></div>' : '') +
        '</div>';
    }

    function mergeSettings(raw) {
        var base = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
        if (!raw || typeof raw !== 'object') return base;
        var w = raw.website && typeof raw.website === 'object' ? raw.website : {};
        Object.keys(w).forEach(function (k) {
            if (k === 'fees' && w.fees && typeof w.fees === 'object') {
                base.website.fees = Object.assign({}, base.website.fees, w.fees);
            } else if (w[k] != null) {
                base.website[k] = w[k];
            }
        });
        var p = raw.hesabpay && typeof raw.hesabpay === 'object' ? raw.hesabpay : {};
        Object.keys(p).forEach(function (k) { if (p[k] != null) base.hesabpay[k] = p[k]; });
        base.hesabpay.enabled = p.enabled === true || p.enabled === 'true';
        base.hesabpay.integration_ready = p.integration_ready === true || p.integration_ready === 'true';
        return base;
    }

    var currentSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    var settingsPromise = null;
    function getSettings(force) {
        if (!settingsPromise || force) {
            settingsPromise = rpc('public_settings', {}).then(function (data) {
                currentSettings = mergeSettings(data);
                window.dispatchEvent(new CustomEvent('vgaf:settings', { detail: currentSettings }));
                return currentSettings;
            }).catch(function () {
                return currentSettings;
            });
        }
        return settingsPromise;
    }

    function defaultWaLink() {
        var link = currentSettings && currentSettings.website && currentSettings.website.whatsapp_link;
        return link || 'https://wa.me/93792665622';
    }
    function waLink(serviceName) {
        var link = defaultWaLink();
        var msg = serviceName
            ? 'Hello VISA GUIDE AF, I am interested in this service: ' + serviceName + '. Please provide more information.'
            : 'Hello VISA GUIDE AF, I would like more information.';
        var sep = link.indexOf('?') === -1 ? '?' : '&';
        return link + sep + 'text=' + encodeURIComponent(msg);
    }
    function opportunityReference(item) {
        var d = item && item.data ? item.data : {};
        var keys = ['reference_number', 'reference_id', 'opportunity_id', 'opportunity_reference'];
        for (var i = 0; i < keys.length; i += 1) {
            var v = d[keys[i]];
            if (v != null && String(v).trim()) return String(v).trim();
        }
        return '';
    }
    function opportunityTitle(item, lang) {
        var d = item && item.data ? item.data : {};
        return pickLang(d.title, lang || getLang()) || pickLang(d.country_name, lang || getLang()) || (item && item.kind === 'job' ? t('job') : t('scholarship'));
    }
    function waOpportunityLink(item) {
        var lang = getLang();
        var title = opportunityTitle(item, lang);
        var ref = opportunityReference(item);
        var type = item && item.kind === 'job' ? t('job') : t('scholarship');
        var template = (currentSettings && currentSettings.website && currentSettings.website.whatsapp_message_template) || '';
        var msg = String(template || '').trim();
        if (msg) {
            msg = msg.replace(/\{title\}/g, title).replace(/\{reference\}/g, ref || 'N/A').replace(/\{type\}/g, type);
        } else {
            msg = lang === 'en'
                ? 'Hello VISA GUIDE AF, I am interested in ' + title + (ref ? ' (Reference: ' + ref + ')' : '') + '. Please provide more information.'
                : 'سلام ویزا گاید اف، من به ' + title + (ref ? ' (مرجع: ' + ref + ')' : '') + ' علاقه‌مند هستم. لطفاً معلومات بیشتر بدهید.';
        }
        var link = defaultWaLink();
        var sep = link.indexOf('?') === -1 ? '?' : '&';
        return link + sep + 'text=' + encodeURIComponent(msg);
    }
    function isNA(value) {
        if (value == null) return true;
        if (typeof value === 'object') {
            if (Array.isArray(value)) return value.length === 0;
            var vals = Object.keys(value).map(function (k) { return value[k]; }).filter(function (v) { return typeof v === 'string' && v.trim(); });
            return vals.length === 0;
        }
        var s = String(value).trim().toLowerCase();
        return !s || s === 'n/a' || s === 'na' || s === 'none' || s === 'null' || s === '—' || s === '-';
    }
    function visaFees(data) {
        data = data || {};
        var out = [];
        var indRaw = data.fee_individual;
        var famRaw = data.fee_family;
        var legacy = data.fee != null && data.fee !== '' ? Number(data.fee) : NaN;
        var ind = indRaw != null && indRaw !== '' ? Number(indRaw) : NaN;
        var fam = famRaw != null && famRaw !== '' ? Number(famRaw) : NaN;
        var hasInd = Number.isFinite(ind) && ind >= 0;
        var hasFam = Number.isFinite(fam) && fam >= 0;
        if (!hasInd && !hasFam) {
            if (Number.isFinite(legacy) && legacy > 0) {
                if (data.fee_type === 'family') { fam = legacy; hasFam = true; }
                else { ind = legacy; hasInd = true; }
            }
        } else {
            if (!hasInd && data.fee_type === 'individual' && Number.isFinite(legacy) && legacy > 0) { ind = legacy; hasInd = true; }
            if (!hasFam && data.fee_type === 'family' && Number.isFinite(legacy) && legacy > 0) { fam = legacy; hasFam = true; }
        }
        if (hasInd && ind > 0) out.push({ type: 'individual', labelKey: 'visaFeeIndividual', shortKey: 'visaIndividual', amount: ind, icon: 'user' });
        if (hasFam && fam > 0) out.push({ type: 'family', labelKey: 'visaFeeFamily', shortKey: 'visaFamily', amount: fam, icon: 'users' });
        return out;
    }
    function visaSpecialOptions(data) {
        data = data || {};
        var source = Array.isArray(data.special_options) && data.special_options.length
            ? data.special_options
            : (Array.isArray(data.custom_fields) ? data.custom_fields : []);
        var out = [];
        source.forEach(function (item) {
            if (!item || typeof item !== 'object') return;
            var label = String(item.label || item.title || '').trim();
            var value = item.value == null ? '' : String(item.value).trim();
            if (isNA(value)) value = '';
            var options = item.options == null ? '' : String(item.options).trim();
            if (isNA(options)) options = '';
            if (!label && !value) return;
            out.push({
                label: label,
                value: value,
                options: options,
                icon: String(item.icon || 'sparkles').trim() || 'sparkles'
            });
        });
        return out;
    }
    function statusLabel(status) {
        var map = {
            new: 'statusNew', pending: 'statusPending', pending_payment: 'statusPendingPayment', paid: 'statusPaid',
            under_review: 'statusUnderReview', approved: 'statusApproved', rejected: 'statusRejected', completed: 'statusCompleted',
            payment_pending: 'paymentPending', payment_paid: 'paymentPaid', payment_failed: 'paymentFailed', payment_refunded: 'paymentRefunded'
        };
        var key = map[status];
        return key && key !== status ? t(key) : String(status || '');
    }
    function currencyWord() {
        return t('currencyAfn');
    }
    function formatMoney(amount, currency) {
        var n = Number(amount);
        if (!Number.isFinite(n)) n = 0;
        var formatted = n.toLocaleString('en-US', { maximumFractionDigits: 2 });
        var cur = currency || (currentSettings.website.default_currency || 'AFN');
        if (String(cur).toUpperCase() === 'AFN') return formatted + ' ' + currencyWord();
        return formatted + ' ' + cur;
    }
    function formatDate(value) {
        if (!value) return '';
        var date = new Date(String(value).length === 10 ? value + 'T00:00:00Z' : value);
        if (Number.isNaN(date.getTime())) return String(value);
        try {
            var lang = getLang();
            var locale = lang === 'en' ? 'en-GB' : (lang === 'ps' ? 'ps-AF' : 'fa-AF');
            return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
        } catch (e) {
            return date.toLocaleDateString();
        }
    }
    function isExpired(dateStr) {
        if (!dateStr) return false;
        var d = new Date(String(dateStr).length === 10 ? dateStr + 'T23:59:59Z' : dateStr);
        if (Number.isNaN(d.getTime())) return false;
        return d.getTime() < Date.now();
    }
    function levelLabel(level) {
        var map = {
            high_school: 'levelHighSchool', diploma: 'levelDiploma', bachelor: 'levelBachelor', master: 'levelMaster', phd: 'levelPhD', postdoctoral: 'levelPostdoc', other: 'levelOther'
        };
        return t(map[level] || 'levelOther');
    }
    function softwareCategoryLabel(cat) {
        var map = {
            website: 'swWebsite', android: 'swAndroid', ios: 'swIos', webapp: 'swWebApp',
            uiux: 'swUiUx', custom: 'swCustom', backend: 'swBackend', consultation: 'swConsulting'
        };
        return t(map[cat] || 'catSoftware');
    }

    /* ------------------------------- Cart -------------------------------- */
    var CART_KEY = 'vgaf_cart_v1';
    var MY_APPS_KEY = 'vgaf_my_apps_v1';
    function readCart() {
        try {
            var raw = safeStorageGet(CART_KEY);
            var arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr.filter(function (i) { return i && i.service_id && i.service_type; }) : [];
        } catch (e) { return []; }
    }
    function saveCart(items) {
        safeStorageSet(CART_KEY, JSON.stringify(items));
        window.dispatchEvent(new CustomEvent('vgaf:cartchange'));
        updateCartBadge();
    }
    function cartCount() {
        return readCart().reduce(function (sum, item) { return sum + (Number(item.quantity) || 1); }, 0);
    }
    function cartTotal() {
        return readCart().reduce(function (sum, item) {
            var qty = Number(item.quantity) || 1;
            var price = Number(item.price) || 0;
            return sum + price * qty;
        }, 0);
    }
    function addToCart(item, opts) {
        opts = opts || {};
        if (!item || item.id == null) return false;
        var kind = item.kind;
        var data = item.data || {};
        var price = 0;
        var rawFee = data.fee != null ? data.fee : data.price;
        if ((rawFee == null || rawFee === '') && kind === 'visa') {
            var visaFeeRows = visaFees(data);
            if (visaFeeRows.length) rawFee = visaFeeRows[0].amount;
        }
        if (rawFee != null && rawFee !== '' && Number.isFinite(Number(rawFee))) price = Math.max(0, Number(rawFee));
        if (kind === 'job' && price <= 0) {
            toast(t('noFeeConfigured'), 'error');
            return false;
        }
        var title = (data.title && typeof data.title === 'object' && Object.keys(data.title).length) ? data.title : (data.country_name || {});
        var currency = data.currency || (currentSettings.website.default_currency || 'AFN');
        var key = kind + ':' + item.id + ':' + (data.fee_type || '');
        var items = readCart();
        var existing = items.find(function (x) { return x.key === key; });
        if (existing) existing.quantity = Math.min(99, (Number(existing.quantity) || 1) + 1);
        else {
            items.push({
                key: key,
                service_type: kind,
                service_id: Number(item.id),
                title: title,
                price: price,
                currency: currency,
                quantity: opts.quantity || 1,
                meta: {
                    country_code: data.country_code || '',
                    country_name: data.country_name || {},
                    organization: data.organization || '',
                    fee_type: data.fee_type || '',
                    level: data.level || '',
                    category: data.category || ''
                }
            });
        }
        saveCart(items);
        toast(t('addedToCart'), 'success');
        return true;
    }
    function removeFromCart(key) {
        saveCart(readCart().filter(function (i) { return i.key !== key; }));
    }
    function setQuantity(key, qty) {
        var items = readCart();
        var target = items.find(function (i) { return i.key === key; });
        if (!target) return;
        target.quantity = Math.max(1, Math.min(99, Number(qty) || 1));
        saveCart(items);
    }
    function clearCart() { saveCart([]); }
    function readMyApps() {
        try {
            var raw = safeStorageGet(MY_APPS_KEY);
            var arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch (e) { return []; }
    }
    function rememberApplication(ref, phone) {
        var list = readMyApps().filter(function (i) { return i && i.reference !== ref; });
        list.unshift({ reference: ref, phone: phone, at: Date.now() });
        safeStorageSet(MY_APPS_KEY, JSON.stringify(list.slice(0, 10)));
    }

    /* -------------------------- UI chrome helpers ------------------------ */
    var toastRoot = null;
    function toast(message, type) {
        if (!toastRoot) {
            toastRoot = document.createElement('div');
            toastRoot.className = 'vgaf-toast-root';
            toastRoot.setAttribute('role', 'status');
            toastRoot.setAttribute('aria-live', 'polite');
            document.body.appendChild(toastRoot);
        }
        var el = document.createElement('div');
        el.className = 'vgaf-toast' + (type ? ' is-' + type : '');
        el.textContent = message;
        toastRoot.appendChild(el);
        setTimeout(function () {
            if (el.parentNode) el.parentNode.removeChild(el);
        }, type === 'error' ? 5000 : 3000);
    }

    function applyDocumentLanguage() {
        var lang = getLang();
        document.documentElement.lang = lang === 'en' ? 'en' : lang;
        document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
        return lang;
    }
    function applyTheme(theme) {
        var value = theme === 'dark' ? 'dark' : 'light';
        safeStorageSet('srs-theme', value);
        document.body.classList.toggle('dark-mode', value === 'dark');
        document.body.classList.toggle('light-mode', value !== 'dark');
        var btn = document.querySelector('[data-vgaf-theme-toggle]');
        if (btn) {
            btn.innerHTML = icon(value === 'dark' ? 'sun' : 'moon', 18) + '<span>' + esc(t(value === 'dark' ? 'themeLight' : 'themeDark')) + '</span>';
            btn.setAttribute('aria-label', t(value === 'dark' ? 'themeLight' : 'themeDark'));
            btn.setAttribute('title', t(value === 'dark' ? 'themeLight' : 'themeDark'));
        }
        window.dispatchEvent(new CustomEvent('vgaf:themechange', { detail: value }));
    }
    function applyI18n(root) {
        var scope = root || document;
        scope.querySelectorAll('[data-i18n]').forEach(function (el) {
            el.textContent = t(el.getAttribute('data-i18n'));
        });
        scope.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
            el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
        });
        scope.querySelectorAll('[data-i18n-title]').forEach(function (el) {
            el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
            el.setAttribute('aria-label', t(el.getAttribute('data-i18n-title')));
        });
    }
    function mountControls() {
        var host = document.getElementById('appTopControls');
        if (!host) return;
        var lang = getLang();
        var theme = getTheme();
        host.className = 'vgaf-controls';
        host.innerHTML =
            '<div class="vgaf-lang-wrap" data-vgaf-lang-wrap>' +
                '<button type="button" class="vgaf-control-btn" data-vgaf-lang-toggle aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(t('selectLanguage')) + '">' +
                    icon('globe', 18) + '<span>' + esc(lang === 'en' ? 'English' : (lang === 'ps' ? 'پښتو' : 'فارسی')) + '</span>' +
                '</button>' +
                '<div class="vgaf-lang-menu" role="listbox" aria-label="' + esc(t('selectLanguage')) + '">' +
                    getPageLangs().map(function (code) {
                        var label = code === 'en' ? 'English' : (code === 'ps' ? 'پښتو' : 'فارسی');
                        return '<button type="button" role="option" class="vgaf-lang-option' + (code === lang ? ' active' : '') + '" data-vgaf-lang="' + code + '" aria-selected="' + (code === lang ? 'true' : 'false') + '">' +
                            '<span>' + label + '</span><span class="vgaf-lang-check">' + icon('check', 15) + '</span></button>';
                    }).join('') +
                '</div>' +
            '</div>' +
            '<button type="button" class="vgaf-control-btn" data-vgaf-theme-toggle aria-label="' + esc(t(theme === 'dark' ? 'themeLight' : 'themeDark')) + '">' +
                icon(theme === 'dark' ? 'sun' : 'moon', 18) + '<span>' + esc(t(theme === 'dark' ? 'themeLight' : 'themeDark')) + '</span>' +
            '</button>';
        if (!host.dataset.bound) {
            host.dataset.bound = '1';
            host.addEventListener('click', function (event) {
                var langToggle = event.target.closest('[data-vgaf-lang-toggle]');
                if (langToggle) {
                    var wrap = host.querySelector('[data-vgaf-lang-wrap]');
                    var open = !wrap.classList.contains('open');
                    wrap.classList.toggle('open', open);
                    langToggle.setAttribute('aria-expanded', String(open));
                    event.stopPropagation();
                    return;
                }
                var langOpt = event.target.closest('[data-vgaf-lang]');
                if (langOpt) {
                    setLang(langOpt.getAttribute('data-vgaf-lang'));
                    var wrap2 = host.querySelector('[data-vgaf-lang-wrap]');
                    if (wrap2) wrap2.classList.remove('open');
                    return;
                }
                if (event.target.closest('[data-vgaf-theme-toggle]')) {
                    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
                }
            });
            document.addEventListener('click', function (event) {
                if (!event.target.closest('[data-vgaf-lang-wrap]')) {
                    var wrap = host.querySelector('[data-vgaf-lang-wrap]');
                    if (wrap) wrap.classList.remove('open');
                }
            });
        }
    }
    function setLang(lang) {
        var allowed = getPageLangs();
        if (allowed.indexOf(lang) === -1) lang = allowed.indexOf(DEFAULT_LANG) !== -1 ? DEFAULT_LANG : allowed[0];
        safeStorageSet('vgaf-lang', lang);
        if (document.body && document.body.dataset.vgafApp === '1') {
            applyDocumentLanguage();
            mountControls();
            applyI18n();
            mountBottomNav(true);
            updateCartBadge();
            window.dispatchEvent(new CustomEvent('vgaf:langchange', { detail: { lang: lang } }));
        } else {
            mountBottomNav(true);
        }
    }

    function cleanPathname(pathname) {
        var p = String(pathname || '/');
        p = p.replace(/\/index(?:\.html)?$/i, '/');
        p = p.replace(/\.html$/i, '');
        if (p === '/index') p = '/';
        return p || '/';
    }
    function navItemsHtml(lang) {
        var path = cleanPathname(window.location.pathname).replace(/\/$/, '') || '/';
        function activeFor(href) {
            var target = cleanPathname(href).replace(/\/$/, '') || '/';
            if (target === '/') return path === '/';
            return path === target || path.endsWith(target);
        }
        var labels = {
            more: t('navMore'), categories: t('navCategories'), home: t('navHome'), rep: t('navRep'), ai: t('navAi')
        };
        return (
            '<a class="vgaf-nav-item' + (activeFor('/more') ? ' active' : '') + '" href="/more">' +
                '<span class="vgaf-nav-icon">' + icon('layout-grid', 21) + '</span><span class="vgaf-nav-label">' + esc(labels.more) + '</span>' +
            '</a>' +
            '<a class="vgaf-nav-item' + (activeFor('/categories') ? ' active' : '') + '" href="/categories">' +
                '<span class="vgaf-nav-icon">' + icon('layers', 21) + '</span><span class="vgaf-nav-label">' + esc(labels.categories) + '</span>' +
            '</a>' +
            '<a class="vgaf-nav-item vgaf-nav-home' + (activeFor('/') ? ' active' : '') + '" href="/" aria-label="' + esc(labels.home) + '">' +
                '<span class="vgaf-home-orb">' + icon('house', 24) + '</span><span class="vgaf-nav-label">' + esc(labels.home) + '</span>' +
            '</a>' +
            '<a class="vgaf-nav-item' + (activeFor('/agents') ? ' active' : '') + '" href="/agents">' +
                '<span class="vgaf-nav-icon">' + icon('user', 21) + '</span><span class="vgaf-nav-label">' + esc(labels.rep) + '</span>' +
            '</a>' +
            '<a class="vgaf-nav-item' + (activeFor('/ai') ? ' active' : '') + '" href="/ai">' +
                '<span class="vgaf-nav-icon">' + icon('sparkles', 21) + '</span><span class="vgaf-nav-label">' + esc(labels.ai) + '</span>' +
            '</a>'
        );
    }

    function moreSheetHtml() {
        var links = [
            { href: '/about', icon: 'shield', key: 'moreAbout' },
            { href: '/contact', icon: 'phone', key: 'moreContact' },
            { href: '/faq', icon: 'info', key: 'moreFaq' },
            { href: '/guide', icon: 'book-open', key: 'moreGuide' },
            { href: '/cart', icon: 'wallet', key: 'navPayments' }
        ];
        var settings = currentSettings.website || {};
        var wa = defaultWaLink();
        return (
            '<div class="vgaf-more-head"><div><h2>' + esc(t('moreTitle')) + '</h2><p>' + esc(t('moreSubtitle')) + '</p></div>' +
            '<button type="button" class="vgaf-more-close" data-vgaf-more-close aria-label="' + esc(t('close')) + '">' + icon('x', 19) + '</button></div>' +
            '<div class="vgaf-more-grid">' +
            links.map(function (l) {
                var label = l.key === 'news' ? (getLang() === 'en' ? 'News' : (getLang() === 'ps' ? 'خبرونه' : 'اخبار')) : t(l.key);
                return '<a class="vgaf-more-link" href="' + l.href + '"><span class="vgaf-more-icon">' + icon(l.icon, 19) + '</span><span>' + esc(label) + '</span></a>';
            }).join('') +
            '</div>' +
            '<div class="vgaf-more-contact">' +
                '<a href="' + esc(wa) + '" target="_blank" rel="noopener">' + waIcon() + '<span>' + esc(settings.whatsapp_number || '0792665622') + '</span></a>' +
                '<a href="mailto:' + esc(settings.contact_email || 'visa.guide.af.123@gmail.com') + '">' + icon('mail', 17) + '<span>' + esc(settings.contact_email || 'visa.guide.af.123@gmail.com') + '</span></a>' +
            '</div>'
        );
    }

    var navBound = false;
    function mountBottomNav(force) {
        var existing = document.querySelector('.bottom-nav-shell, .vgaf-bottom-nav-shell');
        if (existing) {
            if (document.body.dataset.vgafApp !== '1') return; // legacy index has its own nav
            existing.innerHTML = '<div class="bottom-nav vgaf-bottom-nav" id="vgafBottomNav">' + navItemsHtml(getLang()) + '</div>';
            existing.classList.add('vgaf-bottom-nav-shell');
            document.body.classList.add('vgaf-has-bottom-nav');
        } else {
            var shell = document.createElement('nav');
            shell.className = 'vgaf-bottom-nav-shell';
            shell.setAttribute('aria-label', 'Primary navigation');
            shell.innerHTML = '<div class="vgaf-bottom-nav" id="vgafBottomNav">' + navItemsHtml(getLang()) + '</div>';
            document.body.appendChild(shell);
            document.body.classList.add('vgaf-has-bottom-nav');
        }
        updateCartBadge();
    }
    function openMoreSheet() {
        var sheet = document.getElementById('vgafMoreSheet');
        var backdrop = document.getElementById('vgafMoreBackdrop');
        if (!sheet) return;
        sheet.classList.add('open');
        if (backdrop) backdrop.classList.add('open');
        sheet.setAttribute('aria-hidden', 'false');
        var btn = document.querySelector('[data-vgaf-more-open]');
        if (btn) btn.setAttribute('aria-expanded', 'true');
    }
    function closeMoreSheet() {
        var sheet = document.getElementById('vgafMoreSheet');
        var backdrop = document.getElementById('vgafMoreBackdrop');
        if (!sheet) return;
        sheet.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
        sheet.setAttribute('aria-hidden', 'true');
        var btn = document.querySelector('[data-vgaf-more-open]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
    }
    function toggleMoreSheet() {
        var sheet = document.getElementById('vgafMoreSheet');
        if (sheet && sheet.classList.contains('open')) closeMoreSheet();
        else openMoreSheet();
    }
    function updateCartBadge() {
        var count = cartCount();
        document.querySelectorAll('[data-vgaf-cart-badge]').forEach(function (el) {
            el.textContent = String(count);
            el.hidden = count <= 0;
        });
    }
    window.addEventListener('vgaf:cartchange', updateCartBadge);
    window.addEventListener('storage', function (event) {
        if (event.key === CART_KEY) updateCartBadge();
    });

    /* ---------------------- Copy, links & inline expand ------------------ */
    function fallbackCopy(value, done, fail) {
        var ok = false;
        try {
            var ta = document.createElement('textarea');
            ta.value = value;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '0';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            ok = document.execCommand('copy');
            ta.remove();
        } catch (e) { ok = false; }
        if (ok) { if (done) done(); return true; }
        if (fail) fail();
        return false;
    }
    function copyText(value) {
        var text = String(value == null ? '' : value);
        return new Promise(function (resolve) {
            function ok() { resolve(true); }
            function bad() { resolve(false); }
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(ok).catch(function () { fallbackCopy(text, ok, bad); });
                } else fallbackCopy(text, ok, bad);
            } catch (e) { fallbackCopy(text, ok, bad); }
        });
    }
    document.addEventListener('click', function (event) {
        var btn = event.target && event.target.closest ? event.target.closest('[data-pay-copy]') : null;
        if (!btn) return;
        var value = btn.getAttribute('data-pay-copy') || '';
        if (!value) return;
        function done() {
            toast(t('manualPayCopied'), 'success');
            var original = btn.textContent;
            btn.textContent = t('manualPayCopied');
            setTimeout(function () { if (btn.isConnected) btn.textContent = original; }, 1600);
        }
        copyText(value).then(function (ok) { if (ok) done(); else toast(t('linkCopyFailed'), 'error'); });
    }, true);

    function safeUrl(url) {
        var s = String(url || '').trim();
        if (/^https?:\/\//i.test(s)) return s;
        if (/^\/(?!\/)/.test(s)) return s;
        return '';
    }
    function flagUrlFor(d, size) {
        var custom = safeUrl(d && d.flag_url);
        if (custom) return custom;
        var code = String((d && d.country_code) || '').trim().toLowerCase();
        if (/^[a-z]{2}$/.test(code)) return 'https://flagcdn.com/w' + (size || 320) + '/' + encodeURIComponent(code) + '.png';
        return '';
    }
    function permanentUrl(kind, id) {
        var pages = {
            visa: '/visa-program',
            scholarship: '/scholarship',
            job: '/job',
            software: '/software-service'
        };
        var page = pages[kind] || '/';
        return page + '?id=' + encodeURIComponent(String(id == null ? '' : id));
    }
    function absoluteUrl(path) {
        try { return new URL(String(path || ''), window.location.origin).href; }
        catch (e) { return String(path || ''); }
    }
    function updateCanonical(path) {
        var raw = String(path || (window.location.pathname + window.location.search));
        var clean = raw.replace(/^([^?#]*)/, function (p) { return cleanPathname(p); });
        var abs = absoluteUrl(clean);
        try {
            var link = document.head.querySelector('link[rel="canonical"]');
            if (!link) {
                link = document.createElement('link');
                link.setAttribute('rel', 'canonical');
                document.head.appendChild(link);
            }
            link.setAttribute('href', abs);
            var og = document.head.querySelector('meta[property="og:url"]');
            if (!og) {
                og = document.createElement('meta');
                og.setAttribute('property', 'og:url');
                document.head.appendChild(og);
            }
            og.setAttribute('content', abs);
        } catch (e) { /* ignore */ }
    }
    function linkBoxHtml(url, extraClass) {
        var raw = String(url || '');
        var abs = absoluteUrl(raw);
        return '<div class="vgaf-perm-link' + (extraClass ? ' ' + extraClass : '') + '">' +
            '<div class="vgaf-perm-link-head">' +
                '<span class="vgaf-perm-link-icon">' + icon('link', 16) + '</span>' +
                '<div class="vgaf-perm-link-text">' +
                    '<span class="vgaf-perm-link-label">' + esc(t('permanentLink')) + '</span>' +
                    '<code class="vgaf-perm-link-url" dir="ltr">' + esc(abs) + '</code>' +
                '</div>' +
            '</div>' +
            '<div class="vgaf-perm-link-actions">' +
                '<button type="button" class="vgaf-perm-copy" data-vgaf-copy-link="' + esc(abs) + '">' + icon('copy', 14) + '<span>' + esc(t('copyLink')) + '</span></button>' +
                '<a class="vgaf-perm-open" href="' + esc(raw) + '">' + icon('external-link', 14) + '<span>' + esc(t('openDetailPage')) + '</span></a>' +
            '</div>' +
        '</div>';
    }
    function expandToggleHtml(controlsId) {
        return '<button type="button" class="vgaf-expand-btn" data-expand-toggle aria-expanded="false"' + (controlsId ? ' aria-controls="' + esc(controlsId) + '"' : '') + '>' +
            '<span class="vgaf-expand-plus">' + icon('plus', 18) + '</span>' +
            '<span class="vgaf-expand-label">' + esc(t('expandDetails')) + '</span>' +
        '</button>';
    }
    function expandPanelHtml(controlsId, extraClass) {
        return '<div class="vgaf-expand"' + (controlsId ? ' id="' + esc(controlsId) + '"' : '') + ' aria-hidden="true">' +
            '<div class="vgaf-expand-inner">' +
                '<div class="vgaf-expand-content' + (extraClass ? ' ' + extraClass : '') + '" data-expand-content></div>' +
            '</div>' +
        '</div>';
    }
    function expandCloseHtml() {
        return '<button type="button" class="vgaf-expand-close" data-vgaf-expand-close>' + icon('x', 15) + '<span>' + esc(t('collapseDetails')) + '</span></button>';
    }
    function setExpanded(card, open, renderFn, options) {
        if (!card) return;
        var panel = card.querySelector('.vgaf-expand');
        if (!panel) return;
        var opts = options || {};
        var btn = card.querySelector('[data-expand-toggle]');
        var content = panel.querySelector('[data-expand-content]');
        open = !!open;
        if (open && content && content.dataset.rendered !== '1' && typeof renderFn === 'function') {
            try {
                content.innerHTML = String(renderFn(card) || '');
                content.dataset.rendered = '1';
            } catch (e) { /* ignore */ }
        }
        card.classList.toggle('open', open);
        panel.setAttribute('aria-hidden', open ? 'false' : 'true');
        if (btn) {
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            var label = btn.querySelector('.vgaf-expand-label');
            if (label) label.textContent = open ? t('collapseDetails') : t('expandDetails');
        }
        if (open && opts.scroll !== false) {
            /* Bring the expanded details to the top so they are read from the very beginning. */
            try {
                panel.scrollIntoView({ behavior: 'auto', block: 'start' });
            } catch (e) {
                try { panel.scrollIntoView(true); } catch (e2) { /* ignore */ }
            }
        }
    }
    function toggleExpanded(card, renderFn) {
        if (!card) return false;
        var willOpen = !card.classList.contains('open');
        if (willOpen) {
            var scope = card.parentElement || document;
            Array.prototype.forEach.call(scope.querySelectorAll('.vgaf-expandable.open'), function (other) {
                if (other !== card) setExpanded(other, false);
            });
        }
        setExpanded(card, willOpen, renderFn);
        return willOpen;
    }
    document.addEventListener('click', function (event) {
        var copyBtn = event.target && event.target.closest ? event.target.closest('[data-vgaf-copy-link]') : null;
        if (copyBtn) {
            event.preventDefault();
            event.stopPropagation();
            var val = copyBtn.getAttribute('data-vgaf-copy-link') || '';
            copyText(val).then(function (ok) {
                if (ok) {
                    toast(t('linkCopied'), 'success');
                    var label = copyBtn.querySelector('span');
                    var original = label ? label.textContent : '';
                    copyBtn.classList.add('is-copied');
                    if (label) label.textContent = t('linkCopied');
                    setTimeout(function () {
                        copyBtn.classList.remove('is-copied');
                        if (label && copyBtn.isConnected) label.textContent = original || t('copyLink');
                    }, 1800);
                } else {
                    toast(t('linkCopyFailed'), 'error');
                }
            });
            return;
        }
        var closeBtn = event.target && event.target.closest ? event.target.closest('[data-vgaf-expand-close]') : null;
        if (closeBtn) {
            event.preventDefault();
            event.stopPropagation();
            var card = closeBtn.closest('.vgaf-expandable');
            if (card) {
                setExpanded(card, false);
                try { card.dispatchEvent(new CustomEvent('vgaf:collapsed', { bubbles: true })); } catch (e) { /* ignore */ }
                var reduce = false;
                try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignore */ }
                try { card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); } catch (e) { /* ignore */ }
            }
        }
    }, true);

    /* ------------------------------- Init -------------------------------- */
    var readyResolve;
    var ready = new Promise(function (resolve) { readyResolve = resolve; });
    function normalizeAddressBar() {
        try {
            if (!window.history || !window.history.replaceState) return;
            var clean = cleanPathname(window.location.pathname);
            if (clean !== window.location.pathname) {
                window.history.replaceState(null, '', clean + window.location.search + window.location.hash);
            }
        } catch (e) { /* ignore */ }
    }
    function init() {
        normalizeAddressBar();
        var isApp = document.body && document.body.dataset.vgafApp === '1';
        if (isApp) {
            updateCanonical();
            applyDocumentLanguage();
            applyTheme(getTheme());
            mountControls();
            applyI18n();
        }
        mountBottomNav();
        getSettings().then(function (settings) {
            if (isApp) {
                applyI18n();
                mountControls();
                mountBottomNav(true);
                updateCartBadge();
            }
            readyResolve(settings);
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();

    window.VGAF = {
        ready: ready,
        t: t,
        icon: icon,
        waIcon: waIcon,
        esc: esc,
        pickLang: pickLang,
        richText: richText,
        rpc: rpc,
        getLang: getLang,
        setLang: setLang,
        getTheme: getTheme,
        applyTheme: applyTheme,
        getSettings: getSettings,
        get settings() { return currentSettings; },
        waLink: waLink,
        waOpportunityLink: waOpportunityLink,
        opportunityReference: opportunityReference,
        opportunityTitle: opportunityTitle,
        isNA: isNA,
        visaFees: visaFees,
        visaSpecialOptions: visaSpecialOptions,
        statusLabel: statusLabel,
        getPageLangs: getPageLangs,
        formatMoney: formatMoney,
        formatDate: formatDate,
        isExpired: isExpired,
        levelLabel: levelLabel,
        softwareCategoryLabel: softwareCategoryLabel,
        toast: toast,
        cart: {
            read: readCart,
            add: addToCart,
            remove: removeFromCart,
            setQuantity: setQuantity,
            clear: clearCart,
            count: cartCount,
            total: cartTotal
        },
        myApps: { read: readMyApps, remember: rememberApplication },
        hesabpay: { status: hesabpayStatus, start: hesabpayStart, verify: hesabpayVerify, manualSubmit: hesabpayManualSubmit },
        manualAccountsHtml: manualAccountsHtml,
        manualPaymentGuideHtml: manualPaymentGuideHtml,
        applyI18n: applyI18n,
        permanentUrl: permanentUrl,
        safeUrl: safeUrl,
        flagUrlFor: flagUrlFor,
        absoluteUrl: absoluteUrl,
        updateCanonical: updateCanonical,
        copyText: copyText,
        linkBoxHtml: linkBoxHtml,
        expandToggleHtml: expandToggleHtml,
        expandPanelHtml: expandPanelHtml,
        expandCloseHtml: expandCloseHtml,
        setExpanded: setExpanded,
        toggleExpanded: toggleExpanded
    };
})();
