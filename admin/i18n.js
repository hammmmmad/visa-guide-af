'use strict';

/* ==========================================================================
   Visa Guide AF — Admin Panel localisation (English · دری · پښتو)
   --------------------------------------------------------------------------
   - Loaded from the same origin before admin.js. No CDN, no inline scripts,
     no inline styles, no eval.
   - The chosen interface language is stored in a non-sensitive preference
     cookie scoped to /admin (never a session or credential).
   - Sessions and CSRF tokens remain in admin.js memory only.
   ========================================================================== */

(function () {
    var COOKIE_NAME = 'vgaf_admin_lang';
    var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

    var LANGS = [
        { code: 'fa', label: 'فارسی', dir: 'rtl' },
        { code: 'en', label: 'English', dir: 'ltr' }
    ];
    var SUPPORTED = { en: true, fa: true };

    var DOC_TITLES = {
        en: 'Visa Guide AF — News Management System',
        fa: 'ویزا گاید اف — سیستم مدیریت اخبار',
        ps: 'ویزا ګایډ اف — د خبرونو مدیریت سیستم'
    };

    /* ----------------------------------------------------------------------
       Exact interface strings
       ---------------------------------------------------------------------- */

    var TRANSLATIONS = {
        /* Shell, login and navigation */
        'ADMIN PANEL': { fa: 'پنل مدیریت', ps: 'د مدیریت پنل' },
        'News Management System': { fa: 'سیستم مدیریت اخبار', ps: 'د خبرونو مدیریت سیستم' },
        'Visa Guide AF — News Management System': { fa: 'ویزا گاید اف — سیستم مدیریت اخبار', ps: 'ویزا ګایډ اف — د خبرونو مدیریت سیستم' },
        'Trusted immigration news, managed in one place.': { fa: 'اخبار معتبر مهاجرت، همه در یک جا مدیریت می‌شوند.', ps: 'د کډوالۍ باوري خبرونه، په یو ځای کې مدیریت کېږي.' },
        'Write, review and publish updates for Afghan nationals in Dari, Pashto and English.': { fa: 'به‌روزرسانی‌ها را برای اتباع افغانستان به دری، پښتو و انگلیسی بنویسید، بازبینی و منتشر کنید.', ps: 'د افغان اتباعو لپاره تازه معلومات په دري، پښتو او انګلیسي کې ولیکئ، بیاکتنه او خپاره یې کړئ.' },
        'Multilingual publishing in three languages': { fa: 'انتشار چندزبانه به سه زبان', ps: 'په درې ژبو کې څو ژبنی خپرول' },
        'Draft, preview and publish workflow': { fa: 'روند پیش‌نویس، پیش‌نمایش و انتشار', ps: 'د مسودې، مخکتنې او خپرولو بهیر' },
        'Secure sessions and protected media library': { fa: 'نشست‌های امن و کتابخانه محافظت‌شده رسانه‌ها', ps: 'خوندي ناستې او خوندي شوی د رسنیو کتابتون' },
        'Administrator sign in': { fa: 'ورود مدیر', ps: 'د مدیر ننوتل' },
        'Enter your credentials to open the dashboard.': { fa: 'برای باز کردن داشبورد، اطلاعات ورود خود را وارد کنید.', ps: 'ډشبورډ پرانیستلو لپاره خپل د ننوتلو معلومات ولیکئ.' },
        'Username': { fa: 'نام کاربری', ps: 'کارن نوم' },
        'Password': { fa: 'رمز عبور', ps: 'پټ نوم' },
        'Your admin username': { fa: 'نام کاربری مدیر', ps: 'ستاسو د مدیر کارن نوم' },
        'Your password': { fa: 'رمز عبور شما', ps: 'ستاسو پټ نوم' },
        'Show password': { fa: 'نمایش رمز عبور', ps: 'پټ نوم ښودل' },
        'Hide password': { fa: 'پنهان کردن رمز عبور', ps: 'پټ نوم پټول' },
        'Sign in securely': { fa: 'ورود امن', ps: 'خوندي ننوتل' },
        'Signing in…': { fa: 'در حال ورود…', ps: 'ننوتل روان دي…' },
        'Protected area — authorized administrators only.': { fa: 'منطقه محافظت‌شده — فقط مدیران مجاز.', ps: 'خوندي سیمه — یوازې مجاز مدیران.' },
        'Back to website': { fa: 'بازگشت به وب‌سایت', ps: 'بیرته وېبسایټ ته' },
        'View website': { fa: 'مشاهده وب‌سایت', ps: 'وېبسایټ وګورئ' },
        'Content Studio': { fa: 'استودیوی محتوا', ps: 'د منځپانګې سټوډیو' },
        'Workspace': { fa: 'فضای کاری', ps: 'کاري ځای' },
        'Dashboard': { fa: 'داشبورد', ps: 'ډشبورډ' },
        'News Management': { fa: 'مدیریت اخبار', ps: 'د خبرونو مدیریت' },
        'Categories': { fa: 'دسته‌بندی‌ها', ps: 'کټګورۍ' },
        'Media Library': { fa: 'کتابخانه رسانه‌ها', ps: 'د رسنیو کتابتون' },
        'Sign out': { fa: 'خروج', ps: 'وتل' },
        'Open navigation': { fa: 'باز کردن منو', ps: 'لارښود پرانیستل' },
        'Close navigation': { fa: 'بستن منو', ps: 'لارښود بندول' },
        'Admin navigation': { fa: 'منوی مدیریت', ps: 'د مدیریت لارښود' },
        'Main sections': { fa: 'بخش‌های اصلی', ps: 'اصلي برخې' },
        'Authorized administrators only': { fa: 'فقط مدیران مجاز', ps: 'یوازې مجاز مدیران' },
        'Administrator': { fa: 'مدیر', ps: 'مدیر' },
        'Editor': { fa: 'ویرایشگر', ps: 'سمونګر' },
        'Admin': { fa: 'مدیر', ps: 'مدیر' },
        'Article Editor': { fa: 'ویرایشگر مقاله', ps: 'د مقالې سمونګر' },
        'New Article': { fa: 'مقاله جدید', ps: 'نوې مقاله' },
        'Search articles': { fa: 'جستجوی مقالات', ps: 'مقالې لټول' },
        'Refresh list': { fa: 'تازه‌سازی فهرست', ps: 'لست تازه کړئ' },
        'Close preview': { fa: 'بستن پیش‌نمایش', ps: 'مخکتنه بندول' },
        'Close dialog': { fa: 'بستن پنجره', ps: 'ډیالوګ بندول' },
        'Admin panel language': { fa: 'زبان پنل مدیریت', ps: 'د مدیریت پنل ژبه' },
        'Language': { fa: 'زبان', ps: 'ژبه' },
        'Refresh': { fa: 'تازه‌سازی', ps: 'تازه کول' },
        'Preview': { fa: 'پیش‌نمایش', ps: 'مخکتنه' },
        'Next': { fa: 'بعدی', ps: 'بل' },
        'Previous': { fa: 'قبلی', ps: 'مخکینی' },
        'Actions': { fa: 'عملیات', ps: 'کړنې' },
        'Status': { fa: 'وضعیت', ps: 'حالت' },
        'Created': { fa: 'تاریخ ایجاد', ps: 'جوړ شوی' },
        'Category': { fa: 'دسته‌بندی', ps: 'کټګوري' },
        'Article': { fa: 'مقاله', ps: 'مقاله' },
        'Articles': { fa: 'مقالات', ps: 'مقالې' },
        'Content': { fa: 'محتوا', ps: 'منځپانګه' },
        'Overview': { fa: 'نمای کلی', ps: 'عمومي کتنه' },
        'Taxonomy': { fa: 'طبقه‌بندی', ps: 'طبقه‌بندي' },
        'Media': { fa: 'رسانه‌ها', ps: 'رسنۍ' },
        'Languages': { fa: 'زبان‌ها', ps: 'ژبې' },
        'Translations': { fa: 'ترجمه‌ها', ps: 'ژباړې' },
        'Dari': { fa: 'دری', ps: 'دري' },
        'Pashto': { fa: 'پښتو', ps: 'پښتو' },
        'English': { fa: 'انگلیسی', ps: 'انګلیسي' },
        'Dari — دری': { fa: 'دری', ps: 'دري' },
        'Pashto — پښتو': { fa: 'پښتو', ps: 'پښتو' },
        'English — English': { fa: 'انگلیسی', ps: 'انګلیسي' },
        'Da': { fa: 'دری', ps: 'دري' },
        'Pa': { fa: 'پښتو', ps: 'پښتو' },
        'En': { fa: 'انگلیسی', ps: 'انګلیسي' },

        /* Session, login and generic errors */
        'Enter both your username and password.': { fa: 'نام کاربری و رمز عبور را وارد کنید.', ps: 'کارن نوم او پټ نوم دواړه ولیکئ.' },
        'The security token could not be loaded. Refresh the page and try again.': { fa: 'توکن امنیتی بارگذاری نشد. صفحه را تازه کنید و دوباره تلاش کنید.', ps: 'امنیتي ټوکن بار نه شو. پاڼه تازه کړئ او بیا هڅه وکړئ.' },
        'Unexpected response from the server. Please try again.': { fa: 'پاسخ غیرمنتظره از سرور. لطفاً دوباره تلاش کنید.', ps: 'له سرور څخه غیر متوقع ځواب. مهرباني وکړئ بیا هڅه وکړئ.' },
        'Sign in failed. Please try again.': { fa: 'ورود ناموفق بود. لطفاً دوباره تلاش کنید.', ps: 'ننوتل ناکام شو. مهرباني وکړئ بیا هڅه وکړئ.' },
        'Invalid username or password.': { fa: 'نام کاربری یا رمز عبور نادرست است.', ps: 'کارن نوم یا پټ نوم ناسم دي.' },
        'Your session has expired. Please sign in again.': { fa: 'نشست شما منقضی شده است. لطفاً دوباره وارد شوید.', ps: 'ستاسو ناسته پای ته رسېدلې. مهرباني وکړئ بیا ننوځئ.' },
        'Could not reach the server. Check your connection and refresh.': { fa: 'امکان اتصال به سرور نبود. اتصال خود را بررسی و صفحه را تازه کنید.', ps: 'سرور ته لاسرسی نه شو. خپل اتصال وګورئ او پاڼه تازه کړئ.' },
        'Could not start a secure session. Refresh the page and try again.': { fa: 'ایجاد نشست امن ممکن نشد. صفحه را تازه کنید و دوباره تلاش کنید.', ps: 'خوندي ناسته نه شوه پیل کېدای. پاڼه تازه کړئ او بیا هڅه وکړئ.' },
        'You have been signed out.': { fa: 'شما خارج شدید.', ps: 'تاسو وتلي یاست.' },
        'Sign out of the admin panel?': { fa: 'از پنل مدیریت خارج می‌شوید؟', ps: 'له مدیریت پنل څخه وځئ؟' },
        'You will need to enter your password again to manage news and media.': { fa: 'برای مدیریت اخبار و رسانه‌ها باید دوباره رمز عبور خود را وارد کنید.', ps: 'د خبرونو او رسنیو د مدیریت لپاره به بیا خپل پټ نوم ولیکئ.' },
        'Stay signed in': { fa: 'در حساب بمانید', ps: 'ننوتلي پاتې شئ' },
        'Cancel': { fa: 'لغو', ps: 'لغوه' },
        'Are you sure?': { fa: 'آیا مطمئن هستید؟', ps: 'ایا ډاډه یاست؟' },
        'Confirm': { fa: 'تأیید', ps: 'تایید' },
        'Cross-site requests are not allowed.': { fa: 'درخواست‌های بین‌سایتی مجاز نیستند.', ps: 'د بېلابېلو سایټونو غوښتنې نه منل کیږي.' },
        'Request origin is not allowed.': { fa: 'منبع درخواست مجاز نیست.', ps: 'د غوښتنې اصلي سرچینه نه منل کیږي.' },
        'Invalid request origin.': { fa: 'منبع درخواست نادرست است.', ps: 'د غوښتنې سرچینه ناسمه ده.' },
        'You do not have permission to perform this action.': { fa: 'شما اجازه انجام این کار را ندارید.', ps: 'تاسو دې کار ته اجازه نه لرئ.' },
        'Network error. Check your connection and try again.': { fa: 'خطای شبکه. اتصال خود را بررسی و دوباره تلاش کنید.', ps: 'د شبکې تېروتنه. خپل اتصال وګورئ او بیا هڅه وکړئ.' },
        'Security token is missing or expired. Please refresh and try again.': { fa: 'توکن امنیتی وجود ندارد یا منقضی شده است. لطفاً صفحه را تازه کنید و دوباره تلاش کنید.', ps: 'امنیتي ټوکن نشته یا پای ته رسېدلی. مهرباني وکړئ تازه کړئ او بیا هڅه وکړئ.' },
        'Security token is invalid. Please refresh the page and try again.': { fa: 'توکن امنیتی نامعتبر است. لطفاً صفحه را تازه کنید و دوباره تلاش کنید.', ps: 'امنیتي ټوکن ناسم دی. مهرباني وکړئ پاڼه تازه کړئ او بیا هڅه وکړئ.' },
        'Authentication required. Please sign in again.': { fa: 'احراز هویت لازم است. لطفاً دوباره وارد شوید.', ps: 'تصدیق ته اړتیا ده. مهرباني وکړئ بیا ننوځئ.' },
        'Something went wrong. Please try again.': { fa: 'مشکلی پیش آمد. لطفاً دوباره تلاش کنید.', ps: 'یوه ستونزه رامنځته شوه. مهرباني وکړئ بیا هڅه وکړئ.' },
        'An unexpected server error occurred.': { fa: 'خطای غیرمنتظره سرور رخ داد.', ps: 'د سرور غیر متوقع تېروتنه رامنځته شوه.' },
        'The action could not be completed.': { fa: 'این عملیات تکمیل نشد.', ps: 'دا کړنه بشپړه نه شوه.' },
        'The backend service is not configured. Check the page configuration and try again.': { fa: 'سرویس بک‌اند پیکربندی نشده است. تنظیمات صفحه را بررسی کرده و دوباره تلاش کنید.', ps: 'د بک‌انډ خدمت نه دی تنظیم شوی. د پاڼې تنظیمات وګورئ او بیا هڅه وکړئ.' },
        'Request body is too large.': { fa: 'حجم درخواست بیش از حد مجاز است.', ps: 'د غوښتنې حجم ډېر لوی دی.' },
        'Method not allowed.': { fa: 'این روش مجاز نیست.', ps: 'دا طریقه نه منل کیږي.' },
        'Not found.': { fa: 'یافت نشد.', ps: 'و نه موندل شو.' },
        'API endpoint not found.': { fa: 'سرویس مورد نظر یافت نشد.', ps: 'غوښتل شوی سرویس و نه موندل شو.' },
        'Invalid JSON body.': { fa: 'ساختار JSON نامعتبر است.', ps: 'JSON جوړښت ناسم دی.' },
        'Invalid category filter.': { fa: 'فیلتر دسته‌بندی نامعتبر است.', ps: 'د کټګورۍ فلټر ناسم دی.' },
        'Invalid URL.': { fa: 'نشانی نامعتبر است.', ps: 'URL ناسم دی.' },
        'Bad request.': { fa: 'درخواست نامعتبر است.', ps: 'ناسمه غوښتنه.' },
        'Admin panel is not installed.': { fa: 'پنل مدیریت نصب نشده است.', ps: 'د مدیریت پنل نه دی نصب شوی.' },
        'Internal server error.': { fa: 'خطای داخلی سرور.', ps: 'د سرور داخلي تېروتنه.' },
        'Username must be 3-32 characters using letters, numbers, dots, dashes or underscores.': { fa: 'نام کاربری باید بین 3 تا 32 کاراکتر باشد و فقط شامل حروف، اعداد، نقطه، خط تیره یا زیرخط باشد.', ps: 'کارن نوم باید له 3 څخه تر 32 پورې توري وي او یوازې توري، عددونه، ټکي، لیکې یا لاندې کرښې ولري.' },
        'An administrator with this username already exists.': { fa: 'مدیری با این نام کاربری از قبل وجود دارد.', ps: 'په دې کارن نوم سره مدیر مخکې شتون لري.' },

        /* Dashboard */
        'Here is what is happening across the Visa Guide AF news feed. Publish verified updates for Afghan nationals in three languages.': { fa: 'آنچه در خوراک خبری ویزا گاید اف می‌گذرد، در یک نگاه. به‌روزرسانی‌های تأییدشده را برای اتباع افغانستان به سه زبان منتشر کنید.', ps: 'د ویزا ګایډ اف د خبرونو په خوراک کې څه روان دي، په یوه کتنه. تایید شوي تازه معلومات د افغان اتباعو لپاره په درې ژبو خپاره کړئ.' },
        'Here is what is happening across the Visa Guide AF news feed. You can write, edit and publish articles in three languages.': { fa: 'آنچه در خوراک خبری ویزا گاید اف می‌گذرد، در یک نگاه. می‌توانید مقالات را به سه زبان بنویسید، ویرایش و منتشر کنید.', ps: 'د ویزا ګایډ اف د خبرونو په خوراک کې څه روان دي، په یوه کتنه. تاسو کولی شئ مقالې په درې ژبو ولیکئ، سمې او خپرې کړئ.' },
        'New article': { fa: 'مقاله جدید', ps: 'نوې مقاله' },
        'All news': { fa: 'همه اخبار', ps: 'ټول خبرونه' },
        'News overview': { fa: 'نمای کلی اخبار', ps: 'د خبرونو عمومي کتنه' },
        'Published articles': { fa: 'مقالات منتشرشده', ps: 'خپرې شوې مقالې' },
        'Draft articles': { fa: 'مقالات پیش‌نویس', ps: 'مسودې مقالې' },
        'Images in library': { fa: 'تصاویر در کتابخانه', ps: 'په کتابتون کې انځورونه' },
        'Recent published articles': { fa: 'آخرین مقالات منتشرشده', ps: 'وروستي خپرې شوې مقالې' },
        'The newest articles currently live on the website.': { fa: 'جدیدترین مقالاتی که هم‌اکنون روی وب‌سایت هستند.', ps: 'تر ټولو نوي مقالې چې اوس مهال په وېبسایټ کې دي.' },
        'View all': { fa: 'مشاهده همه', ps: 'ټول وګورئ' },
        'No articles have been published yet. Create an article and publish it to see it here.': { fa: 'هنوز هیچ مقاله‌ای منتشر نشده است. یک مقاله بسازید و منتشر کنید تا در اینجا دیده شود.', ps: 'تر دې دمه هیڅ مقاله نه ده خپره شوې. یوه مقاله جوړه او خپره یې کړئ څو دلته ښکاره شي.' },
        'Quick actions': { fa: 'عملیات سریع', ps: 'ژر کړنې' },
        'Write a new article': { fa: 'نوشتن مقاله جدید', ps: 'نوې مقاله لیکل' },
        'Create a draft in Dari, Pashto and English': { fa: 'ایجاد پیش‌نویس به دری، پښتو و انگلیسی', ps: 'په دري، پښتو او انګلیسي کې مسوده جوړول' },
        'Open media library': { fa: 'باز کردن کتابخانه رسانه‌ها', ps: 'د رسنیو کتابتون پرانیستل' },
        'Upload, replace and manage cover images': { fa: 'بارگذاری، جایگزینی و مدیریت تصاویر جلد', ps: 'د پوښ انځورونه پورته، بدل او مدیریت کړئ' },
        'Manage categories': { fa: 'مدیریت دسته‌بندی‌ها', ps: 'کټګورۍ مدیریت کړئ' },
        'View categories': { fa: 'مشاهده دسته‌بندی‌ها', ps: 'کټګورۍ وګورئ' },
        'Add, edit or remove news categories': { fa: 'افزودن، ویرایش یا حذف دسته‌بندی‌های خبری', ps: 'د خبرونو کټګورۍ اضافه، سمې یا حذف کړئ' },
        'See the categories used for news filtering': { fa: 'مشاهده دسته‌بندی‌های مورد استفاده برای فیلتر اخبار', ps: 'هغه کټګورۍ وګورئ چې د خبرونو لپاره کارول کیږي' },
        'Publishing workflow': { fa: 'روند انتشار', ps: 'د خپرولو بهیر' },
        'Write in three languages': { fa: 'نوشتن به سه زبان', ps: 'په درې ژبو لیکل' },
        'Add a title, short description and full content for Dari, Pashto and English.': { fa: 'برای دری، پښتو و انگلیسی عنوان، خلاصه و متن کامل اضافه کنید.', ps: 'د دري، پښتو او انګلیسي لپاره سرلیک، لنډیز او بشپړ متن اضافه کړئ.' },
        'Upload a cover image': { fa: 'بارگذاری تصویر جلد', ps: 'د پوښ انځور پورته کول' },
        'JPG, PNG, WebP or GIF from your device. Images are validated and stored safely.': { fa: 'JPG، PNG، WebP یا GIF از دستگاه شما. تصاویر اعتبارسنجی و به‌صورت امن ذخیره می‌شوند.', ps: 'له وسیلې څخه JPG، PNG، WebP یا GIF. انځورونه تایید او په خوندي ډول ذخیره کیږي.' },
        'Preview and publish': { fa: 'پیش‌نمایش و انتشار', ps: 'مخکتنه او خپرول' },
        'Check the card exactly as visitors will see it, then publish it to the homepage.': { fa: 'کارت را دقیقاً همان‌گونه که بازدیدکنندگان می‌بینند بررسی کنید، سپس آن را در صفحه اصلی منتشر کنید.', ps: 'کارت په هماغه ډول چې لیدونکي یې ګوري وګورئ، بیا یې په کور پاڼه کې خپور کړئ.' },
        'Dashboard could not be loaded': { fa: 'داشبورد بارگذاری نشد', ps: 'ډشبورډ بار نه شو' },
        'Loading dashboard…': { fa: 'در حال بارگذاری داشبورد…', ps: 'ډشبورډ بارېږي…' },
        'Loading…': { fa: 'در حال بارگذاری…', ps: 'بارېږي…' },
        'Loading admin panel…': { fa: 'در حال بارگذاری پنل مدیریت…', ps: 'د مدیریت پنل بارېږي…' },

        /* News list */
        'Loading articles…': { fa: 'در حال بارگذاری مقالات…', ps: 'مقالې بارېږي…' },
        'Write, review and publish immigration updates in Dari, Pashto and English. Drafts stay private until you publish them.': { fa: 'به‌روزرسانی‌های مهاجرت را به دری، پښتو و انگلیسی بنویسید، بازبینی و منتشر کنید. پیش‌نویس‌ها تا زمان انتشار خصوصی می‌مانند.', ps: 'د کډوالۍ تازه معلومات په دري، پښتو او انګلیسي کې ولیکئ، بیاکتنه او خپاره یې کړئ. مسودې تر خپرېدو پورې پټې پاتې کیږي.' },
        'Search titles or descriptions…': { fa: 'جستجو در عنوان‌ها یا توضیحات…', ps: 'سرلیکونه یا تشریحات ولټوئ…' },
        'Filter by status': { fa: 'فیلتر بر اساس وضعیت', ps: 'د حالت له مخې فلټر' },
        'Filter by category': { fa: 'فیلتر بر اساس دسته‌بندی', ps: 'د کټګورۍ له مخې فلټر' },
        'All statuses': { fa: 'همه وضعیت‌ها', ps: 'ټول حالتونه' },
        'Published': { fa: 'منتشرشده', ps: 'خپور' },
        'Drafts': { fa: 'پیش‌نویس‌ها', ps: 'مسودې' },
        'All categories': { fa: 'همه دسته‌بندی‌ها', ps: 'ټولې کټګورۍ' },
        'Publication date': { fa: 'تاریخ انتشار', ps: 'د خپرولو نېټه' },
        'News list could not be loaded': { fa: 'فهرست اخبار بارگذاری نشد', ps: 'د خبرونو لست بار نه شو' },
        'Articles could not be loaded.': { fa: 'مقالات بارگذاری نشدند.', ps: 'مقالې بار نه شوې.' },
        'Try again': { fa: 'تلاش مجدد', ps: 'بیا هڅه' },
        'No articles match these filters': { fa: 'هیچ مقاله‌ای با این فیلترها مطابقت ندارد', ps: 'هیڅ مقاله له دې فلټرونو سره سمون نه لري' },
        'Try a different keyword, status or category to find the article you are looking for.': { fa: 'کلمه کلیدی، وضعیت یا دسته‌بندی دیگری را امتحان کنید تا مقاله مورد نظر را پیدا کنید.', ps: 'بله کلیمه، حالت یا کټګوري وآزمایئ څو هغه مقاله چې په لټه کې یې یاست پیدا شي.' },
        'No articles yet': { fa: 'هنوز مقاله‌ای وجود ندارد', ps: 'تر دې دمه هیڅ مقاله نشته' },
        'Create your first news article. You can save it as a draft, preview it and publish it when it is ready.': { fa: 'اولین مقاله خبری خود را بسازید. می‌توانید آن را به‌عنوان پیش‌نویس ذخیره، پیش‌نمایش و در زمان آماده بودن منتشر کنید.', ps: 'خپله لومړنۍ خبرې مقاله جوړه کړئ. تاسو کولی شئ د مسودې په توګه یې خوندي، مخکتنه او چې چمتو شوه یې خپره کړئ.' },
        'Clear filters': { fa: 'پاک کردن فیلترها', ps: 'فلټرونه پاک کړئ' },
        'Uncategorised': { fa: 'بدون دسته‌بندی', ps: 'بې کټګورۍ' },
        'Untitled draft': { fa: 'پیش‌نویس بدون عنوان', ps: 'بې سرلیکه مسوده' },
        'Untitled article': { fa: 'مقاله بدون عنوان', ps: 'بې سرلیکه مقاله' },
        'this article': { fa: 'این مقاله', ps: 'دا مقاله' },
        'Preview article': { fa: 'پیش‌نمایش مقاله', ps: 'د مقالې مخکتنه' },
        'Edit article': { fa: 'ویرایش مقاله', ps: 'مقاله سمول' },
        'Move back to drafts': { fa: 'بازگرداندن به پیش‌نویس‌ها', ps: 'بیرته مسودو ته' },
        'Publish article': { fa: 'انتشار مقاله', ps: 'مقاله خپرول' },
        'Delete article': { fa: 'حذف مقاله', ps: 'مقاله حذف کړئ' },
        'Draft': { fa: 'پیش‌نویس', ps: 'مسوده' },
        'Draft — only signed-in staff can see this article.': { fa: 'پیش‌نویس — فقط کارکنان واردشده می‌توانند این مقاله را ببینند.', ps: 'مسوده — یوازې ننوتلي کارکوونکي کولی شي دا مقاله وګوري.' },
        'Live on the website': { fa: 'روی وب‌سایت فعال است', ps: 'په وېبسایټ کې فعال دی' },
        'Publish this article?': { fa: 'این مقاله منتشر شود؟', ps: 'دا مقاله خپره شي؟' },
        'Unpublish this article?': { fa: 'انتشار این مقاله لغو شود؟', ps: 'د دې مقالې خپرول لغوه شي؟' },
        'Move this article back to drafts?': { fa: 'این مقاله به پیش‌نویس‌ها بازگردانده شود؟', ps: 'دا مقاله بیرته مسودو ته ورشي؟' },
        'Unpublish': { fa: 'لغو انتشار', ps: 'خپرول لغوه کول' },
        'Only administrators can delete articles.': { fa: 'فقط مدیران می‌توانند مقالات را حذف کنند.', ps: 'یوازې مدیران کولی شي مقالې حذف کړي.' },
        'Delete this article permanently?': { fa: 'این مقاله برای همیشه حذف شود؟', ps: 'دا مقاله تل لپاره حذف شي؟' },
        'Keep article': { fa: 'نگه داشتن مقاله', ps: 'مقاله وساتئ' },
        'Article deleted.': { fa: 'مقاله حذف شد.', ps: 'مقاله حذف شوه.' },
        'The article could not be deleted.': { fa: 'مقاله حذف نشد.', ps: 'مقاله حذف نه شوه.' },
        'The article could not be published.': { fa: 'مقاله منتشر نشد.', ps: 'مقاله خپره نه شوه.' },
        'The article could not be unpublished.': { fa: 'لغو انتشار مقاله ممکن نشد.', ps: 'د مقالې خپرول لغوه نه شو.' },
        'Article moved to drafts and hidden from the website.': { fa: 'مقاله به پیش‌نویس‌ها منتقل و از وب‌سایت پنهان شد.', ps: 'مقاله مسودو ته ولېږدول شوه او له وېبسایټ څخه پټه شوه.' },
        'Article published — it is now live on the website.': { fa: 'مقاله منتشر شد — اکنون روی وب‌سایت فعال است.', ps: 'مقاله خپره شوه — اوس په وېبسایټ کې ده.' },
        'Please complete all required fields before publishing.': { fa: 'لطفاً قبل از انتشار همه فیلدهای الزامی را تکمیل کنید.', ps: 'مهرباني وکړئ د خپرولو دمخه ټول اړین ځایونه ډک کړئ.' },
        'Please fix the highlighted fields.': { fa: 'لطفاً فیلدهای مشخص‌شده را اصلاح کنید.', ps: 'مهرباني وکړئ په نښه شوي ځایونه سم کړئ.' },
        'Please complete all required fields before publishing. Open the article to complete the highlighted fields.': { fa: 'لطفاً قبل از انتشار همه فیلدهای الزامی را تکمیل کنید. مقاله را باز کنید و فیلدهای مشخص‌شده را تکمیل نمایید.', ps: 'مهرباني وکړئ د خپرولو دمخه ټول اړین ځایونه ډک کړئ. مقاله پرانیزئ او په نښه شوي ځایونه ډک کړئ.' },

        /* Editor */
        'Article not found.': { fa: 'مقاله یافت نشد.', ps: 'مقاله و نه موندل شوه.' },
        'Article not found': { fa: 'مقاله یافت نشد', ps: 'مقاله و نه موندل شوه' },
        'This article may have been deleted or the link is incorrect.': { fa: 'ممکن است این مقاله حذف شده باشد یا لینک اشتباه باشد.', ps: 'کېدای شي دا مقاله حذف شوې وي یا لینک ناسم وي.' },
        'Back to news': { fa: 'بازگشت به اخبار', ps: 'بیرته خبرونو ته' },
        'The editor could not be loaded': { fa: 'ویرایشگر بارگذاری نشد', ps: 'سمونګر بار نه شو' },
        'Loading article…': { fa: 'در حال بارگذاری مقاله…', ps: 'مقاله بارېږي…' },
        'Preparing editor…': { fa: 'آماده‌سازی ویرایشگر…', ps: 'سمونګر چمتو کېږي…' },
        'Draft article': { fa: 'مقاله پیش‌نویس', ps: 'مسوده مقاله' },
        'Published article': { fa: 'مقاله منتشرشده', ps: 'خپره شوې مقاله' },
        'Create a new article': { fa: 'ایجاد مقاله جدید', ps: 'نوې مقاله جوړول' },
        'Write the story in Dari, Pashto and English, upload a cover image, preview it and publish when ready.': { fa: 'مطلب را به دری، پښتو و انگلیسی بنویسید، تصویر جلد بارگذاری کنید، پیش‌نمایش دهید و در زمان آماده بودن منتشر کنید.', ps: 'کیسه په دري، پښتو او انګلیسي کې ولیکئ، د پوښ انځور پورته کړئ، مخکتنه یې وکړئ او چې چمتو شوه یې خپره کړئ.' },
        'Update the content, cover image or publishing settings. Save your changes before leaving this page.': { fa: 'محتوا، تصویر جلد یا تنظیمات انتشار را به‌روزرسانی کنید. قبل از ترک این صفحه تغییرات را ذخیره کنید.', ps: 'منځپانګه، د پوښ انځور یا د خپرولو تنظیمات تازه کړئ. له دې پاڼې تلو دمخه خپل بدلونونه خوندي کړئ.' },
        'Article content': { fa: 'محتوای مقاله', ps: 'د مقالې منځپانګه' },
        'Each language has its own title, summary and full content. All three are required to publish.': { fa: 'هر زبان عنوان، خلاصه و محتوای کامل خود را دارد. برای انتشار، هر سه لازم است.', ps: 'هره ژبه خپل سرلیک، لنډیز او بشپړ متن لري. د خپرولو لپاره هر درې اړین دي.' },
        'Article language': { fa: 'زبان مقاله', ps: 'د مقالې ژبه' },
        'Writing in': { fa: 'نوشتن به', ps: 'لیکل په' },
        'Title': { fa: 'عنوان', ps: 'سرلیک' },
        'Short description': { fa: 'خلاصه کوتاه', ps: 'لنډیز' },
        'Full content': { fa: 'متن کامل', ps: 'بشپړ متن' },
        'Source name': { fa: 'نام منبع', ps: 'د سرچینې نوم' },
        'Source URL': { fa: 'نشانی منبع', ps: 'د سرچینې URL' },
        'Optional': { fa: 'اختیاری', ps: 'اختیاري' },
        'Shown on the news card. Between 10 and 300 characters.': { fa: 'روی کارت خبر نمایش داده می‌شود. بین 10 تا 300 کاراکتر.', ps: 'په خبر کارت کې ښودل کیږي. د 10 څخه تر 300 پورې توري.' },
        'Separate paragraphs with a blank line. They appear as separate paragraphs on the website. Between 20 and 20,000 characters.': { fa: 'پاراگراف‌ها را با یک خط خالی جدا کنید. در وب‌سایت به‌صورت پاراگراف‌های جدا نمایش داده می‌شوند. بین 20 تا 20,000 کاراکتر.', ps: 'پاراګرافونه په یوه خالي کرښه سره جلا کړئ. په وېبسایټ کې جلا جلا پاراګرافونه ښکاري. د 20 څخه تر 20,000 پورې توري.' },
        'Right-to-left text · Required to publish': { fa: 'متن راست‌به‌چپ · برای انتشار الزامی است', ps: 'ښي-کيڼ متن · د خپرولو لپاره اړین' },
        'Left-to-right text · Required to publish': { fa: 'متن چپ‌به‌راست · برای انتشار الزامی است', ps: 'کيڼ-ښي متن · د خپرولو لپاره اړین' },
        'Publishing settings': { fa: 'تنظیمات انتشار', ps: 'د خپرولو تنظیمات' },
        'Primary language': { fa: 'زبان اصلی', ps: 'اصلي ژبه' },
        'Used as a fallback when a translation is missing and when generating the slug.': { fa: 'هنگام نبود ترجمه و هنگام ساخت نامک (slug) به‌عنوان جایگزین استفاده می‌شود.', ps: 'کله چې ژباړه نشته او د سلاګ جوړولو پر مهال د بدیل په توګه کارول کیږي.' },
        'Select a category…': { fa: 'یک دسته‌بندی انتخاب کنید…', ps: 'یوه کټګوري وټاکئ…' },
        'Shown on the news card and used to order articles (newest first).': { fa: 'روی کارت خبر نمایش داده می‌شود و برای ترتیب مقالات (جدیدترین اول) استفاده می‌شود.', ps: 'په خبر کارت کې ښودل کیږي او د مقالو د ترتیب (نوي لومړی) لپاره کارول کیږي.' },
        'Slug': { fa: 'اسلاگ', ps: 'سلاګ' },
        'Lowercase letters, numbers and single hyphens. Leave blank to generate it automatically.': { fa: 'حروف کوچک انگلیسی، اعداد و خط تیره (-). برای ساخت خودکار خالی بگذارید.', ps: 'کوچني انګلیسي توري، عددونه او یو لېنکه (-). د اتوماتیک جوړېدو لپاره یې خالي پرېږدئ.' },
        'Cover image': { fa: 'تصویر جلد', ps: 'د پوښ انځور' },
        'No cover image yet': { fa: 'هنوز تصویر جلد وجود ندارد', ps: 'تر دې دمه د پوښ انځور نشته' },
        'Upload cover image': { fa: 'بارگذاری تصویر جلد', ps: 'د پوښ انځور پورته کړئ' },
        'Cover image preview': { fa: 'پیش‌نمایش تصویر جلد', ps: 'د پوښ انځور مخکتنه' },
        'Article cover preview': { fa: 'پیش‌نمایش تصویر جلد مقاله', ps: 'د مقالې د پوښ مخکتنه' },
        'Uploading cover image…': { fa: 'در حال بارگذاری تصویر جلد…', ps: 'د پوښ انځور پورته کېږي…' },
        'Please keep this page open.': { fa: 'لطفاً این صفحه را باز نگه دارید.', ps: 'مهرباني وکړئ دا پاڼه پرانیستې وساتئ.' },
        'Replace image': { fa: 'جایگزینی تصویر', ps: 'انځور بدل کړئ' },
        'Remove': { fa: 'حذف', ps: 'لرې کول' },
        'Preview before publishing': { fa: 'پیش‌نمایش قبل از انتشار', ps: 'مخکتنه د خپرولو دمخه' },
        'Save draft': { fa: 'ذخیره پیش‌نویس', ps: 'مسوده خوندي کړئ' },
        'Save changes': { fa: 'ذخیره تغییرات', ps: 'بدلونونه خوندي کړئ' },
        'Publish': { fa: 'انتشار', ps: 'خپرول' },
        'Changes to a live article appear on the website as soon as you save.': { fa: 'تغییرات مقاله منتشرشده به‌محض ذخیره در وب‌سایت نمایش داده می‌شوند.', ps: 'د خپرې شوې مقالې بدلونونه سمدلاسه چې خوندي کړئ په وېبسایټ کې ښکاري.' },
        'Cover image uploaded': { fa: 'تصویر جلد بارگذاری شد', ps: 'د پوښ انځور پورته شو' },
        'Cover image is required before publishing.': { fa: 'تصویر جلد قبل از انتشار الزامی است.', ps: 'د خپرولو دمخه د پوښ انځور اړین دی.' },
        'Title is required.': { fa: 'عنوان الزامی است.', ps: 'سرلیک اړین دی.' },
        'Short description is required.': { fa: 'خلاصه کوتاه الزامی است.', ps: 'لنډیز اړین دی.' },
        'Full content is required.': { fa: 'متن کامل الزامی است.', ps: 'بشپړ متن اړین دی.' },
        'Add a title for this language or clear its fields.': { fa: 'برای این زبان عنوان اضافه کنید یا فیلدهای آن را پاک کنید.', ps: 'دې ژبې ته سرلیک اضافه کړئ یا د هغې ځایونه پاک کړئ.' },
        'Category is required before publishing.': { fa: 'دسته‌بندی قبل از انتشار الزامی است.', ps: 'د خپرولو دمخه کټګوري اړین ده.' },
        'Publication date is not valid.': { fa: 'تاریخ انتشار معتبر نیست.', ps: 'د خپرولو نېټه سمه نه ده.' },
        'Selected category does not exist.': { fa: 'دسته‌بندی انتخاب‌شده وجود ندارد.', ps: 'ټاکل شوې کټګوري نشته.' },
        'Choose a valid category.': { fa: 'یک دسته‌بندی معتبر انتخاب کنید.', ps: 'یوه سمه کټګوري وټاکئ.' },
        'Cover image must be an uploaded image from the media library.': { fa: 'تصویر جلد باید تصویری بارگذاری‌شده از کتابخانه رسانه‌ها باشد.', ps: 'د پوښ انځور باید له رسنیو کتابتون څخه پورته شوی انځور وي.' },
        'Cover image file was not found. Upload it again.': { fa: 'فایل تصویر جلد پیدا نشد. دوباره آن را بارگذاری کنید.', ps: 'د پوښ انځور فایل و نه موندل شو. بیا یې پورته کړئ.' },
        'This slug is already in use. Choose another one.': { fa: 'این اسلاگ قبلاً استفاده شده است. اسلاگ دیگری انتخاب کنید.', ps: 'دا سلاګ مخکې کارول شوی. بل وټاکئ.' },
        'This slug is already in use.': { fa: 'این اسلاگ قبلاً استفاده شده است.', ps: 'دا سلاګ مخکې کارول شوی.' },
        'Source URL must be a valid http:// or https:// address.': { fa: 'نشانی منبع باید یک آدرس معتبر http:// یا https:// باشد.', ps: 'د سرچینې URL باید سم http:// یا https:// پته وي.' },
        'Source URL must be at most {x} characters.': { fa: 'نشانی منبع باید حداکثر {x} کاراکتر باشد.', ps: 'د سرچینې URL باید تر ټولو ډېر {x} توري وي.' },
        'Category selected': { fa: 'دسته‌بندی انتخاب شد', ps: 'کټګوري وټاکل شوه' },
        'Publication date set': { fa: 'تاریخ انتشار تعیین شد', ps: 'د خپرولو نېټه وټاکل شوه' },
        'Publishing checklist': { fa: 'چک‌لیست انتشار', ps: 'د خپرولو چک لست' },
        'Ready to publish': { fa: 'آماده انتشار', ps: 'د خپرولو لپاره چمتو' },
        'Draft saved. Only signed-in staff can see it until you publish.': { fa: 'پیش‌نویس ذخیره شد. تا زمان انتشار فقط کارکنان واردشده می‌توانند آن را ببینند.', ps: 'مسوده خوندي شوه. تر خپرېدو پورې یوازې ننوتلي کارکوونکي یې لیدلی شي.' },
        'Changes saved. The live article has been updated.': { fa: 'تغییرات ذخیره شد. مقاله منتشرشده به‌روزرسانی شد.', ps: 'بدلونونه خوندي شول. خپره شوې مقاله تازه شوه.' },
        'Cover image uploaded. Remember to save the article.': { fa: 'تصویر جلد بارگذاری شد. یادتان باشد مقاله را ذخیره کنید.', ps: 'د پوښ انځور پورته شو. په یاد ولرئ چې مقاله خوندي کړئ.' },
        'It will be moved back to drafts and hidden from the public website immediately. Unsaved changes in this editor will be discarded.': { fa: 'این مقاله فوراً به پیش‌نویس‌ها بازگردانده و از وب‌سایت عمومی پنهان می‌شود. تغییرات ذخیره‌نشده در این ویرایشگر از بین می‌روند.', ps: 'دا مقاله به سمدلاسه بیرته مسودو ته وګرځول شي او له عام وېبسایټ څخه پټه شي. په دې سمونګر کې خوندي نه شوي بدلونونه له منځه ځي.' },
        'Keep live': { fa: 'فعال نگه دارید', ps: 'فعال وساتئ' },
        'The article could not be saved. Please try again.': { fa: 'مقاله ذخیره نشد. لطفاً دوباره تلاش کنید.', ps: 'مقاله خوندي نه شوه. مهرباني وکړئ بیا هڅه وکړئ.' },
        'The server did not return the uploaded image.': { fa: 'سرور تصویر بارگذاری‌شده را برنگرداند.', ps: 'سرور پورته شوی انځور بیرته راونه کړ.' },
        'The server returned an unexpected response.': { fa: 'سرور پاسخ غیرمنتظره برگرداند.', ps: 'سرور غیر متوقع ځواب راست کړ.' },
        'The cover image could not be uploaded.': { fa: 'تصویر جلد بارگذاری نشد.', ps: 'د پوښ انځور پورته نه شو.' },
        'Draft saved. Only signed-in staff can see it until you publish.': { fa: 'پیش‌نویس ذخیره شد. تا زمان انتشار فقط کارکنان واردشده می‌توانند آن را ببینند.', ps: 'مسوده خوندي شوه. تر خپرېدو پورې یوازې ننوتلي کارکوونکي یې لیدلی شي.' },
        'Slug may contain lowercase letters, numbers and single hyphens (2-120 characters).': { fa: 'اسلاگ فقط می‌تواند شامل حروف کوچک انگلیسی، اعداد و خط تیره (-) باشد (بین 2 تا 120 کاراکتر).', ps: 'سلاګ کولی شي یوازې کوچني انګلیسي توري، عددونه او یو لیکه (-) ولري (له 2 څخه تر 120 پورې توري).' },
        'Slug may contain lowercase letters, numbers and single hyphens (2-80 characters).': { fa: 'اسلاگ فقط می‌تواند شامل حروف کوچک انگلیسی، اعداد و خط تیره (-) باشد (بین 2 تا 80 کاراکتر).', ps: 'سلاګ کولی شي یوازې کوچني انګلیسي توري، عددونه او یو لیکه (-) ولري (له 2 څخه تر 80 پورې توري).' },

        /* Preview modal */
        'Article preview': { fa: 'پیش‌نمایش مقاله', ps: 'د مقالې مخکتنه' },
        'Preview language': { fa: 'زبان پیش‌نمایش', ps: 'د مخکتنې ژبه' },
        'Nothing is published from this preview.': { fa: 'از این پیش‌نمایش چیزی منتشر نمی‌شود.', ps: 'له دې مخکتنې هیڅ شی نه خپرېږي.' },
        'Nothing is published from this preview. This is how the article card looks on the website.': { fa: 'از این پیش‌نمایش چیزی منتشر نمی‌شود. کارت مقاله در وب‌سایت این‌گونه دیده می‌شود.', ps: 'له دې مخکتنې هیڅ شی نه خپرېږي. د مقاله کارت په وېبسایټ کې همداسې ښکاري.' },
        'Only signed-in administrators can see this preview.': { fa: 'فقط مدیران واردشده می‌توانند این پیش‌نمایش را ببینند.', ps: 'یوازې ننوتلي مدیران کولی شي دا مخکتنه وګوري.' },
        'Preparing preview…': { fa: 'آماده‌سازی پیش‌نمایش…', ps: 'مخکتنه چمتو کېږي…' },
        'The preview could not be loaded.': { fa: 'پیش‌نمایش بارگذاری نشد.', ps: 'مخکتنه بار نه شوه.' },
        'The preview could not be opened.': { fa: 'پیش‌نمایش باز نشد.', ps: 'مخکتنه پرانیستل نه شوه.' },
        'No full content has been written for this language yet.': { fa: 'هنوز متن کاملی برای این زبان نوشته نشده است.', ps: 'تر دې دمه دې ژبې لپاره بشپړ متن نه دی لیکل شوی.' },
        'Source:': { fa: 'منبع:', ps: 'سرچینه:' },

        /* Categories */
        'Loading categories…': { fa: 'در حال بارگذاری دسته‌بندی‌ها…', ps: 'کټګورۍ بارېږي…' },
        'Organize news updates so visitors can filter the homepage feed by topic.': { fa: 'به‌روزرسانی‌های خبری را سازمان‌دهی کنید تا بازدیدکنندگان بتوانند خوراک صفحه اصلی را بر اساس موضوع فیلتر کنند.', ps: 'د خبرونو تازه معلومات تنظیم کړئ څو لیدونکي وکولی شي د کور پاڼې خوراک د موضوع له مخې فلټر کړي.' },
        'New category': { fa: 'دسته‌بندی جدید', ps: 'نوې کټګوري' },
        'Only administrators can create, edit or delete categories. You can still assign existing categories when writing articles.': { fa: 'فقط مدیران می‌توانند دسته‌بندی‌ها را ایجاد، ویرایش یا حذف کنند. هنگام نوشتن مقالات همچنان می‌توانید دسته‌بندی‌های موجود را انتخاب کنید.', ps: 'یوازې مدیران کولی شي کټګورۍ جوړې، سمې یا حذف کړي. تاسو بیا هم کولی شئ د مقالو د لیکلو پر مهال موجودې کټګورۍ وټاکئ.' },
        'No categories yet': { fa: 'هنوز دسته‌بندی وجود ندارد', ps: 'تر دې دمه کټګوري نشته' },
        'Create your first category so articles can be organised and filtered on the website.': { fa: 'اولین دسته‌بندی خود را بسازید تا مقالات در وب‌سایت سازمان‌دهی و فیلتر شوند.', ps: 'خپله لومړنۍ کټګوري جوړه کړئ څو مقالې په وېبسایټ کې تنظیم او فلټر شي.' },
        'An administrator needs to create categories before articles can be published.': { fa: 'مدیر باید قبل از انتشار مقالات، دسته‌بندی‌ها را ایجاد کند.', ps: 'مدیر باید د مقالو له خپرېدو دمخه کټګورۍ جوړې کړي.' },
        'Categories could not be loaded': { fa: 'دسته‌بندی‌ها بارگذاری نشدند', ps: 'کټګورۍ بار نه شوې' },
        'Edit category': { fa: 'ویرایش دسته‌بندی', ps: 'کټګوري سمول' },
        'Create a category': { fa: 'ایجاد دسته‌بندی', ps: 'کټګوري جوړول' },
        'Create category': { fa: 'ایجاد دسته‌بندی', ps: 'کټګوري جوړول' },
        'Category name': { fa: 'نام دسته‌بندی', ps: 'د کټګورۍ نوم' },
        'e.g. Immigration News': { fa: 'مثلاً اخبار مهاجرت', ps: 'لکه د کډوالۍ خبرونه' },
        'The default name, used when a language name below is left blank.': { fa: 'نام پیش‌فرض که وقتی نام زبانی در زیر خالی گذاشته شود استفاده می‌شود.', ps: 'اصلي نوم چې کله لاندې د یوې ژبې نوم خالي وي کارول کیږي.' },
        'Lowercase letters, numbers and single hyphens. Used for the homepage category filter.': { fa: 'حروف کوچک انگلیسی، اعداد و خط تیره (-). برای فیلتر دسته‌بندی در صفحه اصلی استفاده می‌شود.', ps: 'کوچني انګلیسي توري، عددونه او یو لېنکه (-). د کور پاڼې د کټګورۍ فلټر لپاره کارول کیږي.' },
        'Category name is required.': { fa: 'نام دسته‌بندی الزامی است.', ps: 'د کټګورۍ نوم اړین دی.' },
        'Dari name': { fa: 'نام دری', ps: 'د دري نوم' },
        'Pashto name': { fa: 'نام پښتو', ps: 'د پښتو نوم' },
        'English name': { fa: 'نام انگلیسی', ps: 'د انګلیسي نوم' },
        'Category created.': { fa: 'دسته‌بندی ایجاد شد.', ps: 'کټګوري جوړه شوه.' },
        'Category updated.': { fa: 'دسته‌بندی به‌روزرسانی شد.', ps: 'کټګوري تازه شوه.' },
        'Category deleted.': { fa: 'دسته‌بندی حذف شد.', ps: 'کټګوري حذف شوه.' },
        'The category could not be saved. Please try again.': { fa: 'دسته‌بندی ذخیره نشد. لطفاً دوباره تلاش کنید.', ps: 'کټګوري خوندي نه شوه. مهرباني وکړئ بیا هڅه وکړئ.' },
        'The category could not be deleted.': { fa: 'دسته‌بندی حذف نشد.', ps: 'کټګوري حذف نه شوه.' },
        'Only administrators can manage categories.': { fa: 'فقط مدیران می‌توانند دسته‌بندی‌ها را مدیریت کنند.', ps: 'یوازې مدیران کولی شي کټګورۍ مدیریت کړي.' },
        'Only administrators can delete categories.': { fa: 'فقط مدیران می‌توانند دسته‌بندی‌ها را حذف کنند.', ps: 'یوازې مدیران کولی شي کټګورۍ حذف کړي.' },
        'Delete this category?': { fa: 'این دسته‌بندی حذف شود؟', ps: 'دا کټګوري حذف شي؟' },
        'Delete category': { fa: 'حذف دسته‌بندی', ps: 'کټګوري حذف کړئ' },
        'Keep category': { fa: 'نگه داشتن دسته‌بندی', ps: 'کټګوري وساتئ' },
        'Category not found.': { fa: 'دسته‌بندی یافت نشد.', ps: 'کټګوري و نه موندل شوه.' },
        'A category with this slug already exists.': { fa: 'دسته‌بندی با این اسلاگ قبلاً وجود دارد.', ps: 'په دې سلاګ سره کټګوري مخکې شتون لري.' },

        /* Media library */
        'Loading media library…': { fa: 'در حال بارگذاری کتابخانه رسانه‌ها…', ps: 'د رسنیو کتابتون بارېږي…' },
        'Upload image': { fa: 'بارگذاری تصویر', ps: 'انځور پورته کړئ' },
        'Upload cover images from your device, see where each image is used, and replace or remove files.': { fa: 'تصاویر جلد را از دستگاه خود بارگذاری کنید، ببینید هر تصویر کجا استفاده شده و فایل‌ها را جایگزین یا حذف کنید.', ps: 'د پوښ انځورونه له خپلې وسیلې پورته کړئ، وګورئ هر انځور چېرته کارول شوی او فایلونه بدل یا حذف یې کړئ.' },
        'Editors can upload and replace images. Only administrators can delete images from the library.': { fa: 'ویرایشگران می‌توانند تصاویر را بارگذاری و جایگزین کنند. فقط مدیران می‌توانند تصاویر را از کتابخانه حذف کنند.', ps: 'سمونګر کولی شي انځورونه پورته او بدل کړي. یوازې مدیران کولی شي انځورونه له کتابتون څخه حذف کړي.' },
        'Media library summary': { fa: 'خلاصه کتابخانه رسانه‌ها', ps: 'د رسنیو د کتابتون لنډیز' },
        'Uploaded images': { fa: 'تصاویر بارگذاری‌شده', ps: 'پورته شوي انځورونه' },
        'stored': { fa: 'ذخیره‌شده', ps: 'ذخیره شوی' },
        'image': { fa: 'تصویر', ps: 'انځور' },
        'images': { fa: 'تصویر', ps: 'انځور' },
        'Image': { fa: 'تصویر', ps: 'انځور' },
        'No images uploaded yet': { fa: 'هنوز تصویری بارگذاری نشده است', ps: 'تر دې دمه هیڅ انځور نه دی پورته شوی' },
        'Media library could not be loaded': { fa: 'کتابخانه رسانه‌ها بارگذاری نشد', ps: 'د رسنیو کتابتون بار نه شو' },
        'Copy URL': { fa: 'کپی نشانی', ps: 'URL کاپي کړئ' },
        'Replace': { fa: 'جایگزینی', ps: 'بدلول' },
        'Copy the public URL of this image': { fa: 'کپی نشانی عمومی این تصویر', ps: 'د دې انځور عام URL کاپي کړئ' },
        'Replace this image everywhere it is used': { fa: 'جایگزینی این تصویر در همه جاهایی که استفاده شده', ps: 'دا انځور هر چېرته چې کارول شوی بدل کړئ' },
        'Delete image': { fa: 'حذف تصویر', ps: 'انځور حذف کړئ' },
        'Not used by any article': { fa: 'در هیچ مقاله‌ای استفاده نشده', ps: 'په هیڅ مقاله کې نه کارول شوی' },
        'Choose an image file.': { fa: 'یک فایل تصویری انتخاب کنید.', ps: 'یو انځوریز فایل وټاکئ.' },
        'Unsupported image type. Use a JPG, PNG, WebP or GIF image.': { fa: 'نوع تصویر پشتیبانی نمی‌شود. از تصویر JPG، PNG، WebP یا GIF استفاده کنید.', ps: 'د انځور ډول نه ملاتړ کیږي. JPG، PNG، WebP یا GIF انځور وکاروئ.' },
        'The selected file is empty.': { fa: 'فایل انتخاب‌شده خالی است.', ps: 'ټاکل شوی فایل خالي دی.' },
        'The file picker is not available on this page.': { fa: 'انتخاب‌گر فایل در این صفحه در دسترس نیست.', ps: 'د فایل ټاکونکی په دې پاڼه کې نشته.' },
        'The image could not be uploaded.': { fa: 'تصویر بارگذاری نشد.', ps: 'انځور پورته نه شو.' },
        'The image could not be replaced.': { fa: 'تصویر جایگزین نشد.', ps: 'انځور بدل نه شو.' },
        'The image could not be deleted.': { fa: 'تصویر حذف نشد.', ps: 'انځور حذف نه شو.' },
        'Image deleted from the media library.': { fa: 'تصویر از کتابخانه رسانه‌ها حذف شد.', ps: 'انځور له رسنیو کتابتون څخه حذف شو.' },
        'Image URL copied to clipboard.': { fa: 'نشانی تصویر در کلیپ‌بورد کپی شد.', ps: 'د انځور URL په کلیپ بورډ کې کاپي شو.' },
        'Only administrators can delete images.': { fa: 'فقط مدیران می‌توانند تصاویر را حذف کنند.', ps: 'یوازې مدیران کولی شي انځورونه حذف کړي.' },
        'Delete this image permanently?': { fa: 'این تصویر برای همیشه حذف شود؟', ps: 'دا انځور تل لپاره حذف شي؟' },
        'Keep image': { fa: 'نگه داشتن تصویر', ps: 'انځور وساتئ' },
        'The selected image could not be processed.': { fa: 'پردازش تصویر انتخاب‌شده ممکن نشد.', ps: 'ټاکل شوی انځور پروسس نه شو.' },
        'Choose an image file to upload.': { fa: 'یک فایل تصویری برای بارگذاری انتخاب کنید.', ps: 'د پورته کولو لپاره یو انځوریز فایل وټاکئ.' },
        'The uploaded file is empty.': { fa: 'فایل بارگذاری‌شده خالی است.', ps: 'پورته شوی فایل خالي دی.' },
        'Unsupported or invalid image. Upload a JPG, PNG, WebP or GIF image.': { fa: 'تصویر پشتیبانی‌نشده یا نامعتبر است. یک تصویر JPG، PNG، WebP یا GIF بارگذاری کنید.', ps: 'نه ملاتړ شوی یا ناسم انځور. JPG، PNG، WebP یا GIF انځور پورته کړئ.' },
        'Image upload must use multipart/form-data.': { fa: 'بارگذاری تصویر باید با multipart/form-data انجام شود.', ps: 'د انځور پورته کول باید په multipart/form-data سره وي.' },
        'Image not found.': { fa: 'تصویر یافت نشد.', ps: 'انځور و نه موندل شو.' },
        'Review submitted applications, inspect selected services and update application and payment statuses.': { fa: 'درخواست‌های ثبت‌شده را بررسی کنید، خدمات انتخاب‌شده را ببینید و وضعیت درخواست و پرداخت را به‌روزرسانی کنید.', ps: 'ثبت شوې غوښتنې بیاکتنه کړئ، ټاکل شوي خدمتونه وګورئ او د غوښتنې او تادیې حالت تازه کړئ.' },
        'Job Opportunities': { fa: 'فرصت‌های شغلی', ps: 'کاري فرصتونه' },
        'Software Services': { fa: 'خدمات نرم‌افزاری', ps: 'سافټویر خدمتونه' },
        'Invalid image name.': { fa: 'نام تصویر نامعتبر است.', ps: 'د انځور نوم ناسم دی.' },
        'Requests & Payments': { fa: 'درخواست‌ها و پرداخت‌ها', ps: 'غوښتنې او تادیات' },
        'System': { fa: 'سیستم', ps: 'سیسټم' },
        'Humanitarian Visa': { fa: 'ویزای بشردوستانه', ps: 'بشردوستانه ویزه' },
        'Scholarships': { fa: 'بورسیه‌ها', ps: 'بورسۍ' },
        'Job Management': { fa: 'مدیریت فرصت‌های شغلی', ps: 'د کارونو مدیریت' },
        'Software Development': { fa: 'توسعه نرم‌افزار', ps: 'سافټویر جوړول' },
        'News Categories': { fa: 'دسته‌بندی‌های اخبار', ps: 'د خبرونو کټګورۍ' },
        'Applications & Orders': { fa: 'درخواست‌ها و سفارش‌ها', ps: 'غوښتنې او فرمایشونه' },
        'Payment Management': { fa: 'مدیریت پرداخت‌ها', ps: 'د تادیاتو مدیریت' },
        'HesabPay Settings': { fa: 'تنظیمات حساب‌پی', ps: 'د حساب پی تنظیمات' },
        'Website Settings': { fa: 'تنظیمات وب‌سایت', ps: 'د وېبسایټ تنظیمات' },
        'Administrator Management': { fa: 'مدیریت مدیران', ps: 'د مدیرانو مدیریت' },
        'Total news articles': { fa: 'مجموع مقالات خبری', ps: 'ټول خبرې مقالې' },
        'Visa programs': { fa: 'برنامه‌های ویزا', ps: 'د ویزې پروګرامونه' },
        'Job announcements': { fa: 'اعلان‌های شغلی', ps: 'کاري اعلانونه' },
        'Software services': { fa: 'خدمات نرم‌افزاری', ps: 'سافټویر خدمتونه' },
        'Applications': { fa: 'درخواست‌ها', ps: 'غوښتنې' },
        'Pending applications': { fa: 'درخواست‌های در انتظار', ps: 'په تمه غوښتنې' },
        'Completed applications': { fa: 'درخواست‌های تکمیل‌شده', ps: 'بشپړې شوې غوښتنې' },
        'Paid orders': { fa: 'سفارش‌های پرداخت‌شده', ps: 'تادیه شوي فرمایشونه' },
        'Pending payments': { fa: 'پرداخت‌های در انتظار', ps: 'په تمه تادیات' },
        'Dashboard overview': { fa: 'نمای کلی داشبورد', ps: 'د ډشبورډ عمومي کتنه' },
        'Applications overview': { fa: 'نمای کلی درخواست‌ها', ps: 'د غوښتنو عمومي کتنه' },
        'Payment overview': { fa: 'نمای کلی پرداخت‌ها', ps: 'د تادیاتو عمومي کتنه' },
        'Add countries and visa programs': { fa: 'افزودن کشورها و برنامه‌های ویزا', ps: 'هېوادونه او د ویزې پروګرامونه اضافه کړئ' },
        'Manage scholarship opportunities': { fa: 'مدیریت فرصت‌های بورسیه', ps: 'د بورسیو فرصتونه مدیریت کړئ' },
        'Publish and archive job announcements': { fa: 'انتشار و آرشیف اعلان‌های شغلی', ps: 'کاري اعلانونه خپاره او آرشیف کړئ' },
        'Manage software development services': { fa: 'مدیریت خدمات توسعه نرم‌افزار', ps: 'د سافټویر جوړولو خدمتونه مدیریت کړئ' },
        'Review and update submitted applications': { fa: 'بررسی و به‌روزرسانی درخواست‌های ثبت‌شده', ps: 'ثبت شوې غوښتنې بیاکتنه او تازه کړئ' },
        'Basic information': { fa: 'معلومات اساسی', ps: 'بنسټیز معلومات' },
        'Program details': { fa: 'جزئیات برنامه', ps: 'د پروګرام تفصیلات' },
        'Scholarship details': { fa: 'جزئیات بورسیه', ps: 'د بورسۍ تفصیلات' },
        'Job details': { fa: 'جزئیات شغل', ps: 'د دندې تفصیلات' },
        'Service details': { fa: 'جزئیات خدمت', ps: 'د خدمت تفصیلات' },
        'Publishing': { fa: 'انتشار', ps: 'خپرول' },
        'Country name': { fa: 'نام کشور', ps: 'د هېواد نوم' },
        'Country code (e.g. de)': { fa: 'کد کشور (مثلاً de)', ps: 'د هېواد کوډ (لکه de)' },
        'Country code (e.g. tr)': { fa: 'کد کشور (مثلاً tr)', ps: 'د هېواد کوډ (لکه tr)' },
        'Program title': { fa: 'عنوان برنامه', ps: 'د پروګرام سرلیک' },
        'Country flag image': { fa: 'تصویر پرچم کشور', ps: 'د هېواد بیرغ انځور' },
        'Cover image': { fa: 'تصویر جلد', ps: 'د پوښ انځور' },
        'Registration fee type': { fa: 'نوع فیس ثبت‌نام', ps: 'د ثبت فیس ډول' },
        'Individual': { fa: 'انفرادی', ps: 'انفرادي' },
        'Family': { fa: 'فامیلی', ps: 'کورنی' },
        'Individual fee': { fa: 'هزینه انفرادی', ps: 'انفرادي فیس' },
        'Family fee': { fa: 'هزینه فامیلی', ps: 'کورنی فیس' },
        'Default cart fee type': { fa: 'نوع فیس پیش‌فرض سبد', ps: 'د سبد اصلي فیس ډول' },
        'Special options': { fa: 'موارد ویژه', ps: 'ځانګړي انتخابونه' },
        'All countries — common fields': { fa: 'همه کشورها — فیلدهای مشترک', ps: 'ټول هېوادونه — ګډې څانګې' },
        'These fields are shown above all countries and apply the same values to every humanitarian visa program. Saving updates all countries together.': { fa: 'این فیلدها بالای همه کشورها نمایش داده می‌شوند و مقادیر یکسان را برای همه برنامه‌های ویزای بشردوستانه اعمال می‌کنند. ذخیره‌سازی همه کشورها را یک‌جا به‌روزرسانی می‌کند.', ps: 'دا څانګې د ټولو هېوادونو پورته ښکاري او ورته ارزښتونه د بشردوستانه ویزې هر پروګرام ته پلي کوي. خوندي کول ټول هېوادونه یوځای تازه کوي.' },
        'Special options (all countries)': { fa: 'موارد ویژه (همه کشورها)', ps: 'ځانګړي انتخابونه (ټول هېوادونه)' },
        'Add as many special options as needed. Each option can have a title, details/price and comma-separated choices. The same list is applied to every country.': { fa: 'هر تعداد موارد ویژه که لازم باشد اضافه کنید. هر مورد می‌تواند عنوان، جزئیات/قیمت و گزینه‌های جداشده با کامه داشته باشد. همین فهرست برای همه کشورها اعمال می‌شود.', ps: 'هر څومره ځانګړي انتخابونه چې اړتیا وي اضافه کړئ. هر انتخاب کولی شي سرلیک، تفصیلات/بیه او په کامه سره جلا شوي انتخابونه ولري. همدا لست هر هېواد ته پلي کیږي.' },
        'Save for all countries': { fa: 'ذخیره برای همه کشورها', ps: 'د ټولو هېوادونو لپاره خوندي کړئ' },
        'Fees must be valid positive numbers.': { fa: 'هزینه‌ها باید اعداد مثبت معتبر باشند.', ps: 'فیسونه باید سم مثبت عددونه وي.' },
        'There are no visa countries to update yet.': { fa: 'هنوز هیچ کشور ویزایی برای به‌روزرسانی وجود ندارد.', ps: 'تر دې دمه د تازه کولو لپاره هېڅ ویزې هېواد نشته.' },
        'The common visa fields could not be saved for all countries.': { fa: 'فیلدهای مشترک ویزا برای همه کشورها ذخیره نشد.', ps: 'د ویزې ګډې څانګې د ټولو هېوادونو لپاره خوندي نه شوې.' },
        'Add special option': { fa: 'افزودن مورد ویژه', ps: 'ځانګړی انتخاب اضافه کړئ' },
        'Option title': { fa: 'عنوان گزینه', ps: 'د انتخاب سرلیک' },
        'Price / details': { fa: 'قیمت / جزئیات', ps: 'بیه / تفصیلات' },
        'Choices (comma separated)': { fa: 'گزینه‌ها (با کامه جدا کنید)', ps: 'انتخابونه (په کامه سره جلا کړئ)' },
        'No special options yet.': { fa: 'هنوز مورد ویژه‌ای وجود ندارد.', ps: 'لا ځانګړي انتخابونه نشته.' },
        'Move option up': { fa: 'انتقال گزینه به بالا', ps: 'انتخاب پورته لېږدول' },
        'Move option down': { fa: 'انتقال گزینه به پایین', ps: 'انتخاب لاندې لېږدول' },
        'Remove option': { fa: 'حذف گزینه', ps: 'انتخاب لرې کول' },
        'Add as many special options as needed (for example women\'s special category, price or notes). Each option is displayed on the public visa card and permanent page.': { fa: 'هر تعداد موارد ویژه که لازم باشد اضافه کنید (مثلاً دسته ویژه بانوان، قیمت یا یادداشت). هر مورد در کارت عمومی ویزا و صفحه دائمی نمایش داده می‌شود.', ps: 'هر څومره ځانګړي انتخابونه چې اړتیا وي اضافه کړئ (لکه د ښځو ځانګړې کټګوري، بیه یا یادښتونه). هر انتخاب په عامه ویزې کارت او دایمي پاڼه کې ښکاري.' },
        'Registration fee': { fa: 'فیس ثبت‌نام', ps: 'د ثبت فیس' },
        'Currency': { fa: 'واحد پول', ps: 'پیسې' },
        'Short description': { fa: 'خلاصه کوتاه', ps: 'لنډیز' },
        'Program information': { fa: 'معلومات برنامه', ps: 'د پروګرام معلومات' },
        'Eligibility requirements': { fa: 'شرایط واجد شرایط بودن', ps: 'د وړتیا شرایط' },
        'Application conditions': { fa: 'شرایط درخواست', ps: 'د غوښتنې شرایط' },
        'Required documents': { fa: 'اسناد مورد نیاز', ps: 'اړین اسناد' },
        'Application instructions': { fa: 'رهنمودهای درخواست', ps: 'د غوښتنې لارښوونې' },
        'Scholarship title': { fa: 'عنوان بورسیه', ps: 'د بورسۍ سرلیک' },
        'Destination country': { fa: 'کشور مقصد', ps: 'مقصد هېواد' },
        'Education level': { fa: 'سطح تحصیلی', ps: 'د زده کړې کچه' },
        'Application deadline': { fa: 'آخرین مهلت درخواست', ps: 'د غوښتنې وروستۍ نېټه' },
        'Visa Guide registration fee': { fa: 'فیس ثبت‌نام ویزا گاید', ps: 'د ویزا ګایډ د ثبت فیس' },
        'Description': { fa: 'توضیحات', ps: 'تشریح' },
        'Benefits and funding': { fa: 'مزایا و بودجه', ps: 'ګټې او بودیجه' },
        'Job title': { fa: 'عنوان شغل', ps: 'د دندې سرلیک' },
        'Organization / Company': { fa: 'سازمان / شرکت', ps: 'اداره / شرکت' },
        'Company logo': { fa: 'لوگوی شرکت', ps: 'د شرکت لوګو' },
        'Country': { fa: 'کشور', ps: 'هېواد' },
        'Location': { fa: 'موقعیت', ps: 'ځای' },
        'Employment type': { fa: 'نوع استخدام', ps: 'د استخدام ډول' },
        'Job category': { fa: 'دسته‌بندی شغل', ps: 'د دندې کټګوري' },
        'Visa Guide registration fee (0 = no paid service)': { fa: 'فیس ثبت‌نام ویزا گاید (0 = بدون خدمت پرداختی)', ps: 'د ویزا ګایډ د ثبت فیس (0 = بې تادیې خدمت)' },
        'Salary': { fa: 'معاش', ps: 'معاش' },
        'Contact information': { fa: 'معلومات تماس', ps: 'د اړیکې معلومات' },
        'Application link': { fa: 'لینک درخواست', ps: 'د غوښتنې لینک' },
        'Job description': { fa: 'شرح وظیفه', ps: 'د دندې تشریح' },
        'Responsibilities': { fa: 'وظایف و مسئولیت‌ها', ps: 'دندې او مسؤلیتونه' },
        'Qualifications and requirements': { fa: 'شرایط و صلاحیت‌ها', ps: 'شرایط او وړتیاوې' },
        'Application procedure': { fa: 'طرز درخواست', ps: 'د غوښتنې طریقه' },
        'Service title': { fa: 'عنوان خدمت', ps: 'د خدمت سرلیک' },
        'Service category': { fa: 'دسته‌بندی خدمت', ps: 'د خدمت کټګوري' },
        'Service image': { fa: 'تصویر خدمت', ps: 'د خدمت انځور' },
        'Price': { fa: 'قیمت', ps: 'بیه' },
        'Estimated delivery time': { fa: 'زمان تخمینی تحویل', ps: 'د سپارلو اټکلي وخت' },
        'Service description': { fa: 'توضیحات خدمت', ps: 'د خدمت تشریح' },
        'Available features': { fa: 'ویژگی‌های موجود', ps: 'شته ځانګړتیاوې' },
        'Project process': { fa: 'مراحل پروژه', ps: 'د پروژې پړاوونه' },
        'Status': { fa: 'وضعیت', ps: 'حالت' },
        'Sort order': { fa: 'ترتیب نمایش', ps: 'د ښودلو ترتیب' },
        'Draft': { fa: 'پیش‌نویس', ps: 'مسوده' },
        'Published': { fa: 'منتشرشده', ps: 'خپور' },
        'Archived': { fa: 'آرشیف‌شده', ps: 'آرشیف شوی' },
        'Cancel': { fa: 'لغو', ps: 'لغوه' },
        'Save changes': { fa: 'ذخیره تغییرات', ps: 'بدلونونه خوندي کړئ' },
        'Create': { fa: 'ایجاد', ps: 'جوړول' },
        'Add New': { fa: 'افزودن مورد جدید', ps: 'نوی اضافه کړئ' },
        'No visa programs yet': { fa: 'هنوز برنامه ویزا وجود ندارد', ps: 'لا د ویزې پروګرام نشته' },
        'Click "Add New" to create the first humanitarian visa program.': { fa: 'برای ایجاد اولین برنامه ویزای بشردوستانه روی «افزودن مورد جدید» کلیک کنید.', ps: 'د لومړي بشردوستانه ویزې پروګرام جوړولو لپاره «نوی اضافه کړئ» کېکاږئ.' },
        'No scholarships yet': { fa: 'هنوز بورسیه‌ای وجود ندارد', ps: 'لا بورسه نشته' },
        'Click "Add New" to create the first scholarship opportunity.': { fa: 'برای ایجاد اولین فرصت بورسیه روی «افزودن مورد جدید» کلیک کنید.', ps: 'د لومړي بورس فرصت جوړولو لپاره «نوی اضافه کړئ» کېکاږئ.' },
        'No job announcements yet': { fa: 'هنوز اعلان شغلی وجود ندارد', ps: 'لا کاري اعلان نشته' },
        'Click "Add New" to publish the first job announcement.': { fa: 'برای انتشار اولین اعلان شغلی روی «افزودن مورد جدید» کلیک کنید.', ps: 'د لومړي کاري اعلان خپرولو لپاره «نوی اضافه کړئ» کېکاږئ.' },
        'No software services yet': { fa: 'هنوز خدمت نرم‌افزاری وجود ندارد', ps: 'لا سافټویر خدمت نشته' },
        'Click "Add New" to create the first software service.': { fa: 'برای ایجاد اولین خدمت نرم‌افزاری روی «افزودن مورد جدید» کلیک کنید.', ps: 'د لومړي سافټویر خدمت جوړولو لپاره «نوی اضافه کړئ» کېکاږئ.' },
        'No items match these filters': { fa: 'هیچ موردی با این فیلترها مطابقت ندارد', ps: 'هیڅ توکی له دې فلټرونو سره سمون نه لري' },
        'Try a different keyword or status.': { fa: 'کلمه کلیدی یا وضعیت دیگری را امتحان کنید.', ps: 'بله کلیمه یا حالت وآزمایئ.' },
        'Search items…': { fa: 'جستجوی موارد…', ps: 'توکي ولټوئ…' },
        'Search items': { fa: 'جستجوی موارد', ps: 'توکي لټول' },
        'All statuses': { fa: 'همه وضعیت‌ها', ps: 'ټول حالتونه' },
        'Details': { fa: 'جزئیات', ps: 'تفصیلات' },
        'Humanitarian Visa Management': { fa: 'مدیریت ویزای بشردوستانه', ps: 'د بشردوستانه ویزې مدیریت' },
        'Scholarship Management': { fa: 'مدیریت بورسیه‌ها', ps: 'د بورسیو مدیریت' },
        'Job Announcement Management': { fa: 'مدیریت اعلان‌های شغلی', ps: 'د کاري اعلانونو مدیریت' },
        'Software Development Management': { fa: 'مدیریت توسعه نرم‌افزار', ps: 'د سافټویر جوړولو مدیریت' },
        'Manage destination countries and humanitarian visa programs. Published programs appear automatically on the Humanitarian Visa page.': { fa: 'کشورهای مقصد و برنامه‌های ویزای بشردوستانه را مدیریت کنید. برنامه‌های منتشرشده به‌صورت خودکار در صفحه ویزای بشردوستانه نمایش داده می‌شوند.', ps: 'مقصد هېوادونه او د بشردوستانه ویزې پروګرامونه مدیریت کړئ. خپاره شوي پروګرامونه په اتوماتیک ډول په بشردوستانه ویزې پاڼه کې ښکاري.' },
        'Manage education levels, deadlines, requirements and registration fees. Published scholarships appear automatically on the Scholarships page.': { fa: 'سطوح تحصیلی، مهلت‌ها، شرایط و فیس‌های ثبت‌نام را مدیریت کنید. بورسیه‌های منتشرشده به‌صورت خودکار در صفحه بورسیه‌ها نمایش داده می‌شوند.', ps: 'د زده کړې کچې، نېټې، شرایط او د ثبت فیسونه مدیریت کړئ. خپرې شوې بورسۍ په اتوماتیک ډول په بورسیو پاڼه کې ښکاري.' },
        'Manage job announcements, deadlines, requirements and optional paid registration services. Published jobs appear automatically on the Job Opportunities page.': { fa: 'اعلان‌های شغلی، مهلت‌ها، شرایط و خدمات پرداختی ثبت‌نام را مدیریت کنید. مشاغل منتشرشده به‌صورت خودکار در صفحه فرصت‌های شغلی نمایش داده می‌شوند.', ps: 'کاري اعلانونه، نېټې، شرایط او اختیاري تادیه‌لرونکي ثبت خدمتونه مدیریت کړئ. خپاره شوي کاري اعلانونه په اتوماتیک ډول په کاري فرصتونو پاڼه کې ښکاري.' },
        'Manage software development categories, prices, delivery times and details. Published services appear automatically on the Software Development page.': { fa: 'دسته‌بندی‌ها، قیمت‌ها، زمان تحویل و جزئیات توسعه نرم‌افزار را مدیریت کنید. خدمات منتشرشده به‌صورت خودکار در صفحه توسعه نرم‌افزار نمایش داده می‌شوند.', ps: 'د سافټویر جوړولو کټګورۍ، بیې، سپارلو وختونه او تفصیلات مدیریت کړئ. خپاره شوي خدمتونه په اتوماتیک ډول په سافټویر جوړولو پاڼه کې ښکاري.' },
        'Standard registration fees: Individual': { fa: 'فیس‌های استاندارد ثبت‌نام: انفرادی', ps: 'د ثبت معیاري فیسونه: انفرادي' },
        '· Family': { fa: '· فامیلی', ps: '· کورنی' },
        '. Choose the fee type for this program; the fee is added to the customer cart.': { fa: '. نوع فیس این برنامه را انتخاب کنید؛ فیس به سبد مشتری اضافه می‌شود.', ps: '. د دې پروګرام فیس ډول وټاکئ؛ فیس د مراجعینو سبد ته اضافه کیږي.' },
        '. Both fees are shown on the public visa page. The default cart fee type decides which fee is added to the cart; add special options below.': { fa: '. هر دو فیس در صفحه عمومی ویزا نمایش داده می‌شوند. نوع فیس پیش‌فرض سبد تعیین می‌کند کدام فیس به سبد مشتری اضافه شود؛ موارد ویژه را در پایین اضافه کنید.', ps: '. دواړه فیسونه په عامه ویزې پاڼه کې ښکاري. د سبد اصلي فیس ډول ټاکي چې کوم فیس د مراجع سبد ته اضافه شي؛ ځانګړي انتخابونه لاندې اضافه کړئ.' },
        'Default registration fee per country:': { fa: 'فیس پیش‌فرض ثبت‌نام برای هر کشور:', ps: 'د هر هېواد لپاره د ثبت اصلي فیس:' },
        '(editable per scholarship).': { fa: '(برای هر بورسیه قابل ویرایش است).', ps: '(د هرې بورسۍ لپاره د سمون وړ).' },
        'Default registration fee:': { fa: 'فیس پیش‌فرض ثبت‌نام:', ps: 'د ثبت اصلي فیس:' },
        '. Set fee to 0 to disable the paid registration icon for this job.': { fa: '. برای غیرفعال کردن آیکون ثبت‌نام پرداختی این شغل، فیس را 0 قرار دهید.', ps: '. د دې دندې د تادیې ثبت آیکون غیرفعالولو لپاره فیس 0 کړئ.' },
        'Default registration fees (AFN)': { fa: 'فیس‌های پیش‌فرض ثبت‌نام (افغانی)', ps: 'د ثبت اصلي فیسونه (افغانۍ)' },
        'Humanitarian visa — Individual': { fa: 'ویزای بشردوستانه — انفرادی', ps: 'بشردوستانه ویزه — انفرادي' },
        'Humanitarian visa — Family': { fa: 'ویزای بشردوستانه — فامیلی', ps: 'بشردوستانه ویزه — کورنی' },
        'Scholarship registration (per country)': { fa: 'ثبت‌نام بورسیه (برای هر کشور)', ps: 'د بورسۍ ثبت (هر هېواد لپاره)' },
        'Job opportunity registration': { fa: 'ثبت‌نام فرصت شغلی', ps: 'د کاري فرصت ثبت' },
        'Total applications': { fa: 'مجموع درخواست‌ها', ps: 'ټولې غوښتنې' },
        'Under Review': { fa: 'تحت بررسی', ps: 'تر څېړنې لاندې' },
        'Completed': { fa: 'تکمیل‌شده', ps: 'بشپړه شوې' },
        'Reference': { fa: 'شماره مرجع', ps: 'مرجع' },
        'Applicant': { fa: 'درخواست‌دهنده', ps: 'غوښتونکی' },
        'Items': { fa: 'اقلام', ps: 'توکي' },
        'Total': { fa: 'مجموع', ps: 'ټول' },
        'Application status': { fa: 'وضعیت درخواست', ps: 'د غوښتنې حالت' },
        'Payment': { fa: 'پرداخت', ps: 'تادیه' },
        'Created': { fa: 'تاریخ ایجاد', ps: 'جوړ شوی' },
        'Actions': { fa: 'عملیات', ps: 'کړنې' },
        'Paid': { fa: 'پرداخت‌شده', ps: 'تادیه شوې' },
        'Failed': { fa: 'ناموفق', ps: 'ناکامه' },
        'Refunded': { fa: 'مسترد شده', ps: 'بېرته ورکړل شوې' },
        'All application statuses': { fa: 'همه وضعیت‌های درخواست', ps: 'ټول د غوښتنې حالتونه' },
        'All payment statuses': { fa: 'همه وضعیت‌های پرداخت', ps: 'ټول د تادیې حالتونه' },
        'Filter by application status': { fa: 'فیلتر بر اساس وضعیت درخواست', ps: 'د غوښتنې حالت له مخې فلټر' },
        'Filter by payment status': { fa: 'فیلتر بر اساس وضعیت پرداخت', ps: 'د تادیې حالت له مخې فلټر' },
        'Search applications': { fa: 'جستجوی درخواست‌ها', ps: 'غوښتنې ولټوئ' },
        'Search reference, name, phone or email…': { fa: 'جستجوی شماره مرجع، نام، تلفون یا ایمیل…', ps: 'مرجع، نوم، تلیفون یا ایمیل ولټوئ…' },
        'No applications yet': { fa: 'هنوز درخواستی وجود ندارد', ps: 'لا غوښتنه نشته' },
        'No applications match these filters': { fa: 'هیچ درخواستی با این فیلترها مطابقت ندارد', ps: 'هیڅ غوښتنه له دې فلټرونو سره سمون نه لري' },
        'Submitted applications from the website will appear here automatically.': { fa: 'درخواست‌های ثبت‌شده از وب‌سایت به‌صورت خودکار در اینجا نمایش داده می‌شوند.', ps: 'له وېبسایټ څخه ثبت شوې غوښتنې به په اتوماتیک ډول دلته ښکاره شي.' },
        'Application': { fa: 'درخواست', ps: 'غوښتنه' },
        'Applicant:': { fa: 'درخواست‌دهنده:', ps: 'غوښتونکی:' },
        'Submitted:': { fa: 'زمان ثبت:', ps: 'د ثبت وخت:' },
        'Notes:': { fa: 'توضیحات:', ps: 'یادښتونه:' },
        'Selected services': { fa: 'خدمات انتخاب‌شده', ps: 'ټاکل شوي خدمتونه' },
        'No items': { fa: 'هیچ موردی وجود ندارد', ps: 'هیڅ توکی نشته' },
        'Payment status': { fa: 'وضعیت پرداخت', ps: 'د تادیې حالت' },
        'Admin note': { fa: 'یادداشت مدیر', ps: 'د مدیر یادښت' },
        'Changing the payment status here is a manual administrative action and creates an audit record. Real HesabPay payments must only be marked Paid after verified payment-provider confirmation.': { fa: 'تغییر وضعیت پرداخت در اینجا یک اقدام دستی مدیریتی است و سابقه حسابرسی ایجاد می‌کند. پرداخت‌های واقعی حساب‌پی فقط پس از تأیید تأییدشده ارائه‌دهنده پرداخت باید «پرداخت‌شده» ثبت شوند.', ps: 'دلته د تادیې حالت بدلول یو لاسي اداري اقدام دی او د حسابرسۍ ریکارډ جوړوي. ریښتیني د حساب پی تادیات باید یوازې د تادیې چمتوکوونکي له تصدیق وروسته «تادیه شوې» وښودل شي.' },
        'View application': { fa: 'مشاهده درخواست', ps: 'غوښتنه وګورئ' },
        'Delete application': { fa: 'حذف درخواست', ps: 'غوښتنه حذف کړئ' },
        'No orders yet': { fa: 'هنوز سفارشی وجود ندارد', ps: 'لا فرمایش نشته' },
        'Submitted applications will appear here.': { fa: 'درخواست‌های ثبت‌شده در اینجا نمایش داده می‌شوند.', ps: 'ثبت شوې غوښتنې به دلته ښکاره شي.' },
        'No payment transactions yet': { fa: 'هنوز تراکنش پرداختی وجود ندارد', ps: 'لا د تادیې معامله نشته' },
        'Verified HesabPay transactions will appear here after integration.': { fa: 'تراکنش‌های تأییدشده حساب‌پی پس از اتصال در اینجا نمایش داده می‌شوند.', ps: 'د حساب پی تصدیق شوې معاملې به د اتصال وروسته دلته ښکاره شي.' },
        'Orders and payment status': { fa: 'سفارش‌ها و وضعیت پرداخت', ps: 'فرمایشونه او د تادیې حالت' },
        'Open an application to update its payment status or review details.': { fa: 'برای به‌روزرسانی وضعیت پرداخت یا بررسی جزئیات، یک درخواست را باز کنید.', ps: 'د تادیې حالت تازه کولو یا تفصیلاتو کتلو لپاره یوه غوښتنه پرانیزئ.' },
        'Payment transactions': { fa: 'تراکنش‌های پرداختی', ps: 'د تادیې معاملې' },
        'Provider records and manual audit entries.': { fa: 'سوابق ارائه‌دهنده و ثبت‌های حسابرسی دستی.', ps: 'د چمتوکوونکي ریکارډونه او لاسي حسابرسي ننوتنې.' },
        'Provider': { fa: 'ارائه‌دهنده', ps: 'چمتوکوونکی' },
        'Amount': { fa: 'مبلغ', ps: 'مبلغ' },
        'Date': { fa: 'تاریخ', ps: 'نېټه' },
        'Paid amount': { fa: 'مبلغ پرداخت‌شده', ps: 'تادیه شوې مبلغ' },
        'Pending amount': { fa: 'مبلغ در انتظار', ps: 'په تمه مبلغ' },
        'Failed payments': { fa: 'پرداخت‌های ناموفق', ps: 'ناکامې تادیات' },
        'Track payment statuses of orders and payment transaction records. HesabPay online payment is not enabled until official API credentials are configured.': { fa: 'وضعیت پرداخت سفارش‌ها و سوابق تراکنش‌ها را پیگیری کنید. پرداخت آنلاین حساب‌پی تا زمان تنظیم اطلاعات رسمی API فعال نیست.', ps: 'د فرمایشونو د تادیې حالتونه او د معاملو ریکارډونه تعقیب کړئ. د حساب پی آنلاین تادیه تر هغه فعاله نه ده چې رسمي API معلومات تنظیم شي.' },
        'Payment integration architecture and secure configuration placeholders. Official HesabPay API details have not been provided yet.': { fa: 'ساختار اتصال پرداخت و جایگاه‌های تنظیمات امن. اطلاعات رسمی API حساب‌پی هنوز ارائه نشده است.', ps: 'د تادیې د اتصال جوړښت او خوندي تنظیمات ځایونه. د حساب پی رسمي API معلومات لا نه دي ورکړل شوي.' },
        'Not configured': { fa: 'تنظیم نشده', ps: 'نه دی تنظیم شوی' },
        'Integration status: not configured.': { fa: 'وضعیت اتصال: تنظیم نشده.', ps: 'د اتصال حالت: نه دی تنظیم شوی.' },
        'No fake payment endpoint or simulated success is used. Applications are saved with payment status': { fa: 'هیچ درگاه پرداخت ساختگی یا موفقیت شبیه‌سازی‌شده استفاده نمی‌شود. درخواست‌ها با وضعیت پرداخت ذخیره می‌شوند:', ps: 'هیچ جعلي د تادیې پایځه یا سمیول شوې بریالیتوب نه کارول کیږي. غوښتنې د تادیې حالت سره خوندي کیږي' },
        'and are never marked Paid automatically. Real payment creation, verification and callback handling will be implemented inside a secure server-side Supabase Edge Function (': { fa: 'و هرگز به‌صورت خودکار «پرداخت‌شده» علامت‌گذاری نمی‌شوند. ایجاد پرداخت واقعی، تأیید و مدیریت پاسخ (callback) در یک Edge Function امن سمت سرور Supabase پیاده‌سازی خواهد شد (', ps: 'او هیڅکله په اتوماتیک ډول «تادیه شوې» نه نښه کیږي. د ریښتیني تادیې جوړول، تصدیق او د ځواب مدیریت به د سرور په خوندي Supabase Edge Function کې پلي شي (' },
        ') once official HesabPay API/APL documentation and credentials are provided.': { fa: ') به‌محض ارائه اسناد رسمی API/APL و اطلاعات دسترسی حساب‌پی.', ps: ') سمدلاسه چې د حساب پی رسمي API/APL اسناد او لاسرسی معلومات ورکړل شي.' },
        'Non-secret display settings': { fa: 'تنظیمات نمایشی غیرمحرمانه', ps: 'غیر محرم ښودنې تنظیمات' },
        'Safe to manage from the dashboard. These values are stored in the database; secrets are never stored or returned here.': { fa: 'مدیریت از داشبورد امن است. این مقادیر در دیتابیس ذخیره می‌شوند؛ اطلاعات محرمانه هرگز در اینجا ذخیره یا برگردانده نمی‌شوند.', ps: 'له ډشبورډ څخه مدیریت یې خوندي دی. دا ارزښتونه په ډېټابیس کې ذخیره کیږي؛ محرم معلومات هیڅکله دلته نه ذخیره او نه بیرته ورکول کیږي.' },
        'Provider label': { fa: 'نام نمایشی ارائه‌دهنده', ps: 'د چمتوکوونکي نښه' },
        'Payment instructions for applicants': { fa: 'رهنمودهای پرداخت برای درخواست‌دهندگان', ps: 'د غوښتونکو لپاره د تادیې لارښوونې' },
        'Activation': { fa: 'فعال‌سازی', ps: 'فعالول' },
        'Online payment stays disabled until the backend integration is fully configured and verified.': { fa: 'پرداخت آنلاین تا زمان تکمیل و تأیید اتصال بک‌اند غیرفعال می‌ماند.', ps: 'آنلاین تادیه تر هغه غیرفعاله پاتې کیږي چې د بک‌انډ اتصال بشپړ او تصدیق شي.' },
        'Enable HesabPay online payment (disabled until official API credentials are configured)': { fa: 'فعال‌سازی پرداخت آنلاین حساب‌پی (تا تنظیم اطلاعات رسمی API غیرفعال است)', ps: 'د حساب پی آنلاین تادیه فعالول (تر رسمي API معلومات تنظیمېدو غیرفعال دی)' },
        'Required server-side environment variables (placeholders)': { fa: 'متغیرهای محیطی الزامی سمت سرور (جایگاه‌ها)', ps: 'د سرور اړین محیطي متغیرونه (ځایونه)' },
        'Store real values only as secure Supabase Edge Function secrets or server environment variables — never in HTML, frontend JavaScript, browser storage, public APIs or Git.': { fa: 'مقادیر واقعی را فقط به‌عنوان اسرار امن Edge Function سوپابیس یا متغیرهای محیطی سرور نگهداری کنید — هرگز در HTML، جاوااسکریپت فرانت‌اند، حافظه مرورگر، API‌های عمومی یا Git قرار ندهید.', ps: 'ریښتیني ارزښتونه یوازې د Supabase Edge Function خوندي اسرار یا د سرور محیطي متغیرونو په توګه وساتئ — هیڅکله یې په HTML، فرانت‌اند JavaScript، براوزر حافظه، عام API یا Git کې مه ځایوئ.' },
        'Callback path placeholder:': { fa: 'مسیر نمونه پاسخ (callback):', ps: 'د ځواب نمونې لار (callback):' },
        'Server module:': { fa: 'ماژول سرور:', ps: 'د سرور ماډل:' },
        '(scaffold only; no provider endpoints invented).': { fa: '(فقط اسکلت؛ هیچ آدرس ارائه‌دهنده‌ای ابداع نشده است).', ps: '(یوازې سکیفولډ؛ د چمتوکوونکي هیڅ پایځه نه ده جوړه شوې).' },
        'Save settings': { fa: 'ذخیره تنظیمات', ps: 'تنظیمات خوندي کړئ' },
        'Site identity, contact/WhatsApp details and default registration fee presets. Changes appear automatically on the public website.': { fa: 'هویت سایت، معلومات تماس/واتساپ و نرخ‌های پیش‌فرض ثبت‌نام. تغییرات به‌صورت خودکار در وب‌سایت عمومی نمایش داده می‌شوند.', ps: 'د سایټ هویت، د اړیکې/واټساپ معلومات او د ثبت اصلي فیس نمونې. بدلونونه په اتوماتیک ډول په عام وېبسایټ کې ښکاري.' },
        'Site identity': { fa: 'هویت سایت', ps: 'د سایټ هویت' },
        'Shown in page titles, the navigation sheet and public service pages.': { fa: 'در عنوان صفحات، منوی ناوبری و صفحات خدمات عمومی نمایش داده می‌شود.', ps: 'په پاڼو سرلیکونو، لارښود شیټ او عام خدمتونو پاڼو کې ښکاري.' },
        'Site name': { fa: 'نام سایت', ps: 'د سایټ نوم' },
        'Contact & WhatsApp': { fa: 'تماس و واتساپ', ps: 'اړیکه او واټساپ' },
        'Used by the WhatsApp action on every service card and the contact links on public pages.': { fa: 'در دکمه واتساپ هر کارت خدمت و لینک‌های تماس صفحات عمومی استفاده می‌شود.', ps: 'د هر خدمت کارت د واټساپ تڼۍ او د عامو پاڼو د اړیکې لینکونو لپاره کارول کیږي.' },
        'WhatsApp number (display)': { fa: 'شماره واتساپ (نمایشی)', ps: 'د واټساپ شمېره (ښودل)' },
        'WhatsApp link': { fa: 'لینک واتساپ', ps: 'د واټساپ لینک' },
        'Contact email': { fa: 'ایمیل تماس', ps: 'د اړیکې ایمیل' },
        'Contact phone': { fa: 'تلفون تماس', ps: 'د اړیکې تلیفون' },
        'Localization': { fa: 'بومی‌سازی', ps: 'ځایي کول' },
        'Default currency': { fa: 'واحد پول پیش‌فرض', ps: 'اصلي پیسې' },
        'Default language': { fa: 'زبان پیش‌فرض', ps: 'اصلي ژبه' },
        'These presets are used when creating new programs. Each visa/scholarship/job can still be configured individually in its management section.': { fa: 'این نرخ‌های پیش‌فرض هنگام ایجاد برنامه‌های جدید استفاده می‌شوند. هر ویزا، بورسیه و شغل را می‌توان به‌صورت جداگانه در بخش مدیریت آن تنظیم کرد.', ps: 'دا نمونې د نویو پروګرامونو جوړولو پر مهال کارول کیږي. هر ویزه، بورسه او دنده لا هم په خپله مدیریتي برخه کې جدا جدا تنظیم کېدای شي.' },
        'Create and manage administrator and editor accounts. New accounts can sign in with their username and password immediately.': { fa: 'حساب‌های مدیر و ویرایشگر را ایجاد و مدیریت کنید. حساب‌های جدید می‌توانند فوراً با نام کاربری و رمز عبور وارد شوند.', ps: 'د مدیر او سمونګر حسابونه جوړ او مدیریت کړئ. نوي حسابونه کولی شي سمدلاسه د کارن نوم او پټ نوم سره ننوځي.' },
        'Add Administrator': { fa: 'افزودن مدیر', ps: 'مدیر اضافه کړئ' },
        'Username': { fa: 'نام کاربری', ps: 'کارن نوم' },
        'Password': { fa: 'رمز عبور', ps: 'پټ نوم' },
        'New password (leave blank to keep current)': { fa: 'رمز عبور جدید (برای حفظ رمز فعلی خالی بگذارید)', ps: 'نوی پټ نوم (د اوسني ساتلو لپاره یې خالي پرېږدئ)' },
        'Leave blank to keep the current password': { fa: 'برای حفظ رمز فعلی خالی بگذارید', ps: 'د اوسني پټ نوم ساتلو لپاره یې خالي پرېږدئ' },
        'At least 8 characters': { fa: 'حداقل ۸ کاراکتر', ps: 'لږ تر لږه ۸ توري' },
        'Role': { fa: 'نقش', ps: 'رول' },
        'Administrator (full access)': { fa: 'مدیر (دسترسی کامل)', ps: 'مدیر (بشپړ لاسرسی)' },
        'Editor (content only)': { fa: 'ویرایشگر (فقط محتوا)', ps: 'سمونګر (یوازې منځپانګه)' },
        'Create account': { fa: 'ایجاد حساب', ps: 'حساب جوړول' },
        'Edit Administrator': { fa: 'ویرایش مدیر', ps: 'مدیر سمول' },
        'Sign-in username. The account email becomes <username>@vgaf.local.': { fa: 'نام کاربری ورود. ایمیل حساب به‌صورت <username>@vgaf.local می‌شود.', ps: 'د ننوتلو کارن نوم. د حساب ایمیل <username>@vgaf.local کیږي.' },
        'letters, numbers, dots, dashes or underscores': { fa: 'حروف، اعداد، نقطه، خط تیره یا زیرخط', ps: 'توري، عددونه، ټکي، لیکې یا لاندې کرښې' },
        'Last sign in': { fa: 'آخرین ورود', ps: 'وروستی ننوتل' },
        'Delete this administrator?': { fa: 'این مدیر حذف شود؟', ps: 'دا مدیر حذف شي؟' },
        'Delete administrator': { fa: 'حذف مدیر', ps: 'مدیر حذف کړئ' },
        'Item created.': { fa: 'مورد ایجاد شد.', ps: 'توکی جوړ شو.' },
        'Item updated.': { fa: 'مورد به‌روزرسانی شد.', ps: 'توکی تازه شو.' },
        'Item published.': { fa: 'مورد منتشر شد.', ps: 'توکی خپور شو.' },
        'Item moved to draft.': { fa: 'مورد به پیش‌نویس منتقل شد.', ps: 'توکی مسودې ته ولېږدول شو.' },
        'Item archived.': { fa: 'مورد آرشیف شد.', ps: 'توکی آرشیف شو.' },
        'Item deleted.': { fa: 'مورد حذف شد.', ps: 'توکی حذف شو.' },
        'Application updated.': { fa: 'درخواست به‌روزرسانی شد.', ps: 'غوښتنه تازه شوه.' },
        'Application deleted.': { fa: 'درخواست حذف شد.', ps: 'غوښتنه حذف شوه.' },
        'Administrator updated.': { fa: 'مدیر به‌روزرسانی شد.', ps: 'مدیر تازه شو.' },
        'Administrator created.': { fa: 'مدیر ایجاد شد.', ps: 'مدیر جوړ شو.' },
        'Administrator deleted.': { fa: 'مدیر حذف شد.', ps: 'مدیر حذف شو.' },
        'HesabPay settings saved.': { fa: 'تنظیمات حساب‌پی ذخیره شد.', ps: 'د حساب پی تنظیمات خوندي شول.' },
        'Website settings saved.': { fa: 'تنظیمات وب‌سایت ذخیره شد.', ps: 'د وېبسایټ تنظیمات خوندي شول.' },
        'Image uploaded. Remember to save.': { fa: 'تصویر بارگذاری شد. ذخیره کردن را فراموش نکنید.', ps: 'انځور پورته شو. خوندي کول مه هېروئ.' },
        'The item form could not be opened.': { fa: 'فرم مورد باز نشد.', ps: 'د توکي فورمه پرانیستل نه شوه.' },
        'The status could not be updated.': { fa: 'وضعیت به‌روزرسانی نشد.', ps: 'حالت تازه نه شو.' },
        'Only administrators can delete items.': { fa: 'فقط مدیران می‌توانند موارد را حذف کنند.', ps: 'یوازې مدیران کولی شي توکي حذف کړي.' },
        'The item could not be deleted.': { fa: 'مورد حذف نشد.', ps: 'توکی حذف نه شو.' },
        'Delete this application?': { fa: 'این درخواست حذف شود؟', ps: 'دا غوښتنه حذف شي؟' },
        'The application could not be deleted.': { fa: 'درخواست حذف نشد.', ps: 'غوښتنه حذف نه شوه.' },
        'The application could not be updated.': { fa: 'درخواست به‌روزرسانی نشد.', ps: 'غوښتنه تازه نه شوه.' },
        'The administrator could not be deleted.': { fa: 'مدیر حذف نشد.', ps: 'مدیر حذف نه شو.' },
        'The administrator could not be saved.': { fa: 'مدیر ذخیره نشد.', ps: 'مدیر خوندي نه شو.' },
        'The item could not be saved.': { fa: 'مورد ذخیره نشد.', ps: 'توکی خوندي نه شو.' },
        'The item form could not be saved.': { fa: 'فرم مورد ذخیره نشد.', ps: 'د توکي فورمه خوندي نه شوه.' },
        'Settings could not be saved.': { fa: 'تنظیمات ذخیره نشد.', ps: 'تنظیمات خوندي نه شول.' },
        'Only administrators can delete images.': { fa: 'فقط مدیران می‌توانند تصاویر را حذف کنند.', ps: 'یوازې مدیران کولی شي انځورونه حذف کړي.' },
        'Visa Program': { fa: 'برنامه ویزا', ps: 'د ویزې پروګرام' },
        'Job Announcement': { fa: 'اعلان شغلی', ps: 'کاري اعلان' },
        'Software Service': { fa: 'خدمت نرم‌افزاری', ps: 'سافټویر خدمت' },
        'Scholarship': { fa: 'بورسیه', ps: 'بورسه' },
        'Upload Country flag image': { fa: 'بارگذاری تصویر پرچم کشور', ps: 'د هېواد د بیرغ انځور پورته کول' },
        'Upload Cover image': { fa: 'بارگذاری تصویر جلد', ps: 'د پوښ انځور پورته کول' },
        'Upload Company logo': { fa: 'بارگذاری لوگوی شرکت', ps: 'د شرکت لوګو پورته کول' },
        'Upload Service image': { fa: 'بارگذاری تصویر خدمت', ps: 'د خدمت انځور پورته کول' },
        'Full-time': { fa: 'تمام‌وقت', ps: 'بشپړ وخت' },
        'Pending': { fa: 'در انتظار', ps: 'په تمه' },
        'Write, review and publish updates for Afghan nationals in Persian and English.': { fa: 'به‌روزرسانی‌ها را برای اتباع افغانستان به فارسی و انگلیسی بنویسید، بازبینی و منتشر کنید.' },
        'Bilingual publishing in Persian and English': { fa: 'انتشار دو زبانه به فارسی و انگلیسی' },
        'Persian': { fa: 'فارسی' },
        'Persian — فارسی': { fa: 'فارسی' },
        'News & Opportunities Management': { fa: 'مدیریت اخبار و فرصت‌ها' },
        'News Management System': { fa: 'سیستم مدیریت اخبار و فرصت‌ها' },
        'Visa Guide AF — News Management System': { fa: 'ویزا گاید اف — سیستم مدیریت اخبار و فرصت‌ها' },
        'Manage job announcements, deadlines, requirements and optional paid registration services. Published jobs appear automatically on the Job Opportunities page.': { fa: 'اعلان‌های شغلی، مهلت‌ها، شرایط و خدمات ثبت‌نام را مدیریت کنید. مشاغل منتشرشده به‌صورت خودکار در صفحه فرصت‌های شغلی نمایش داده می‌شوند.' },
        'Import PDF': { fa: 'ورود از PDF' },
        'Import PDF —': { fa: 'ورود از PDF —' },
        'Add New': { fa: 'افزودن مورد جدید' },
        'Add New Job Announcement': { fa: 'افزودن اعلان شغلی جدید' },
        'Add New Scholarship': { fa: 'افزودن بورسیه جدید' },
        'Edit Job Announcement': { fa: 'ویرایش اعلان شغلی' },
        'Edit Scholarship': { fa: 'ویرایش بورسیه' },
        'Custom fields': { fa: 'فیلدهای سفارشی' },
        'Add custom field': { fa: 'افزودن فیلد سفارشی' },
        'Add extra fields, remove or reorder them. Leave values empty or N/A to hide them on the public page.': { fa: 'فیلدهای اضافی را اضافه، حذف یا مرتب کنید. مقادیر خالی یا N/A در صفحه عمومی نمایش داده نمی‌شوند.' },
        'Publishing': { fa: 'انتشار' },
        'Status': { fa: 'وضعیت' },
        'Sort order': { fa: 'ترتیب نمایش' },
        'Draft': { fa: 'پیش‌نویس' },
        'Published': { fa: 'منتشرشده' },
        'Archived': { fa: 'آرشیف‌شده' },
        'Expired': { fa: 'منقضی‌شده' },
        'Preview': { fa: 'پیش‌نمایش' },
        'Cancel': { fa: 'لغو' },
        'Create': { fa: 'ایجاد' },
        'Save changes': { fa: 'ذخیره تغییرات' },
        'Close preview': { fa: 'بستن پیش‌نمایش' },
        'Close dialog': { fa: 'بستن پنجره' },
        'No custom fields yet.': { fa: 'هنوز فیلد سفارشی وجود ندارد.' },
        'Field label': { fa: 'عنوان فیلد' },
        'Value (or N/A)': { fa: 'مقدار (یا N/A)' },
        'Options (comma separated, for select)': { fa: 'گزینه‌ها (با کاما جدا شوند، برای لیست انتخاب)' },
        'Move up': { fa: 'انتقال به بالا' },
        'Move down': { fa: 'انتقال به پایین' },
        'Remove field': { fa: 'حذف فیلد' },
        'This is how the announcement information is organized. Empty or N/A fields are hidden on the public page.': { fa: 'اطلاعات اعلان به این شکل سازماندهی می‌شود. فیلدهای خالی یا N/A در صفحه عمومی پنهان می‌شوند.' },
        'No information entered yet.': { fa: 'هنوز اطلاعاتی وارد نشده است.' },
        'Search items…': { fa: 'جستجوی موارد…' },
        'All statuses': { fa: 'همه وضعیت‌ها' },
        'Clear filters': { fa: 'حذف فیلترها' },
        'No items match these filters': { fa: 'هیچ موردی با این فیلترها مطابقت ندارد' },
        'Try a different keyword or status.': { fa: 'کلیدواژه یا وضعیت دیگری را امتحان کنید.' },
        'Refresh list': { fa: 'تازه‌سازی فهرست' },
        'PDF Import': { fa: 'ورود از PDF' },
        'Choose one or more PDF files. Text is extracted in your browser, including tables and lists. Scanned pages are processed with OCR when available. Nothing is saved until you review the editable fields and click Create or Save changes.': { fa: 'یک یا چند فایل PDF را انتخاب کنید. متن در مرورگر شما استخراج می‌شود. صفحات اسکن‌شده در صورت امکان با OCR پردازش می‌شوند. تا زمانی که فیلدهای قابل ویرایش را بررسی نکنید و ذخیره را نزنید، چیزی ذخیره نمی‌شود.' },
        'Select PDF files': { fa: 'انتخاب فایل‌های PDF' },
        'Multi-PDF upload supported · text and scanned pages · max 15 MB per file': { fa: 'امکان انتخاب چند فایل PDF · متن و صفحات اسکن‌شده · حداکثر ۱۵ مگابایت برای هر فایل' },
        'Continue to editable preview': { fa: 'ادامه به پیش‌نمایش قابل ویرایش' },
        'Please choose PDF files.': { fa: 'لطفاً فایل‌های PDF را انتخاب کنید.' },
        'The PDF reader is not available. Refresh the page and try again.': { fa: 'خواننده PDF در دسترس نیست. صفحه را تازه کنید و دوباره تلاش کنید.', ps: 'PDF لوستونکی شتون نلري. پاڼه تازه کړئ او بیا هڅه وکړئ.' },
        'Duplicated as a new draft. Review the fields and save.': { fa: 'به‌صورت پیش‌نویس جدید تکثیر شد. فیلدها را بررسی و ذخیره کنید.', ps: 'د نوې مسودې په توګه تکرار شو. څانګې وګورئ او خوندي یې کړئ.' },
        'Import PDF (AI)': { fa: 'ورود از PDF (هوش مصنوعی)', ps: 'له PDF څخه راوړل (AI)' },
        'Import PDF — News Article': { fa: 'ورود از PDF — مقاله خبری', ps: 'له PDF څخه راوړل — خبری مقاله' },
        'Choose one or more PDF files. Text is extracted in your browser, including tables and lists. Scanned pages are processed with OCR when available. With AI extraction enabled, the extracted text is sent securely to DeepSeek to fill the article title, summary, full content and source, and translate the article into Dari, Pashto and English. The banner/cover image is optional and can be uploaded manually in the editor afterwards. Nothing is saved until you review the fields and save the article.': { fa: 'یک یا چند فایل PDF را انتخاب کنید. متن در مرورگر شما استخراج می‌شود، شامل جدول‌ها و فهرست‌ها. صفحات اسکن‌شده در صورت امکان با OCR پردازش می‌شوند. با فعال بودن استخراج هوش مصنوعی، متن استخراج‌شده به‌صورت امن به DeepSeek فرستاده می‌شود تا عنوان، خلاصه، متن کامل و منبع مقاله را پر کند و مقاله را به دری، پښتو و انگلیسی ترجمه کند. تصویر بنر/جلد اختیاری است و می‌توانید بعداً در ویرایشگر به‌صورت دستی بارگذاری کنید. تا زمانی که فیلدها را بررسی و مقاله را ذخیره نکنید، چیزی ذخیره نمی‌شود.', ps: 'یو یا څو PDF فایلونه وټاکئ. متن په براوزر کې استخراج کېږي، په شمول جدولونه او لستونه. سکن شوې پاڼې د امکان په صورت کې په OCR پروسس کېږي. د AI استخراج په فعالولو سره، استخراج شوی متن په خوندي ډول DeepSeek ته لېږل کېږي څو د مقالې سرلیک، لنډیز، بشپړ متن او سرچینه ډکه کړي او مقاله په دري، پښتو او انګلیسي کې وژباړي. د بنر/پوښ انځور اختیاري دی او وروسته په سمونګر کې په لاسي ډول پورته کېدای شي. تر هغه چې څانګې وګورئ او مقاله خوندي نه کړئ، هیڅ شی نه خوندي کېږي.' },
        'Use AI (DeepSeek V4.1 Flash 1214) — extract & translate all fields': { fa: 'استفاده از هوش مصنوعی (DeepSeek V4.1 Flash 1214) — استخراج و ترجمه همه فیلدها', ps: 'له AI (DeepSeek V4.1 Flash 1214) څخه کار اخیستل — د ټولو څانګو استخراج او ژباړه' },
        'AI extraction failed — used the offline PDF parser instead.': { fa: 'استخراج با هوش مصنوعی ناموفق بود — به‌جای آن از تجزیه‌کننده آفلاین PDF استفاده شد.', ps: 'په AI سره استخراج ناکام شو — پر ځای یې د PDF آفلاین تجزیه کوونکی وکارول شو.' },
        'Fills the article in Dari, Pashto and English from the PDF. Uncheck to use the basic offline parser instead.': { fa: 'مقاله را از PDF به دری، پښتو و انگلیسی پر می‌کند. برای استفاده از تجزیه‌کننده ساده آفلاین، تیک را بردارید.', ps: 'مقاله له PDF څخه په دري، پښتو او انګلیسي ډکوي. د ساده آفلاین تجزیه کوونکي لپاره ټیک لرې کړئ.' },
        'Extract with AI & preview': { fa: 'استخراج با هوش مصنوعی و پیش‌نمایش', ps: 'په AI سره استخراج او مخکتنه' },
        'Write the story in Dari, Pashto and English, optionally upload a cover image, preview it and publish when ready.': { fa: 'مطلب را به دری، پښتو و انگلیسی بنویسید، در صورت تمایل تصویر جلد بارگذاری کنید، پیش‌نمایش دهید و در زمان آماده بودن منتشر کنید.', ps: 'کیسه په دري، پښتو او انګلیسي کې ولیکئ، که غواړئ د پوښ انځور پورته کړئ، مخکتنه یې وکړئ او چې چمتو شوه یې خپره کړئ.' },
        'Optional — upload a banner/cover image or leave it empty.': { fa: 'اختیاری — تصویر بنر/جلد بارگذاری کنید یا خالی بگذارید.', ps: 'اختیاري — د بنر/پوښ انځور پورته کړئ یا یې خالي پرېږدئ.' },
        'No cover image yet (optional)': { fa: 'هنوز تصویر جلد وجود ندارد (اختیاری)', ps: 'تر دې دمه د پوښ انځور نشته (اختیاري)' },
        'PDF imported with AI. Review the article fields and add a banner image if you want.': { fa: 'PDF با هوش مصنوعی وارد شد. فیلدهای مقاله را بررسی کنید و در صورت تمایل تصویر بنر اضافه کنید.', ps: 'PDF په AI سره راوړل شو. د مقالې څانګې وګورئ او که غواړئ د بنر انځور اضافه کړئ.' },
        'PDF text imported. Review and complete the article fields before publishing.': { fa: 'متن PDF وارد شد. قبل از انتشار فیلدهای مقاله را بررسی و تکمیل کنید.', ps: 'د PDF متن راوړل شو. د خپرولو دمخه د مقالې څانګې وګورئ او بشپړې یې کړئ.' },
        'The AI did not return article fields for this PDF. Try again or use the offline parser.': { fa: 'هوش مصنوعی برای این PDF فیلدهای مقاله را برنگرداند. دوباره تلاش کنید یا از تجزیه‌کننده آفلاین استفاده کنید.', ps: 'AI دې PDF لپاره د مقالې څانګې بیرته راونه کړې. بیا هڅه وکړئ یا آفلاین تجزیه کوونکی وکاروئ.' },
        'The extracted text could not be parsed.': { fa: 'متن استخراج‌شده تجزیه نشد.', ps: 'استخراج شوی متن تجزیه نه شو.' },
        'The AI extraction failed.': { fa: 'استخراج با هوش مصنوعی ناموفق بود.', ps: 'په AI سره استخراج ناکام شو.' },
        'File is larger than 15 MB.': { fa: 'فایل بزرگ‌تر از ۱۵ مگابایت است.', ps: 'فایل له ۱۵ MB څخه لوی دی.' },
        'No readable text found in this PDF.': { fa: 'در این PDF متن قابل خواندن پیدا نشد.', ps: 'په دې PDF کې د لوستلو وړ متن و نه موندل شو.' },
        'Could not read this PDF.': { fa: 'این PDF خوانده نشد.', ps: 'دا PDF ونه لوستل شو.' },
        'No readable text could be extracted from the selected PDF files.': { fa: 'از فایل‌های PDF انتخاب‌شده متن قابل خواندنی استخراج نشد.', ps: 'له ټاکل شوو PDF فایلونو د لوستلو وړ متن استخراج نه شو.' },
        'Export CSV': { fa: 'خروجی CSV' },
        'There are no applications to export.': { fa: 'درخواستی برای خروجی گرفتن وجود ندارد.' },
        'Search reference, opportunity, name, phone, email or country…': { fa: 'جستجوی مرجع، فرصت، نام، تلفن، ایمیل یا کشور…' },
        'New': { fa: 'جدید' },
        'Pending Payment': { fa: 'در انتظار پرداخت' },
        'Under Review': { fa: 'تحت بررسی' },
        'Approved': { fa: 'تأییدشده' },
        'Rejected': { fa: 'ردشده' },
        'Completed': { fa: 'تکمیل‌شده' },
        'Paid': { fa: 'پرداخت‌شده' },
        'Pending': { fa: 'در انتظار' },
        'Failed': { fa: 'ناموفق' },
        'Refunded': { fa: 'مسترد شده' },
        'Pending payments': { fa: 'پرداخت‌های در انتظار' },
        'Paid orders': { fa: 'سفارش‌های پرداخت‌شده' },
        'Total applications': { fa: 'مجموع درخواست‌ها' },
        'Opportunity': { fa: 'فرصت' },
        'Country of residence:': { fa: 'کشور اقامت:' },
        'Opportunity:': { fa: 'فرصت:' },
        'Reference:': { fa: 'مرجع:' },
        'Payment reference:': { fa: 'مرجع پرداخت:' },
        'Additional information:': { fa: 'معلومات اضافی:' },
        'Additional information': { fa: 'معلومات اضافی' },
        'WhatsApp message template (optional)': { fa: 'قالب پیام واتساپ (اختیاری)' },
        'Placeholders:': { fa: 'جای‌گذارها:' },
        '. The opportunity title and reference are filled in automatically on each detail page.': { fa: '. عنوان و مرجع فرصت به‌صورت خودکار در هر صفحه جزئیات جای‌گذاری می‌شوند.' },
        'Contact & WhatsApp': { fa: 'تماس و واتساپ' },
        'Default language': { fa: 'زبان پیش‌فرض' },
        'Localization': { fa: 'بومی‌سازی' },
        'Basic information': { fa: 'معلومات اساسی' },
        'Employment details': { fa: 'جزئیات استخدام' },
        'Qualifications': { fa: 'شرایط و صلاحیت‌ها' },
        'Application details': { fa: 'جزئیات درخواست' },
        'Additional sections': { fa: 'بخش‌های اضافی' },
        'Academic information': { fa: 'معلومات تحصیلی' },
        'Funding information': { fa: 'معلومات بودجه' },
        'Scholarship details': { fa: 'جزئیات بورسیه' },
        'Application information': { fa: 'معلومات درخواست' },
        'Schedule & requirements': { fa: 'زمان‌بندی و شرایط' },
        'Job title': { fa: 'عنوان شغل' },
        'Organization / Company': { fa: 'سازمان / شرکت' },
        'Organization logo': { fa: 'لوگوی سازمان' },
        'Cover image': { fa: 'تصویر جلد' },
        'Country': { fa: 'کشور' },
        'City': { fa: 'شهر' },
        'Location': { fa: 'موقعیت' },
        'Job reference number': { fa: 'شماره مرجع شغل' },
        'Announcement type': { fa: 'نوع اعلان' },
        'Job category': { fa: 'دسته‌بندی شغلی' },
        'Functional area': { fa: 'حوزه کاری' },
        'Country flag image': { fa: 'تصویر پرچم کشور' },
        'Publication date': { fa: 'تاریخ انتشار' },
        'Application deadline': { fa: 'آخرین مهلت درخواست' },
        'Visa Guide registration fee (0 = no paid service)': { fa: 'فیس ثبت‌نام ویزا گاید (۰ = بدون خدمت پرداختی)' },
        'Currency': { fa: 'واحد پول' },
        'Payment URL (optional)': { fa: 'لینک پرداخت (اختیاری)' },
        'Featured opportunity': { fa: 'فرصت ویژه' },
        'Short description': { fa: 'توضیح کوتاه' },
        'Job summary': { fa: 'خلاصه شغل' },
        'Job description': { fa: 'شرح وظیفه' },
        'Employment type': { fa: 'نوع استخدام' },
        'Number of vacancies': { fa: 'تعداد بست‌ها' },
        'Salary / Salary range': { fa: 'معاش / محدوده معاش' },
        'Experience required': { fa: 'تجربه مورد نیاز' },
        'Education required': { fa: 'تحصیلات مورد نیاز' },
        'Contract type': { fa: 'نوع قرارداد' },
        'Contract duration': { fa: 'مدت قرارداد' },
        'Probation period': { fa: 'دوره آزمایشی' },
        'Contract extension': { fa: 'تمدید قرارداد' },
        'Travel required': { fa: 'نیاز به سفر' },
        'Nationality requirements': { fa: 'شرایط تابعیت' },
        'Gender requirements': { fa: 'شرایط جنسیت' },
        'Academic qualifications': { fa: 'تحصیلات علمی' },
        'Required experience': { fa: 'تجربه مورد نیاز' },
        'Technical skills': { fa: 'مهارت‌های تخنیکی' },
        'Language requirements': { fa: 'شرایط زبان' },
        'Communication skills': { fa: 'مهارت‌های ارتباطی' },
        'Other requirements': { fa: 'سایر شرایط' },
        'Qualifications and requirements': { fa: 'شرایط و صلاحیت‌ها' },
        'Official application link': { fa: 'لینک رسمی درخواست' },
        'Official website': { fa: 'وب‌سایت رسمی' },
        'Contact email': { fa: 'ایمیل تماس' },
        'WhatsApp contact': { fa: 'واتساپ تماس' },
        'Application instructions / Submission guidelines': { fa: 'رهنمودهای درخواست / طرز ارسال' },
        'Additional instructions': { fa: 'رهنمودهای اضافی' },
        'Key responsibilities': { fa: 'وظایف و مسئولیت‌های کلیدی' },
        'Benefits': { fa: 'مزایا' },
        'Required documents': { fa: 'اسناد مورد نیاز' },
        'Important notes': { fa: 'یادداشت‌های مهم' },
        'Organization information': { fa: 'معلومات سازمان' },
        'Scholarship title': { fa: 'عنوان بورسیه' },
        'University / Institution': { fa: 'دانشگاه / نهاد' },
        'Department': { fa: 'دیپارتمنت' },
        'Institution logo': { fa: 'لوگوی نهاد' },
        'Scholarship category': { fa: 'دسته‌بندی بورسیه' },
        'Opportunity reference ID': { fa: 'شماره مرجع فرصت' },
        'Opportunity type': { fa: 'نوع فرصت' },
        'Visa Guide registration fee': { fa: 'فیس ثبت‌نام ویزا گاید' },
        'Study level': { fa: 'سطح تحصیلی' },
        'Academic field': { fa: 'رشته تحصیلی' },
        'Available programs': { fa: 'برنامه‌های موجود' },
        'Degree requirements': { fa: 'شرایط مدرک تحصیلی' },
        'GPA requirements': { fa: 'شرایط معدل (GPA)' },
        'IELTS / TOEFL requirement': { fa: 'شرط آیلتس / تافل' },
        'Medium of instruction': { fa: 'زبان تدریس' },
        'Gender eligibility': { fa: 'شرایط جنسیت' },
        'Nationality eligibility': { fa: 'شرایط تابعیت' },
        'Eligible countries': { fa: 'کشورهای واجد شرایط' },
        'Funding type': { fa: 'نوع بودجه' },
        'Tuition coverage': { fa: 'پوشش شهریه' },
        'Monthly stipend': { fa: 'کمک هزینه ماهانه' },
        'Annual funding': { fa: 'بودجه سالانه' },
        'Accommodation': { fa: 'اقامت' },
        'Travel expenses': { fa: 'هزینه‌های سفر' },
        'Health insurance': { fa: 'بیمه صحی' },
        'Other benefits / funding details': { fa: 'سایر مزایا / جزئیات بودجه' },
        'Scholarship description': { fa: 'شرح بورسیه' },
        'Eligibility criteria': { fa: 'معیارهای واجد شرایط بودن' },
        'Application steps': { fa: 'مراحل درخواست' },
        'Frequently asked questions (FAQ)': { fa: 'سوالات متداول (FAQ)' },
        'Application opening date': { fa: 'تاریخ آغاز درخواست' },
        'Program start date': { fa: 'تاریخ شروع برنامه' },
        'Program duration': { fa: 'مدت برنامه' },
        'Official scholarship website': { fa: 'وب‌سایت رسمی بورسیه' },
        'Official source': { fa: 'منبع رسمی' },
        'Similar scholarships': { fa: 'بورسیه‌های مشابه' },
        'Related academic fields': { fa: 'رشته‌های تحصیلی مرتبط' },
        'Last verification date': { fa: 'تاریخ آخرین بررسی' },
        'Humanitarian Visa': { fa: 'ویزای بشردوستانه' },
        'Scholarship Management': { fa: 'مدیریت بورسیه‌ها' },
        'Job Management': { fa: 'مدیریت شغل‌ها' },
        'Job Announcement Management': { fa: 'مدیریت اعلان‌های شغلی' },
        'Scholarship': { fa: 'بورسیه' },
        'Job Announcement': { fa: 'اعلان شغلی' },
        'Visa Program': { fa: 'برنامه ویزا' },
        'Software Service': { fa: 'خدمت نرم‌افزاری' },
        'Applications & Orders': { fa: 'درخواست‌ها و سفارش‌ها' },
        'Payment Management': { fa: 'مدیریت پرداخت‌ها' },
        'HesabPay Settings': { fa: 'تنظیمات حساب‌پی' },
        'Website Settings': { fa: 'تنظیمات وب‌سایت' },
        'Administrator Management': { fa: 'مدیریت مدیران' },
        'News Categories': { fa: 'دسته‌بندی‌های اخبار' },
        'Media Library': { fa: 'کتابخانه رسانه‌ها' },
        'Dashboard': { fa: 'داشبورد' },
        'Content Studio': { fa: 'استودیوی محتوا' },
        'Username': { fa: 'نام کاربری' },
        'Password': { fa: 'رمز عبور' },
        'Sign in securely': { fa: 'ورود امن' },
        'Administrator sign in': { fa: 'ورود مدیر' },
        'Protected area — authorized administrators only.': { fa: 'منطقه محافظت‌شده — فقط مدیران مجاز.' },
        'Back to website': { fa: 'بازگشت به وب‌سایت' },
        'View website': { fa: 'مشاهده وب‌سایت' },
        'Sign out': { fa: 'خروج' },
        'Editor': { fa: 'ویرایشگر' },
        'Admin': { fa: 'مدیر' },
        'Administrator': { fa: 'مدیر' },
        'Services': { fa: 'خدمات' },
        'Updated': { fa: 'به‌روزرسانی' },
        'Import PDF — Job Announcement': { fa: 'ورود از PDF — اعلان شغلی' },
        'Import PDF — Scholarship': { fa: 'ورود از PDF — بورسیه' },
        '— N/A (not specified) —': { fa: '— N/A (مشخص نشده) —' },
        'New Announcement': { fa: 'اعلان جدید' },
        'Re-announcement': { fa: 'اعلام مجدد' },
        'Other': { fa: 'سایر' },
        'Full Time': { fa: 'تمام‌وقت' },
        'Full-time': { fa: 'تمام‌وقت' },
        'Part Time': { fa: 'نیمه‌وقت' },
        'Part-time': { fa: 'نیمه‌وقت' },
        'Contract': { fa: 'قراردادی' },
        'Internship': { fa: 'کارآموزی' },
        'Remote': { fa: 'دورکاری' },
        'Male': { fa: 'مرد' },
        'Female': { fa: 'زن' },
        'Any': { fa: 'هر دو' },
        'Yes': { fa: 'بله' },
        'No': { fa: 'خیر' },
        'Fully Funded': { fa: 'کاملاً بورسیه' },
        'Partially Funded': { fa: 'نیمه‌بورسیه' },
        'Self-Funded': { fa: 'خودپرداخت' },
        'High School': { fa: 'دبیرستان' },
        'Diploma': { fa: 'دیپلوم' },
        "Bachelor's Degree": { fa: 'درجه لیسانس' },
        "Master's Degree": { fa: 'درجه ماستری' },
        'PhD': { fa: 'دکترا' },
        'Postdoctoral': { fa: 'پسادوکترا' },
        'Fellowship': { fa: 'فلوشیپ' },
        'Grant': { fa: 'گرنت' },
        'Award': { fa: 'جایزه' },
        'Individual': { fa: 'انفرادی' },
        'Family': { fa: 'فامیلی' },
        'Website Development': { fa: 'طراحی وب‌سایت' },
        'Android App Development': { fa: 'توسعه اپلیکیشن اندروید' },
        'iOS App Development': { fa: 'توسعه اپلیکیشن iOS' },
        'Web Applications': { fa: 'اپلیکیشن‌های وب' },
        'UI/UX Design': { fa: 'طراحی UI/UX' },
        'Custom Software': { fa: 'نرم‌افزار سفارشی' },
        'Database & Backend Development': { fa: 'توسعه دیتابیس و بک‌اند' },
        'Technical Consultation': { fa: 'مشاوره تخنیکی' },
        'Draft': { fa: 'پیش‌نویس' },
        'Contact Messages': { fa: 'پیام‌های تماس' },
        'Contact messages could not be loaded': { fa: 'پیام‌های تماس بارگذاری نشدند' },
        'Review messages submitted from the public contact form, update their status and keep internal notes.': { fa: 'پیام‌های ارسال‌شده از فورم تماس عمومی را بررسی کنید، وضعیت آن‌ها را به‌روزرسانی کنید و یادداشت‌های داخلی ثبت نمایید.' },
        'Total messages': { fa: 'مجموع پیام‌ها' },
        'New messages': { fa: 'پیام‌های جدید' },
        'Read': { fa: 'خوانده‌شده' },
        'Replied': { fa: 'پاسخ داده‌شده' },
        'Archived': { fa: 'آرشیف‌شده' },
        'Search reference, name, contact, subject or message…': { fa: 'جستجوی مرجع، نام، تماس، موضوع یا متن پیام…' },
        'Search contact messages': { fa: 'جستجوی پیام‌های تماس' },
        'Filter by message status': { fa: 'فیلتر بر اساس وضعیت پیام' },
        'No messages match these filters': { fa: 'هیچ پیامی با این فیلترها مطابقت ندارد' },
        'No contact messages yet': { fa: 'هنوز پیام تماسی وجود ندارد' },
        'Messages submitted from the contact form will appear here automatically.': { fa: 'پیام‌های ارسال‌شده از فورم تماس به‌صورت خودکار در اینجا نمایش داده می‌شوند.' },
        'Sender': { fa: 'فرستنده' },
        'Received': { fa: 'زمان دریافت' },
        'Contact Message': { fa: 'پیام تماس' },
        'Sender:': { fa: 'فرستنده:' },
        'WhatsApp:': { fa: 'واتساپ:' },
        'Email:': { fa: 'ایمیل:' },
        'Subject:': { fa: 'موضوع:' },
        'Received:': { fa: 'زمان دریافت:' },
        'Message': { fa: 'پیام' },
        'Quick reply': { fa: 'پاسخ سریع' },
        'Internal note': { fa: 'یادداشت داخلی' },
        'Contact message updated.': { fa: 'پیام تماس به‌روزرسانی شد.' },
        'The message could not be updated.': { fa: 'پیام به‌روزرسانی نشد.' },
        'Delete this contact message?': { fa: 'این پیام تماس حذف شود؟' },
        'Delete message': { fa: 'حذف پیام' },
        'Contact message deleted.': { fa: 'پیام تماس حذف شد.' },
        'The message could not be deleted.': { fa: 'پیام حذف نشد.' },
        'Loading contact messages…': { fa: 'در حال بارگذاری پیام‌های تماس…' },
        'Customers': { fa: 'مشتریان', ps: 'مراجعین' },
        'Customers could not be loaded': { fa: 'مشتریان بارگذاری نشدند', ps: 'مراجعین بار نه شول' },
        'Loading customers…': { fa: 'در حال بارگذاری مشتریان…', ps: 'مراجعین بارېږي…' },
        'Review customer registrations submitted from the More page (name, last name, email address, request type and program).': { fa: 'ثبت‌نام‌های مشتریان ارسال‌شده از صفحه «بیشتر» را بررسی کنید (نام، تخلص، آدرس ایمیل، نوع درخواست و برنامه).', ps: 'له «ډېر» پاڼې څخه سپارل شوي د مراجعینو ثبتونه وګورئ (نوم، تخلص، ایمیل پته، د غوښتنې ډول او پروګرام).' },
        'Customers overview': { fa: 'نمای کلی مشتریان', ps: 'د مراجعینو لنډیز' },
        'Total customers': { fa: 'مجموع مشتریان', ps: 'ټول مراجعین' },
        'Registered today': { fa: 'ثبت‌شده امروز', ps: 'نن ثبت شوي' },
        'Last 7 days': { fa: '۷ روز اخیر', ps: 'وروستۍ ۷ ورځې' },
        'Search name, last name, email, request type or program…': { fa: 'جستجوی نام، تخلص، ایمیل، نوع درخواست یا برنامه…', ps: 'د نوم، تخلص، ایمیل، د غوښتنې ډول یا پروګرام پلټنه…' },
        'Search customers': { fa: 'جستجوی مشتریان', ps: 'د مراجعینو پلټنه' },
        'Filter by request type': { fa: 'فیلتر بر اساس نوع درخواست', ps: 'د غوښتنې ډول له مخې فلټر' },
        'All request types': { fa: 'همه انواع درخواست', ps: 'ټول د غوښتنې ډولونه' },
        'Filter by program': { fa: 'فیلتر بر اساس برنامه', ps: 'د پروګرام له مخې فلټر' },
        'All programs': { fa: 'همه برنامه‌ها', ps: 'ټول پروګرامونه' },
        'Program / Category': { fa: 'برنامه / دسته‌بندی', ps: 'پروګرام / کټګوري' },
        'Other program / request': { fa: 'برنامه / درخواست دیگر', ps: 'بل پروګرام / غوښتنه' },
        'Other / not specified': { fa: 'سایر / مشخص‌نشده', ps: 'نور / نه ټاکل شوی' },
        'Customer': { fa: 'مشتری', ps: 'مراجع' },
        'Email address': { fa: 'آدرس ایمیل', ps: 'ایمیل پته' },
        'Request type': { fa: 'نوع درخواست', ps: 'د غوښتنې ډول' },
        'Job Opportunity': { fa: 'فرصت شغلی', ps: 'کاري فرصت' },
        'Registered': { fa: 'زمان ثبت', ps: 'د ثبت وخت' },
        'No customers match these filters': { fa: 'هیچ مشتری با این فیلترها مطابقت ندارد', ps: 'هیڅ مراجع له دې فلټرونو سره سمون نه لري' },
        'No customers yet': { fa: 'هنوز مشتری ثبت نشده است', ps: 'لا تر اوسه هیڅ مراجع نه دی ثبت شوی' },
        'Try a different keyword, request type or program.': { fa: 'کلیدواژه، نوع درخواست یا برنامه دیگری را امتحان کنید.', ps: 'بل کلیکواژه، د غوښتنې ډول یا پروګرام وازمویئ.' },
        'Customers registered from the More page will appear here automatically.': { fa: 'مشتریانی که از صفحه «بیشتر» ثبت‌نام کنند به‌صورت خودکار در اینجا نمایش داده می‌شوند.', ps: 'هغه مراجعین چې له «ډېر» پاڼې ثبت شي په اتوماتیک ډول دلته ښکاري.' },
        'Send email': { fa: 'ارسال ایمیل', ps: 'ایمیل لېږل' },
        'Delete customer': { fa: 'حذف مشتری', ps: 'مراجع حذف کړئ' },
        'Delete this customer?': { fa: 'این مشتری حذف شود؟', ps: 'دا مراجع حذف شي؟' },
        'Customer deleted.': { fa: 'مشتری حذف شد.', ps: 'مراجع حذف شو.' },
        'The customer could not be deleted.': { fa: 'مشتری حذف نشد.', ps: 'مراجع حذف نه شو.' },
        'There are no customers to export.': { fa: 'مشتری‌ای برای خروجی گرفتن وجود ندارد.', ps: 'د صادرولو لپاره هیڅ مراجع نشته.' },
        'Customers exported as CSV.': { fa: 'مشتریان به‌صورت CSV صادر شدند.', ps: 'مراجعین د CSV په بڼه صادر شول.' },
        'Official HesabPay hosted checkout integration: payment sessions, verified webhooks, transaction reconciliation and application payment statuses.': { fa: 'اتصال رسمی پرداخت میزبانی‌شده HesabPay: ایجاد نشست پرداخت، تأیید وبهوک‌ها، تطبیق تراکنش‌ها و وضعیت پرداخت درخواست‌ها.' },
        'Configured': { fa: 'تنظیم‌شده' },
        'Live configuration': { fa: 'تنظیمات فعال' },
        'Values reported by the Edge Function': { fa: 'مقادیر گزارش‌شده توسط Edge Function' },
        'Environment:': { fa: 'محیط:' },
        'Provider API:': { fa: 'API ارائه‌دهنده:' },
        'Public site URL:': { fa: 'لینک عمومی سایت:' },
        'Webhook receiver URL:': { fa: 'لینک دریافت وبهوک:' },
        'Webhook events:': { fa: 'رویدادهای وبهوک:' },
        'Success redirect:': { fa: 'هدایت پس از موفقیت:' },
        'Failure redirect:': { fa: 'هدایت پس از ناکامی:' },
        'Merchant account reconciliation:': { fa: 'تطبیق حساب فروشنده:' },
        'Required server-side secrets and setup': { fa: 'اسرار سمت سرور و تنظیمات لازم' },
        'HesabPay Developer Portal setup:': { fa: 'تنظیمات پورتال توسعه‌دهنده HesabPay:' },
        'Activation': { fa: 'فعال‌سازی' },
        'Enable HesabPay online payment on the website': { fa: 'فعال‌سازی پرداخت آنلاین HesabPay در وب‌سایت' },
        'HesabPay & Direct Payment Settings': { fa: 'تنظیمات HesabPay و پرداخت مستقیم' },
        'Manage direct wallet/bank transfer accounts (HesabPay, AfPay, ATOMA) and optional HesabPay API hosted checkout.': { fa: 'مدیریت حساب‌های پرداخت مستقیم (HesabPay، AfPay، ATOMA) و درگاه اختیاری API حساب‌پی.' },
        'Direct transfer active': { fa: 'پرداخت مستقیم فعال است' },
        'Payments disabled': { fa: 'پرداخت‌ها غیرفعال است' },
        'Direct transfer accounts (shown on the website)': { fa: 'حساب‌های پرداخت مستقیم (نمایش در وب‌سایت)' },
        'These non-secret account details and the QR image are shown to applicants in the Payments section and on opportunity detail pages.': { fa: 'این شماره حساب‌ها و تصویر QR در بخش پرداخت‌ها و صفحات جزئیات فرصت‌ها به متقاضیان نمایش داده می‌شوند.' },
        'AfPay / HesabPay bank-transfer account': { fa: 'حساب AfPay / حساب‌پی (حواله بانکی)' },
        'Accepts bank transfers (حواله بانکی).': { fa: 'دریافت حواله بانکی از بانک‌ها.' },
        'HesabPay wallet number': { fa: 'شماره حساب‌پی' },
        'HesabPay account number for wallet transfers and QR name checks.': { fa: 'شماره حساب‌پی برای انتقال از والت و تطبیق با QR.' },
        'ATOMA / Momo account': { fa: 'حساب ATOMA / Momo' },
        'ATOMA/Momo wallet number shown with the ATOMA logo.': { fa: 'شماره حساب ATOMA/Momo که همراه با لوگوی ATOMA نمایش داده می‌شود.' },
        'HesabPay QR image URL': { fa: 'لینک تصویر QR حساب‌پی' },
        'HesabPay QR preview': { fa: 'پیش‌نمایش QR حساب‌پی' },
        'ATOMA / Momo logo preview': { fa: 'پیش‌نمایش لوگوی ATOMA / Momo' },
        'Direct transfer instructions for applicants': { fa: 'رهنمودهای پرداخت مستقیم برای متقاضیان' },
        'Payment mode & activation': { fa: 'حالت پرداخت و فعال‌سازی' },
        'Payment mode': { fa: 'حالت پرداخت' },
        'Payment notes for applicants': { fa: 'یادداشت پرداخت برای متقاضیان' },
        'Enable payment section on the website': { fa: 'فعال‌سازی بخش پرداخت در وب‌سایت' },
        'HesabPay API checkout (optional)': { fa: 'درگاه API حساب‌پی (اختیاری)' },
        'Receipt attached': { fa: 'رسید ضمیمه شده' },
        'View payment details': { fa: 'مشاهده جزئیات پرداخت' },
        'Payment details': { fa: 'جزئیات پرداخت' },
        'Transaction / reference': { fa: 'شماره تراکنش / مرجع' },
        'Session ID': { fa: 'شناسه نشست' },
        'Failure reason': { fa: 'دلیل ناکامی' },
        'Paid at': { fa: 'زمان پرداخت' },
        'Payment method': { fa: 'روش پرداخت' },
        'Payer name': { fa: 'نام پرداخت‌کننده' },
        'Sender account / wallet': { fa: 'حساب / والت فرستنده' },
        'Transaction / receipt no.': { fa: 'شماره تراکنش / رسید' },
        'Applicant note': { fa: 'یادداشت متقاضی' },
        'Submitted at': { fa: 'زمان ثبت' },
        'Receipt image': { fa: 'تصویر رسید' },
        'View receipt image': { fa: 'مشاهده تصویر رسید' },
        'Open application': { fa: 'باز کردن درخواست' }
    };

    /* ----------------------------------------------------------------------
       Dynamic phrases (counts, interpolated messages and confirmation text)
       ---------------------------------------------------------------------- */

    function plural(n, one, many) {
        return String(n) === '1' ? one : many;
    }

    function langWord(name, lang) {
        var map = {
            fa: { Dari: 'دری', Pashto: 'پښتو', English: 'انگلیسی', 'Dari name': 'نام دری', 'Pashto name': 'نام پښتو', 'English name': 'نام انگلیسی' },
            ps: { Dari: 'دري', Pashto: 'پښتو', English: 'انګلیسي', 'Dari name': 'د دري نوم', 'Pashto name': 'د پښتو نوم', 'English name': 'د انګلیسي نوم' }
        };
        return (map[lang] && map[lang][name]) || name;
    }

    function monthName(shortName, lang) {
        var fa = ['جنوری', 'فبروری', 'مارچ', 'اپریل', 'می', 'جون', 'جولای', 'اگست', 'سپتمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
        var ps = ['جنوري', 'فبروري', 'مارچ', 'اپریل', 'مې', 'جون', 'جولای', 'اګست', 'سپتمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
        var idx = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(shortName);
        if (idx < 0) return shortName;
        return (lang === 'ps' ? ps : fa)[idx];
    }

    function localizeDate(text, lang) {
        if (typeof text !== 'string' || !text) return text;
        return text.replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\b/g, function (_, day, month, year) {
            return day + ' ' + monthName(month, lang) + ' ' + year;
        });
    }

    var RULES = [
        /* Greetings and titles */
        { re: /^Welcome back, (.+)\.$/, fa: 'خوش آمدید، {1}.', ps: 'بیرته ښه راغلاست، {1}.' },
        { re: /^Welcome back, (.+)$/, fa: 'خوش آمدید، {1}', ps: 'بیرته ښه راغلاست، {1}' },
        { re: /^Edit Article #(\d+)$/, fa: 'ویرایش مقاله #{1}', ps: 'مقاله سمول #{1}' },

        /* Tables and pagination */
        { re: /^Showing (\d+)[–-](\d+) of (\d+) articles?$/, fa: 'نمایش {1}–{2} از {3} مقاله', ps: 'ښودل {1}–{2} له {3} څخه مقالې' },
        { re: /^Page (\d+) of (\d+)$/, fa: 'صفحه {1} از {2}', ps: 'پاڼه {1} له {2}' },
        { re: /^(\d+) articles?$/, fa: '{1} مقاله', ps: function (m) { return m[1] + ' ' + plural(m[1], 'مقاله', 'مقالې'); } },
        { re: /^(\d+) published · (\d+) drafts?$/, fa: '{1} منتشر · {2} پیش‌نویس', ps: function (m) { return m[1] + ' خپور · ' + m[2] + ' ' + plural(m[2], 'مسوده', 'مسودې'); } },
        { re: /^Used by (\d+) articles?$/, fa: 'استفاده‌شده در {1} مقاله', ps: 'په {1} مقاله کې کارول شوی' },
        { re: /^\+(\d+) more articles?$/, fa: '+{1} مقاله دیگر', ps: '+{1} نورې مقالې' },
        { re: /^(Published articles|Draft articles|Categories|Images in library): (\d+)$/, fa: function (m, lang) { return (DICT[lang][m[1]] || m[1]) + ': ' + m[2]; }, ps: function (m, lang) { return (DICT[lang][m[1]] || m[1]) + ': ' + m[2]; } },

        /* Language indicators */
        { re: /^(Dari|Pashto|English) \((.+?)\) — (available|missing)$/, fa: function (m, lang) { return langWord(m[1], lang) + ' — ' + (m[3] === 'available' ? 'موجود' : 'ناموجود'); }, ps: function (m, lang) { return langWord(m[1], lang) + ' — ' + (m[3] === 'available' ? 'شته' : 'نسته'); } },
        { re: /^(Dari|Pashto|English) \((.+?)\) content complete$/, fa: function (m, lang) { return 'محتوای ' + langWord(m[1], lang) + ' کامل است'; }, ps: function (m, lang) { return 'د ' + langWord(m[1], lang) + ' منځپانګه بشپړه ده'; } },
        { re: /^(\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/, fa: function (m, lang) { return m[1] + ' ' + monthName(m[2], lang) + ' ' + m[3]; }, ps: function (m, lang) { return m[1] + ' ' + monthName(m[2], lang) + ' ' + m[3]; } },

        /* Live article status line */
        { re: /^Live on the website · (.+)\. Changes appear as soon as you save\.$/, fa: function (m, lang) { return 'روی وب‌سایت فعال است · ' + localizeDate(m[1], lang) + '. تغییرات به‌محض ذخیره نمایش داده می‌شوند.'; }, ps: function (m, lang) { return 'په وېبسایټ کې فعال دی · ' + localizeDate(m[1], lang) + '. بدلونونه سمدلاسه چې خوندي کړئ ښکاري.'; } },
        { re: /^Live on the website\. Changes appear as soon as you save\.$/, fa: 'روی وب‌سایت فعال است. تغییرات به‌محض ذخیره نمایش داده می‌شوند.', ps: 'په وېبسایټ کې فعال دی. بدلونونه سمدلاسه چې خوندي کړئ ښکاري.' },

        /* Quoted confirmations and toasts */
        { re: /^“(.+)” will appear on the public news feed immediately\. It must be complete in Dari, Pashto and English, with a category\. A cover image is optional\.$/, fa: '«{1}» فوراً در خوراک خبری عمومی نمایش داده می‌شود. باید به دری، پښتو و انگلیسی کامل باشد و دسته‌بندی داشته باشد. تصویر جلد اختیاری است.', ps: '«{1}» به سمدلاسه په عام خبرونو کې ښکاره کیږي. باید په دري، پښتو او انګلیسي کې بشپړ وي او کټګوري ولري. د پوښ انځور اختیاري دی.' },
        { re: /^“(.+)” will appear on the public news feed immediately\. It must be complete in Dari, Pashto and English, with a category and cover image\.$/, fa: '«{1}» فوراً در خوراک خبری عمومی نمایش داده می‌شود. باید به دری، پښتو و انگلیسی کامل باشد و دسته‌بندی و تصویر جلد داشته باشد.', ps: '«{1}» به سمدلاسه په عام خبرونو کې ښکاره کیږي. باید په دري، پښتو او انګلیسي کې بشپړ وي او کټګوري او د پوښ انځور ولري.' },
        { re: /^“(.+)” will be hidden from the public website immediately\. You can publish it again at any time\.$/, fa: '«{1}» فوراً از وب‌سایت عمومی پنهان می‌شود. در هر زمان می‌توانید آن را دوباره منتشر کنید.', ps: '«{1}» به سمدلاسه له عام وېبسایټ څخه پټیږي. تاسو کولی شئ هر وخت یې بیا خپور کړئ.' },
        { re: /^“(.+)” and all of its language versions will be removed\. The cover image stays in the media library\. This cannot be undone\.$/, fa: '«{1}» و همه نسخه‌های زبانی آن حذف می‌شوند. تصویر جلد در کتابخانه رسانه‌ها باقی می‌ماند. این کار قابل بازگشت نیست.', ps: '«{1}» او ټولې ژبې نسخې به یې لرې شي. د پوښ انځور په رسنیو کتابتون کې پاتې کیږي. دا کار نشي بېرته کېدای.' },
        { re: /^“(.+)” is assigned to (\d+) articles?\. Categories that are in use cannot be deleted until those articles are reassigned\.$/, fa: '«{1}» به {2} مقاله اختصاص یافته است. دسته‌بندی‌هایی که در حال استفاده هستند تا زمانی که آن مقالات بازتخصیص نشوند حذف نمی‌شوند.', ps: '«{1}» له {2} مقالو سره تړاو لري. هغه کټګورۍ چې کارول کیږي نشي حذف کېدای تر څو چې هغه مقالې بیا وټاکل شي.' },
        { re: /^“(.+)” will be removed permanently\. This cannot be undone\.$/, fa: '«{1}» برای همیشه حذف می‌شود. این کار قابل بازگشت نیست.', ps: '«{1}» تل لپاره لرې کیږي. دا کار نشي بېرته کېدای.' },
        { re: /^“(.+)” uploaded to the media library\.$/, fa: '«{1}» در کتابخانه رسانه‌ها بارگذاری شد.', ps: '«{1}» په رسنیو کتابتون کې پورته شو.' },
        { re: /^“(.+)” will be removed from the media library\. Images that are used by an article cannot be deleted until the article's cover is changed\. This cannot be undone\.$/, fa: '«{1}» از کتابخانه رسانه‌ها حذف می‌شود. تصاویری که در یک مقاله استفاده شده‌اند تا زمانی که تصویر جلد آن مقاله تغییر نکند حذف نمی‌شوند. این کار قابل بازگشت نیست.', ps: '«{1}» له رسنیو کتابتون څخه لرې کیږي. هغه انځورونه چې په یوه مقاله کې کارول شوي نشي حذف کېدای تر څو چې د هغې مقالې د پوښ انځور بدل شي. دا کار نشي بېرته کېدای.' },
        { re: /^Image replaced\.(?: It was updated on (\d+) articles?\.)?$/, fa: function (m) { return m[1] ? 'تصویر جایگزین شد. در ' + m[1] + ' مقاله به‌روزرسانی شد.' : 'تصویر جایگزین شد.'; }, ps: function (m) { return m[1] ? 'انځور بدل شو. په ' + m[1] + ' مقاله کې تازه شو.' : 'انځور بدل شو.'; } },
        { re: /^Image URL: (.+)$/, fa: 'نشانی تصویر: {1}', ps: 'د انځور URL: {1}' },
        { re: /^Source: (.+)$/, fa: 'منبع: {1}', ps: 'سرچینه: {1}' },

        /* Server-side conflict / validation messages */
        { re: /^This category is assigned to (\d+) articles?\. Reassign (?:it|them) before deleting\.$/, fa: function (m) { return 'این دسته‌بندی به ' + m[1] + ' مقاله اختصاص یافته است. قبل از حذف، ' + (m[1] === '1' ? 'آن را' : 'آن‌ها را') + ' به دسته‌بندی دیگری منتقل کنید.'; }, ps: function (m) { return 'دا کټګوري ' + m[1] + ' مقالو ته ټاکل شوې ده. د حذف دمخه یې ' + (m[1] === '1' ? 'هغه' : 'هغوی') + ' بلې کټګورۍ ته ولېږدئ.'; } },
        { re: /^This image is used by (\d+) articles?\. Replace the cover image there first\.$/, fa: function (m) { return 'این تصویر در ' + m[1] + ' مقاله استفاده شده است. ابتدا تصویر جلد آن را جایگزین کنید.'; }, ps: function (m) { return 'دا انځور په ' + m[1] + ' مقاله کې کارول شوی. لومړی د هغې د پوښ انځور بدل کړئ.'; } },
        { re: /^Too many failed sign-in attempts\. Please try again in (\d+) minutes?\.$/, fa: function (m) { return 'تلاش‌های ناموفق ورود بیش از حد مجاز است. لطفاً ' + m[1] + ' دقیقه دیگر دوباره تلاش کنید.'; }, ps: function (m) { return 'د ننوتلو ناکامې هڅې ډېرې شوې. مهرباني وکړئ ' + m[1] + ' دقیقې وروسته بیا هڅه وکړئ.'; } },
        { re: /^Request failed \((\d+)\)\.$/, fa: 'درخواست ناموفق بود ({1}).', ps: 'غوښتنه ناکامه شوه ({1}).' },
        { re: /^Image is too large \((.+)\)\. Maximum size is (\d+) MB\.$/, fa: 'تصویر بیش از حد بزرگ است ({1}). حداکثر حجم {2} مگابایت است.', ps: 'انځور ډېر لوی دی ({1}). تر ټولو ډېر حجم {2} MB دی.' },
        { re: /^Image is too large\. Maximum size is (\d+) MB\.$/, fa: 'تصویر بیش از حد بزرگ است. حداکثر حجم {1} مگابایت است.', ps: 'انځور ډېر لوی دی. تر ټولو ډېر حجم {1} MB دی.' },
        { re: /^JPG, PNG, WebP or GIF cover images up to (\d+) MB\. Publishing makes this article visible on the website immediately\.$/, fa: 'تصاویر جلد JPG، PNG، WebP یا GIF تا {1} مگابایت. انتشار این مقاله را فوراً در وب‌سایت قابل مشاهده می‌کند.', ps: 'د پوښ انځورونه JPG، PNG، WebP یا GIF تر {1} MB پورې. خپرول دا مقاله سمدلاسه په وېبسایټ کې ښکاره کوي.' },
        { re: /^JPG, PNG, WebP or GIF · up to (\d+) MB$/, fa: 'JPG، PNG، WebP یا GIF · تا {1} مگابایت', ps: 'JPG، PNG، WebP یا GIF · تر {1} MB' },
        { re: /^PNG, JPG, WebP, GIF · max (\d+) MB per image$/, fa: 'PNG، JPG، WebP، GIF · حداکثر {1} مگابایت برای هر تصویر', ps: 'PNG، JPG، WebP، GIF · تر ټولو ډېر {1} MB فی انځور' },
        { re: /^Upload a JPG, PNG, WebP or GIF cover image \(up to (\d+) MB\)\. Images are validated on the server and can be reused across articles\.$/, fa: 'یک تصویر جلد JPG، PNG، WebP یا GIF بارگذاری کنید (تا {1} مگابایت). تصاویر در سرور اعتبارسنجی می‌شوند و می‌توانند در چندین مقاله استفاده شوند.', ps: 'د پوښ یو JPG، PNG، WebP یا GIF انځور پورته کړئ (تر {1} MB). انځورونه په سرور کې تایید کیږي او په څو مقالو کې کارول کېدای شي.' },

        /* Field-length validation */
        { re: /^Title must be between (\d+) and (\d+) characters\.$/, fa: 'عنوان باید بین {1} تا {2} کاراکتر باشد.', ps: 'سرلیک باید د {1} څخه تر {2} پورې توري وي.' },
        { re: /^Short description must be between (\d+) and (\d+) characters\.$/, fa: 'خلاصه کوتاه باید بین {1} تا {2} کاراکتر باشد.', ps: 'لنډیز باید د {1} څخه تر {2} پورې توري وي.' },
        { re: /^Full content must be between (\d+) and (\d+) characters\.$/, fa: 'متن کامل باید بین {1} تا {2} کاراکتر باشد.', ps: 'بشپړ متن باید د {1} څخه تر {2} پورې توري وي.' },
        { re: /^Short description must be at most (\d+) characters\.$/, fa: 'خلاصه کوتاه باید حداکثر {1} کاراکتر باشد.', ps: 'لنډیز باید تر ټولو ډېر {1} توري وي.' },
        { re: /^Full content must be at most (\d+) characters\.$/, fa: 'متن کامل باید حداکثر {1} کاراکتر باشد.', ps: 'بشپړ متن باید تر ټولو ډېر {1} توري وي.' },
        { re: /^Source name must be at most (\d+) characters\.$/, fa: 'نام منبع باید حداکثر {1} کاراکتر باشد.', ps: 'د سرچینې نوم باید تر ټولو ډېر {1} توري وي.' },
        { re: /^Source URL must be at most (\d+) characters\.$/, fa: 'نشانی منبع باید حداکثر {1} کاراکتر باشد.', ps: 'د سرچینې URL باید تر ټولو ډېر {1} توري وي.' },
        { re: /^Category name must be between (\d+) and (\d+) characters\.$/, fa: 'نام دسته‌بندی باید بین {1} تا {2} کاراکتر باشد.', ps: 'د کټګورۍ نوم باید د {1} څخه تر {2} پورې توري وي.' },
        { re: /^(Dari name|Pashto name|English name) must be at most (\d+) characters\.$/, fa: function (m, lang) { return langWord(m[1], lang) + ' باید حداکثر ' + m[2] + ' کاراکتر باشد.'; }, ps: function (m, lang) { return langWord(m[1], lang) + ' باید تر ټولو ډېر ' + m[2] + ' توري وي.'; } },

        /* Extended admin dynamic labels */
        { re: /^(\d[\d,]*) AFN$/, fa: '{1} افغانی', ps: '{1} افغانۍ' },
        { re: /^Add New (Visa Program|Scholarship|Job Announcement|Software Service)$/, fa: function (m, lang) { return 'افزودن ' + (DICT[lang][m[1]] || m[1]) + ' جدید'; }, ps: function (m, lang) { return 'نوی ' + (DICT[lang][m[1]] || m[1]) + ' اضافه کړئ'; } },
        { re: /^Edit (Visa Program|Scholarship|Job Announcement|Software Service) #(\d+)$/, fa: function (m, lang) { return 'ویرایش ' + (DICT[lang][m[1]] || m[1]) + ' #' + m[2]; }, ps: function (m, lang) { return (DICT[lang][m[1]] || m[1]) + ' سمول #' + m[2]; } },
        { re: /^Delete (Visa Program|Scholarship|Job Announcement|Software Service)\?$/, fa: function (m, lang) { return 'حذف ' + (DICT[lang][m[1]] || m[1]) + '؟'; }, ps: function (m, lang) { return (DICT[lang][m[1]] || m[1]) + ' حذف شي؟'; } },
        { re: /^([A-Za-z][A-Za-z ]+): (\d+)$/, fa: function (m, lang) { return (DICT[lang][m[1]] || m[1]) + ': ' + m[2]; }, ps: function (m, lang) { return (DICT[lang][m[1]] || m[1]) + ': ' + m[2]; } },

        { re: /^Customer (.+) \((.+)\) will be removed permanently\. This cannot be undone\.$/, fa: 'مشتری {1} ({2}) برای همیشه حذف می‌شود. این کار قابل بازگشت نیست.', ps: 'مراجع {1} ({2}) تل لپاره لرې کیږي. دا کار نشي بېرته کېدای.' },
        { re: /^Send email to (.+)$/, fa: 'ارسال ایمیل به {1}', ps: 'ایمیل لېږل {1} ته' },
        { re: /^Delete customer #(\d+)$/, fa: 'حذف مشتری #{1}', ps: 'مراجع حذف کړئ #{1}' },
        { re: /^Import PDF — (.+)$/, fa: function (m, lang) { return 'ورود از PDF — ' + (DICT[lang][m[1]] || m[1]); }, ps: 'له PDF څخه راوړل — {1}' },
        { re: /^\((\d+) countries\)$/, fa: '({1} کشور)', ps: '({1} هېوادونه)' },
        { re: /^Saving all countries… (\d+) \/ (\d+)$/, fa: 'در حال ذخیره برای همه کشورها… {1} / {2}', ps: 'ټول هېوادونه خوندي کېږي… {1} / {2}' },
        { re: /^Common visa fields saved for all (\d+) countries\.$/, fa: 'فیلدهای مشترک ویزا برای همه {1} کشور ذخیره شد.', ps: 'د ویزې ګډې څانګې د ټولو {1} هېوادونو لپاره خوندي شوې.' },
        { re: /^Job Announcement #(\d+)$/, fa: 'اعلان شغلی #{1}', ps: 'کاري اعلان #{1}' },
        /* Generic aria-label / tooltip patterns (after all exact labels) */
        { re: /^Cover image (.+)$/, fa: 'تصویر جلد {1}', ps: 'د پوښ انځور {1}' },
        { re: /^Preview (.+)$/, fa: 'پیش‌نمایش {1}', ps: 'د {1} مخکتنه' },
        { re: /^Edit (.+)$/, fa: 'ویرایش {1}', ps: 'د {1} سمول' },
        { re: /^Delete (.+)$/, fa: 'حذف {1}', ps: 'د {1} حذف' },
        { re: /^Publish (.+)$/, fa: 'انتشار {1}', ps: 'د {1} خپرول' },
        { re: /^Unpublish (.+)$/, fa: 'لغو انتشار {1}', ps: 'د {1} خپرول لغو کول' }
    ];

    /* ----------------------------------------------------------------------
       Lookup engine
       ---------------------------------------------------------------------- */

    var DICT = { en: null, fa: Object.create(null), ps: Object.create(null) };
    Object.keys(TRANSLATIONS).forEach(function (key) {
        DICT.fa[key] = TRANSLATIONS[key].fa;
        DICT.ps[key] = TRANSLATIONS[key].ps;
    });
    var HAS = Object.prototype.hasOwnProperty;

    var currentLang = 'en';

    function translateCore(core, lang) {
        if (lang === 'en' || !core) return core;
        var dict = DICT[lang];
        if (HAS.call(dict, core)) return dict[core];
        var normalized = core.replace(/\s+/g, ' ');
        if (normalized !== core && HAS.call(dict, normalized)) return dict[normalized];
        if (normalized !== core) core = normalized;
        for (var i = 0; i < RULES.length; i++) {
            var rule = RULES[i];
            var match = rule.re.exec(core);
            if (!match) continue;
            var output = rule[lang];
            if (typeof output === 'function') return output(match, lang);
            return output.replace(/\{(\d+)\}/g, function (_, idx) {
                var value = match[Number(idx)];
                return value == null ? '' : value;
            });
        }
        return core;
    }

    function translateWithWhitespace(raw, lang) {
        if (typeof raw !== 'string' || !raw) return raw;
        var match = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw);
        if (!match || !match[2]) return raw;
        if (lang === 'en') return raw;
        var translated = translateCore(match[2], lang);
        return translated === match[2] ? raw : match[1] + translated + match[3];
    }

    /* ----------------------------------------------------------------------
       DOM translation (text nodes + attributes)
       ---------------------------------------------------------------------- */

    var TEXT_SKIP = [
        'head', 'script', 'style', 'noscript', 'svg', 'textarea', 'code', 'pre',
        '.admin-lang-select',
        '[data-i18n-skip]',
        /* Article, category and media data — never translate stored content */
        '.preview-content p:not(.preview-empty)', '.preview-title', '.preview-excerpt', '.preview-category', '.preview-source a',
        '.article-link', '.article-slug', '.recent-title', '.recent-meta > span:not(.status-badge):not(:last-child)',
        '.cat-name', '.cat-slug', '.cat-trans-name',
        '.media-name', '.media-used-list a', '.sidebar-user-name',
        '.category-pill', '#newsCategoryFilter option:not([value=""])', '#edCategory option:not([value=""])',
        '.tag-raw'
    ].join(', ');

    var ATTR_SKIP = [
        'option', '[data-i18n-skip]',
        '.preview-content', '.preview-title', '.preview-excerpt',
        '.article-link', '.recent-title', '.cat-name', '.cat-trans-name', '.media-name', '.sidebar-user-name'
    ].join(', ');

    var textSources = new WeakMap();
    var textOutputs = new WeakMap();
    var attrSources = new WeakMap();

    function closestMatches(el, selector) {
        if (!el || typeof el.closest !== 'function') return false;
        try { return Boolean(el.closest(selector)); } catch (error) { return false; }
    }

    function processTextNode(node) {
        if (!node || node.nodeType !== 3) return;
        var parent = node.parentElement;
        if (!parent || closestMatches(parent, TEXT_SKIP)) return;
        var value = node.data;
        var source = textSources.get(node);
        var lastOutput = textOutputs.get(node);
        if (source === undefined || value !== lastOutput) source = value;
        var output = translateWithWhitespace(source, currentLang);
        textSources.set(node, source);
        textOutputs.set(node, output);
        if (value !== output) node.data = output;
    }

    function processAttr(el, attr) {
        if (!el || el.nodeType !== 1 || !el.hasAttribute || !el.hasAttribute(attr)) return;
        if (el.matches && el.matches(ATTR_SKIP)) return;
        if (closestMatches(el, ATTR_SKIP)) return;
        var value = el.getAttribute(attr);
        var map = attrSources.get(el);
        if (!map) { map = Object.create(null); attrSources.set(el, map); }
        var entry = map[attr];
        var source = (!entry || value !== entry.out) ? value : entry.src;
        var output = translateWithWhitespace(source, currentLang);
        map[attr] = { src: source, out: output };
        if (value !== output) el.setAttribute(attr, output);
    }

    function walkAndTranslate(root) {
        if (!root) return;
        if (root.nodeType === 3) { processTextNode(root); return; }
        if (root.nodeType !== 1) return;
        if (root.matches && root.matches(TEXT_SKIP)) return;
        for (var i = 0; i < ATTRS.length; i++) {
            if (root.hasAttribute(ATTRS[i])) processAttr(root, ATTRS[i]);
        }
        var child = root.firstChild;
        while (child) {
            walkAndTranslate(child);
            child = child.nextSibling;
        }
    }

    /* ----------------------------------------------------------------------
       Language switcher UI
       ---------------------------------------------------------------------- */

    var GLOBE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>';
    var CARET_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>';

    function buildSwitcher(extraClass) {
        var label = document.createElement('label');
        label.className = 'admin-lang-switch' + (extraClass ? ' ' + extraClass : '');
        label.setAttribute('data-admin-lang-switch', '1');

        var iconHost = document.createElement('span');
        iconHost.className = 'admin-lang-icon';
        iconHost.innerHTML = GLOBE_SVG;

        var select = document.createElement('select');
        select.className = 'admin-lang-select';
        select.setAttribute('aria-label', 'Admin panel language');
        select.setAttribute('data-i18n-skip', '1');
        for (var i = 0; i < LANGS.length; i++) {
            var option = document.createElement('option');
            option.value = LANGS[i].code;
            option.textContent = LANGS[i].label;
            select.appendChild(option);
        }
        select.value = currentLang;
        select.addEventListener('change', function () {
            setLang(select.value);
        });

        var caretHost = document.createElement('span');
        caretHost.className = 'admin-lang-caret';
        caretHost.innerHTML = CARET_SVG;

        label.appendChild(iconHost);
        label.appendChild(select);
        label.appendChild(caretHost);
        return label;
    }

    function syncSwitchers() {
        var selects = document.querySelectorAll('.admin-lang-select');
        var label = translateCore('Admin panel language', currentLang);
        for (var i = 0; i < selects.length; i++) {
            if (selects[i].value !== currentLang) selects[i].value = currentLang;
            if (selects[i].getAttribute('aria-label') !== label) selects[i].setAttribute('aria-label', label);
        }
    }

    function mountSwitchers() {
        var login = document.getElementById('loginView');
        if (login && !login.querySelector('.admin-lang-switch-login')) {
            login.appendChild(buildSwitcher('admin-lang-switch-login'));
        }
        var topbarActions = document.querySelector('#adminShell .topbar-actions');
        if (topbarActions && !topbarActions.querySelector('.admin-lang-switch')) {
            topbarActions.insertBefore(buildSwitcher('admin-lang-switch-topbar'), topbarActions.firstChild);
        }
        syncSwitchers();
    }

    /* ----------------------------------------------------------------------
       Preference cookie + document language
       ---------------------------------------------------------------------- */

    function readCookie(name) {
        var parts = String(document.cookie || '').split(';');
        for (var i = 0; i < parts.length; i++) {
            var part = parts[i].trim();
            var idx = part.indexOf('=');
            if (idx > 0 && part.slice(0, idx) === name) {
                try { return decodeURIComponent(part.slice(idx + 1)); } catch (error) { return ''; }
            }
        }
        return '';
    }

    function writeCookie(name, value) {
        document.cookie = name + '=' + encodeURIComponent(value) + '; Path=/admin; Max-Age=31536000; SameSite=Strict';
    }

    function applyDocumentLanguage(lang) {
        currentLang = lang;
        var meta = LANGS[0];
        for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === lang) meta = LANGS[i];
        var html = document.documentElement;
        if (html) {
            html.setAttribute('lang', lang);
            html.setAttribute('dir', meta.dir);
            html.setAttribute('data-admin-lang', lang);
        }
        document.title = DOC_TITLES[lang] || DOC_TITLES.en;
    }

    function translatePage() {
        if (document.body) walkAndTranslate(document.body);
        document.title = DOC_TITLES[currentLang] || DOC_TITLES.en;
    }

    function setLang(lang) {
        if (!SUPPORTED[lang]) lang = 'fa';
        applyDocumentLanguage(lang);
        syncSwitchers();
        translatePage();
        if (typeof MutationObserver !== 'undefined') {
            /* Cookie is written only after a real user choice or explicit call. */
            writeCookie(COOKIE_NAME, lang);
        }
    }

    /* ----------------------------------------------------------------------
       Live DOM observer
       ---------------------------------------------------------------------- */

    function startObserver() {
        if (typeof MutationObserver === 'undefined' || !document.documentElement) return;
        var observer = new MutationObserver(function (mutations) {
            for (var i = 0; i < mutations.length; i++) {
                var mutation = mutations[i];
                if (mutation.type === 'characterData') {
                    processTextNode(mutation.target);
                } else if (mutation.type === 'attributes') {
                    processAttr(mutation.target, mutation.attributeName);
                } else if (mutation.type === 'childList') {
                    for (var j = 0; j < mutation.addedNodes.length; j++) {
                        var added = mutation.addedNodes[j];
                        if (added.nodeType === 3) processTextNode(added);
                        else if (added.nodeType === 1) walkAndTranslate(added);
                    }
                }
            }
        });
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ATTRS
        });
    }

    /* ----------------------------------------------------------------------
       Init
       ---------------------------------------------------------------------- */

    function init() {
        var saved = readCookie(COOKIE_NAME);
        var initial = SUPPORTED[saved] ? saved : 'fa';
        applyDocumentLanguage(initial);
        mountSwitchers();
        translatePage();
        startObserver();
    }

    window.AdminI18n = {
        languages: LANGS.map(function (lang) { return { code: lang.code, label: lang.label, dir: lang.dir }; }),
        getLang: function () { return currentLang; },
        setLang: setLang,
        t: function (text) { return translateWithWhitespace(String(text == null ? '' : text), currentLang); }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
