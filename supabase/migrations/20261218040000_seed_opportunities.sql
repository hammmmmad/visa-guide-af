-- ============================================================================
-- Seed the two real opportunities extracted from the uploaded PDFs:
--   1) CRM Contractual — Refah Al Alami Trading Consultancy Services (Herat)
--   2) UCD Iseult Honohan Fully Funded PhD Scholarship in Ireland
-- Idempotent: inserts only when the reference does not already exist.
-- ============================================================================

insert into public.service_items (kind, status, sort_order, data)
select 'job', 'published', 0, $json${
  "title": {
    "en": "CRM Contractual",
    "fa": "کارمند ارتباط با مشتریان (CRM) — قراردادی"
  },
  "organization": "Refah Al Alami Trading Consultancy Services",
  "logo_url": "",
  "image_url": "",
  "country": "Afghanistan",
  "country_code": "af",
  "city": "Herat",
  "location": "Herat, Afghanistan",
  "reference_number": "RAA-HR-088-2026",
  "announcement_type": "New Announcement",
  "category": "Customer Service",
  "functional_area": "Customer Care / Customer Service",
  "flag_url": "",
  "publication_date": "2026-12-17",
  "deadline": "2027-01-16",
  "fee": 1500,
  "currency": "AFN",
  "payment_url": "",
  "featured": true,
  "short_description": {
    "en": "Support CRM customer communications across WhatsApp, email and phone, handle complaints and maintain accurate customer records.",
    "fa": "پشتیبانی ارتباط با مشتریان در واتساپ، ایمیل و تلفن، مدیریت شکایات و حفظ سوابق دقیق مشتریان در سیستم CRM."
  },
  "job_summary": {
    "en": "Support our CRM in managing customer communications across WhatsApp, email, and phone, ensuring timely responses, accurate data, and professional customer service. Support structured handling of customer complaints and service issues, ensuring timely escalation and resolution according to company SLAs. Support CRM initiatives for customer retention, reactivation, and proactive engagement to maintain high satisfaction and loyalty.",
    "fa": "پشتیبانی از سیستم CRM در مدیریت ارتباطات مشتریان از طریق واتساپ، ایمیل و تلفن، با تضمین پاسخ‌دهی به‌موقع، معلومات دقیق و خدمات مشتری حرفه‌ای. پشتیبانی از روند منظم رسیدگی به شکایات و مشکلات خدماتی مشتریان و تضمین ارجاع و حل به‌موقع آن‌ها مطابق با معیارهای سطح خدمات (SLA) شرکت. پشتیبانی از ابتکارات CRM برای حفظ مشتریان، فعال‌سازی مجدد و تعامل پیشگیرانه به‌منظور حفظ رضایت و وفاداری بالا."
  },
  "description": {
    "en": "Support our CRM in managing customer communications across WhatsApp, email, and phone, ensuring timely responses, accurate data, and professional customer service. Support structured handling of customer complaints and service issues, ensuring timely escalation and resolution according to company SLAs. Support CRM initiatives for customer retention, reactivation, and proactive engagement to maintain high satisfaction and loyalty.",
    "fa": "پشتیبانی از سیستم CRM در مدیریت ارتباطات مشتریان از طریق واتساپ، ایمیل و تلفن، با تضمین پاسخ‌دهی به‌موقع، معلومات دقیق و خدمات مشتری حرفه‌ای. پشتیبانی از روند منظم رسیدگی به شکایات و مشکلات خدماتی مشتریان و تضمین ارجاع و حل به‌موقع آن‌ها مطابق با معیارهای سطح خدمات (SLA) شرکت. پشتیبانی از ابتکارات CRM برای حفظ مشتریان، فعال‌سازی مجدد و تعامل پیشگیرانه به‌منظور حفظ رضایت و وفاداری بالا."
  },
  "employment_type": "Full Time",
  "vacancies": 2,
  "salary": "Organization Salary Scale",
  "experience_required": "1–2 years",
  "education_required": "Bachelor's Degree or equivalent in a similar field",
  "contract_type": "Permanent",
  "contract_duration": "One Year",
  "probation_period": "Three Months",
  "contract_extension": "Yes",
  "travel_required": "No",
  "nationality": "National",
  "gender": "Male",
  "academic_qualifications": {
    "en": "Bachelor's degree or equivalent in a similar field.",
    "fa": "درجه لیسانس یا معادل آن در رشته مشابه."
  },
  "experience_details": {
    "en": "1–2 years of experience in customer service or CRM operations.",
    "fa": "۱ تا ۲ سال تجربه در خدمات مشتری یا عملیات CRM."
  },
  "technical_skills": {
    "en": "CRM software proficiency; MS Office and Google Workspace.",
    "fa": "تسلط بر نرم‌افزار CRM؛ مهارت در MS Office و Google Workspace."
  },
  "language_requirements": {
    "en": "Strong Dari and Pashto language proficiency; working knowledge of the English language.",
    "fa": "تسلط قوی بر زبان‌های دری و پشتو؛ آشنایی کاری با زبان انگلیسی."
  },
  "communication_skills": {
    "en": "Strong communication skills.",
    "fa": "مهارت‌های قوی ارتباطی."
  },
  "other_requirements": {
    "en": "",
    "fa": ""
  },
  "qualifications": {
    "en": "• Bachelor's degree or equivalent in a similar field\n• 1–2 years of experience in customer service or CRM operations\n• CRM software proficiency\n• MS Office and Google Workspace\n• Strong Dari and Pashto language proficiency\n• Working knowledge of the English language\n• Strong communication skills",
    "fa": "• درجه لیسانس یا معادل آن در رشته مشابه\n• ۱ تا ۲ سال تجربه در خدمات مشتری یا عملیات CRM\n• تسلط بر نرم‌افزار CRM\n• مهارت در MS Office و Google Workspace\n• تسلط قوی بر زبان‌های دری و پشتو\n• آشنایی کاری با زبان انگلیسی\n• مهارت‌های قوی ارتباطی"
  },
  "responsibilities": {
    "en": "• Monitor and respond to assigned WhatsApp groups\n• Track email and phone inquiries\n• Record interactions and update customer databases\n• Flag unresolved issues for escalation\n• Support preparation of reports and dashboards\n• Assist in customer reactivation campaigns\n• Assist in monthly reporting of complaint metrics\n• Update and verify CRM database records, identify data anomalies, and report to the Section Head\n• Assist in capturing recurring questions for FAQ\n• Identify inactive customers and prepare follow-up plans\n• Conduct engagement calls/messages under Section Head guidance\n• Support proactive outreach campaigns\n• Document all interactions in the CRM system",
    "fa": "• نظارت و پاسخ‌دهی به گروه‌های واتساپ تعیین‌شده\n• پیگیری درخواست‌های ایمیل و تلفن\n• ثبت تعاملات و به‌روزرسانی دیتابیس مشتریان\n• علامت‌گذاری مسائل حل‌نشده برای ارجاع\n• کمک در تهیه گزارش‌ها و داشبوردها\n• کمک در کمپین‌های فعال‌سازی مجدد مشتریان\n• کمک در گزارش‌دهی ماهانه معیارهای شکایات\n• به‌روزرسانی و بررسی سوابق دیتابیس CRM، شناسایی تناقضات معلومات و گزارش به رئیس بخش\n• کمک در جمع‌آوری سوالات مکرر برای بخش پرسش‌های متداول\n• شناسایی مشتریان غیرفعال و تهیه پلان‌های پیگیری\n• انجام تماس‌ها و پیام‌های تعاملی تحت رهنمایی رئیس بخش\n• پشتیبانی از کمپین‌های اطلاع‌رسانی پیشگیرانه\n• ثبت تمام تعاملات در سیستم CRM"
  },
  "application_url": "",
  "official_website": "",
  "contact_email": "",
  "whatsapp_contact": "",
  "instructions": {
    "en": "If you are interested in this job opportunity and meet the required qualifications and experience, please submit your updated application by clicking the “Apply Now” button and following the provided instructions. Interested candidates are encouraged to apply early, as applications will be reviewed on a rolling basis.",
    "fa": "اگر به این فرصت شغلی علاقه‌مند هستید و شرایط و تجربه مورد نیاز را دارید، لطفاً با کلیک روی دکمه «Apply Now» و پیروی از رهنمودهای ارائه‌شده، درخواست به‌روز خود را ارسال کنید. از متقاضیان علاقه‌مند دعوت می‌شود که زودتر درخواست دهند، زیرا درخواست‌ها به‌صورت پیوسته بررسی می‌شوند."
  },
  "additional_instructions": {
    "en": "",
    "fa": ""
  },
  "documents": {
    "en": "",
    "fa": ""
  },
  "important_notes": {
    "en": "The recruitment process is conducted directly by the company. No fees or charges will be requested from candidates at any stage of the recruitment process. The company does not have any official contract or authorized partnership with any recruitment agency or third party for collecting applications or recruitment fees for this position.",
    "fa": "روند استخدام مستقیماً توسط شرکت انجام می‌شود. در هیچ مرحله‌ای از روند استخدام هیچ فیس یا هزینه‌ای از متقاضیان درخواست نمی‌شود. شرکت هیچ قرارداد رسمی یا مشارکت مجاز با هیچ آژانس استخدامی یا شخص ثالثی برای جمع‌آوری درخواست‌ها یا فیس‌های استخدام برای این بست ندارد."
  },
  "benefits": {
    "en": "",
    "fa": ""
  },
  "organization_information": {
    "en": "RATCS is a leading consultancy and outsourcing company dedicated to empowering businesses with innovative solutions. Committed to excellence, we specialize in providing strategic consulting services and comprehensive outsourcing solutions tailored to meet the unique needs of our clients. Our expertise enables businesses to streamline operations, optimize performance, and achieve their goals with confidence.",
    "fa": "RATCS یک شرکت پیشرو در مشاوره و برون‌سپاری است که به توانمندسازی کسب‌وکارها با راهکارهای نوآورانه متعهد است. ما با تمرکز بر تعالی، در ارائه خدمات مشاوره استراتژیک و راهکارهای جامع برون‌سپاری متناسب با نیازهای منحصربه‌فرد مشتریان تخصص داریم. تخصص ما به کسب‌وکارها کمک می‌کند تا عملیات خود را روان‌تر سازند، عملکرد را بهینه کنند و اهداف خود را با اطمینان محقق سازند."
  },
  "additional_information": {
    "en": "",
    "fa": ""
  },
  "custom_fields": []
}$json$::jsonb
where not exists (
    select 1 from public.service_items
    where kind = 'job' and data ->> 'reference_number' = 'RAA-HR-088-2026'
);

insert into public.service_items (kind, status, sort_order, data)
select 'scholarship', 'published', 0, $json${
  "title": {
    "en": "UCD Iseult Honohan Fully Funded PhD Scholarship in Ireland",
    "fa": "بورسیه کاملاً تأمین‌شده دکترای «ایسولت هونهون» دانشگاه UCD در ایرلند"
  },
  "institution": "University College Dublin (UCD)",
  "department": "School of Politics and International Relations (SPIRe)",
  "logo_url": "",
  "image_url": "",
  "country_name": {
    "en": "Ireland",
    "fa": "ایرلند"
  },
  "country_code": "ie",
  "city": "Dublin",
  "study_location": "Dublin, Ireland",
  "category": "Scholarship",
  "reference_id": "88216",
  "opportunity_type": "Full-time PhD",
  "flag_url": "",
  "publication_date": "2026-12-16",
  "deadline": "2027-01-15",
  "fee": 3000,
  "currency": "AFN",
  "payment_url": "",
  "featured": true,
  "short_description": {
    "en": "Fully funded full-time PhD at UCD’s School of Politics and International Relations (SPIRe), covering full tuition fees (EU or non-EU rate) plus a €25,000 per year stipend for up to 4 years. Open to EU and non-EU applicants from all countries, including Afghanistan.",
    "fa": "دکترای تمام‌وقت کاملاً تأمین‌شده در دانشکده سیاست و روابط بین‌الملل دانشگاه UCD (SPIRe) شامل شهریه کامل (نرخ اتحادیه اروپا یا خارج از اتحادیه اروپا) به‌علاوه کمک‌هزینه ۲۵٬۰۰۰ یورو در سال برای حداکثر ۴ سال. باز برای متقاضیان اتحادیه اروپا و خارج از آن از همه کشورها، از جمله افغانستان."
  },
  "level": "phd",
  "academic_field": "Politics, International Relations, Quantitative and Computational Social Science",
  "available_programs": {
    "en": "• PhD Politics and International Relations\n• PhD Quantitative and Computational Social Science\n\nApplicants may apply to only one of the two eligible PhD programmes.",
    "fa": "• دکترای سیاست و روابط بین‌الملل\n• دکترای علوم اجتماعی کمی و محاسباتی\n\nمتقاضیان فقط می‌توانند برای یکی از دو برنامه واجد شرایط دکترا درخواست دهند."
  },
  "degree_requirements": {
    "en": "You have, or will soon finish, a relevant master's degree with at least a 2.1 grade (GPA 3.6).",
    "fa": "دارای یک مدرک ماستری مرتبط با حداقل درجه ۲.۱ (معدل ۳.۶) هستید یا به‌زودی آن را تکمیل می‌کنید."
  },
  "gpa_requirements": "At least 2.1 grade (GPA 3.6)",
  "academic_qualifications": {
    "en": "You have, or will soon finish, a relevant master's degree with at least a 2.1 grade (GPA 3.6). Your research should fit politics, international relations or computational social science.",
    "fa": "دارای یک مدرک ماستری مرتبط با حداقل درجه ۲.۱ (معدل ۳.۶) هستید یا به‌زودی آن را تکمیل می‌کنید. موضوع تحقیق شما باید با سیاست، روابط بین‌الملل یا علوم اجتماعی محاسباتی هماهنگ باشد."
  },
  "language_requirements": {
    "en": "You can show English proficiency if English is not your first language.",
    "fa": "اگر انگلیسی زبان اول شما نیست، باید توانایی خود در زبان انگلیسی را نشان دهید."
  },
  "ielts_toefl": "",
  "medium_of_instruction": "English",
  "gender_eligibility": "Open to all genders (Male / Female)",
  "nationality_eligibility": "EU and non-EU applicants from all countries, including Afghanistan",
  "eligible_countries": "All countries (EU and non-EU), including Afghanistan",
  "funding_type": "Fully Funded",
  "tuition_coverage": "Full tuition fees at the EU or non-EU rate that applies to you",
  "monthly_stipend": "",
  "annual_funding": "€25,000 per year living stipend",
  "accommodation": "",
  "travel_expenses": "",
  "health_insurance": "",
  "benefits": {
    "en": "• Full tuition fees at the EU or non-EU rate that applies to you\n• €25,000 a year living stipend\n• Funding for up to 4 years of full-time doctoral study",
    "fa": "• شهریه کامل تحصیلی بر اساس نرخ اتحادیه اروپا یا خارج از اتحادیه اروپا که شامل حال شما می‌شود\n• کمک‌هزینه زندگی ۲۵٬۰۰۰ یورو در سال\n• تأمین مالی برای حداکثر ۴ سال تحصیل تمام‌وقت دکترا"
  },
  "description": {
    "en": "If you hold a master’s degree in politics, international relations or a related social science, and you want to do a PhD in Europe, the UCD Iseult Honohan Doctoral Scholarship is made for someone like you. It is open to EU and non-EU applicants, so students from Afghanistan, Pakistan, Nigeria, Iran and every other country can apply. University College Dublin’s School of Politics and International Relations (SPIRe) pays your full PhD fees and a stipend of €25,000 a year for up to four years. The deadline is 15 January 2027 at 5 pm Dublin time, so start your research proposal now.",
    "fa": "اگر دارای مدرک ماستری در سیاست، روابط بین‌الملل یا یکی از علوم اجتماعی مرتبط هستید و می‌خواهید در اروپا دکترا بخوانید، بورسیه دکترای «ایسولت هونهون» دانشگاه UCD برای شما طراحی شده است. این بورسیه برای متقاضیان اتحادیه اروپا و خارج از آن باز است؛ بنابراین دانشجویان افغانستان، پاکستان، نایجریا، ایران و همه کشورهای دیگر می‌توانند درخواست دهند. دانشکده سیاست و روابط بین‌الملل دانشگاه کالج دوبلین (SPIRe) شهریه کامل دکترای شما و کمک‌هزینه ۲۵٬۰۰۰ یورو در سال را برای حداکثر چهار سال پرداخت می‌کند. آخرین مهلت ۱۵ جنوری ۲۰۲۷ ساعت ۵ بعدازظهر به وقت دوبلین است؛ پس نگارش پروپوزال تحقیقی خود را همین حالا آغاز کنید."
  },
  "eligibility": {
    "en": "Applicants from any country, inside or outside the EU, can apply for a September 2027 start in one of the two eligible PhD programmes. You can apply to only one of them.\n\nYou are a good match if you can answer yes to these points:\n• You have, or will soon finish, a relevant master's degree with at least a 2.1 grade (GPA 3.6).\n• You want to start a full-time PhD at UCD in September 2027.\n• Your research fits politics, international relations or computational social science.\n• You can write a clear research proposal of 1,500–2,000 words.\n• You can show English proficiency, if English is not your first language.\n\nNot eligible: students already enrolled in a UCD PhD, applicants wanting a start date other than September, projects with a supervisor outside SPIRe, and students transferring only part of a PhD to UCD.",
    "fa": "متقاضیان از هر کشوری، در داخل یا خارج از اتحادیه اروپا، می‌توانند برای شروع تحصیل در سپتمبر ۲۰۲۷ در یکی از دو برنامه واجد شرایط دکترا درخواست دهند. فقط می‌توان برای یکی از آن‌ها درخواست داد.\n\nاگر به موارد زیر پاسخ مثبت می‌دهید، گزینه مناسبی هستید:\n• دارای مدرک ماستری مرتبط با حداقل درجه ۲.۱ (معدل ۳.۶) هستید یا به‌زودی آن را تکمیل می‌کنید.\n• می‌خواهید در سپتمبر ۲۰۲۷ دکترای تمام‌وقت خود را در UCD آغاز کنید.\n• تحقیق شما با سیاست، روابط بین‌الملل یا علوم اجتماعی محاسباتی هماهنگ است.\n• می‌توانید یک پروپوزال تحقیقی روشن در ۱٬۵۰۰ تا ۲٬۰۰۰ کلمه بنویسید.\n• اگر انگلیسی زبان اول شما نیست، می‌توانید توانایی خود در زبان انگلیسی را نشان دهید.\n\nواجد شرایط نیستند: دانشجویانی که از قبل در دوره دکترای UCD ثبت‌نام کرده‌اند، متقاضیانی که تاریخ شروع غیر از سپتمبر می‌خواهند، پروژه‌هایی با سرپرست خارج از SPIRe، و دانشجویانی که فقط بخشی از دوره دکترای خود را به UCD منتقل می‌کنند."
  },
  "documents": {
    "en": "Prepare your documents as requested in the official application form (list below in the original announcement). Do not add documents that are not requested. Official application form: https://forms.gle/8cPKdH7N3uGgMkTb7",
    "fa": "اسناد خود را مطابق آنچه در فورم رسمی درخواست خواسته شده آماده کنید. اسنادی را که درخواست نشده اضافه نکنید. فورم رسمی درخواست: https://forms.gle/8cPKdH7N3uGgMkTb7"
  },
  "instructions": {
    "en": "1. Choose one programme: PhD Politics and International Relations, or PhD Quantitative and Computational Social Science.\n2. Prepare your documents. Do not add documents that are not requested.\n3. Submit the online application form before 15 January 2027, 5 pm Dublin time. Incomplete applications are not considered.\n4. Wait for the review: the school checks eligibility, academic staff mark longlisted candidates, and a committee shortlists applicants.\n5. Attend an online interview if you are shortlisted. Offers follow for candidates who meet the standard.",
    "fa": "۱. یکی از دو برنامه را انتخاب کنید: دکترای سیاست و روابط بین‌الملل، یا دکترای علوم اجتماعی کمی و محاسباتی.\n۲. اسناد خود را آماده کنید. اسنادی را که درخواست نشده اضافه نکنید.\n۳. فورم آنلاین درخواست را قبل از ۱۵ جنوری ۲۰۲۷، ساعت ۵ بعدازظهر به وقت دوبلین ارسال کنید. درخواست‌های ناقص بررسی نمی‌شوند.\n۴. منتظر بررسی بمانید: دانشکده واجد شرایط بودن را بررسی می‌کند، اعضای علمی نامزدهای لیست بلند را علامت‌گذاری می‌کنند و یک کمیته فهرست نهایی متقاضیان را انتخاب می‌کند.\n۵. در صورت انتخاب در فهرست نهایی، در مصاحبه آنلاین شرکت کنید. پیشنهادها برای متقاضیانی که معیارها را برآورده کنند ارسال می‌شود."
  },
  "important_notes": {
    "en": "The school cannot check your grade equivalence or subject fit before you submit, so read the requirements carefully. Your referees should be ready to reply quickly in February.\n\nOpen to EU and non-EU applicants from all countries, including Afghanistan.\n\nApplication deadline: 15 January 2027 at 5 pm Dublin time. Incomplete applications are not considered.\n\nKey dates:\n• Applications open: Mid-November 2026\n• Application deadline: 15 January 2027, 5 pm (Dublin time)\n• Referees may be contacted: February 2027\n• Unsuccessful applicants informed: Usually by mid-March 2027\n• PhD starts: September 2027\n\nLast checked against the official source: 16 December 2026.",
    "fa": "دانشکده پیش از ارسال درخواست نمی‌تواند معادل بودن نمرات یا تناسب رشته شما را بررسی کند؛ بنابراین شرایط را با دقت بخوانید. اساتید معرف شما باید آماده باشند در ماه فبروری سریع پاسخ دهند.\n\nباز برای متقاضیان اتحادیه اروپا و خارج از آن از همه کشورها، از جمله افغانستان.\n\nآخرین مهلت درخواست: ۱۵ جنوری ۲۰۲۷ ساعت ۵ بعدازظهر به وقت دوبلین. درخواست‌های ناقص بررسی نمی‌شوند.\n\nتاریخ‌های کلیدی:\n• آغاز درخواست‌ها: اواسط نومبر ۲۰۲۶\n• آخرین مهلت درخواست: ۱۵ جنوری ۲۰۲۷، ساعت ۵ بعدازظهر (وقت دوبلین)\n• احتمال تماس با اساتید معرف: فبروری ۲۰۲۷\n• اطلاع به متقاضیان ناموفق: معمولاً تا اواسط مارچ ۲۰۲۷\n• آغاز دوره دکترا: سپتمبر ۲۰۲۷\n\nآخرین بررسی با منبع رسمی: ۱۶ دسمبر ۲۰۲۶."
  },
  "faq": {
    "en": "• Can international students from outside the EU apply?\n• Can I apply before finishing my master’s degree?\n• Can I apply to both PhD programmes?\n\nAnswers are available on the official scholarship page: https://www.ucd.ie/spire/study/prospectivephdstudents/iseulthonohandoctoralscholarship",
    "fa": "• آیا دانشجویان بین‌المللی از خارج اتحادیه اروپا می‌توانند درخواست دهند؟\n• آیا می‌توانم قبل از تکمیل مدرک ماستری درخواست دهم؟\n• آیا می‌توانم برای هر دو برنامه دکترا درخواست دهم؟\n\nپاسخ‌ها در صفحه رسمی بورسیه موجود است: https://www.ucd.ie/spire/study/prospectivephdstudents/iseulthonohandoctoralscholarship"
  },
  "opening_date": "",
  "program_start_date": "",
  "program_duration": "Up to 4 years",
  "application_url": "https://forms.gle/8cPKdH7N3uGgMkTb7",
  "official_website": "https://www.ucd.ie/spire/study/prospectivephdstudents/iseulthonohandoctoralscholarship",
  "official_source": "https://www.ucd.ie/spire/study/prospectivephdstudents/iseulthonohandoctoralscholarship",
  "contact_email": "",
  "whatsapp_contact": "",
  "similar_scholarships": "• Ghent University PhD Scholarships for the Global South\n• ANSO-CAS-TWAS PhD Scholarship for Developing Countries\n• IIASA Young Scientists Summer Program for PhD Students\n• OHCHR Minorities Fellowship Programme in Geneva",
  "related_fields": "Politics, International Relations, Quantitative and Computational Social Science, Social Science",
  "last_verified_date": "2026-12-16",
  "custom_fields": [
    {
      "label": "Applications open",
      "type": "text",
      "value": "Mid-November 2026",
      "icon": "calendar",
      "options": "",
      "order": 0
    },
    {
      "label": "Application deadline",
      "type": "text",
      "value": "15 January 2027, 5 pm (Dublin time)",
      "icon": "calendar",
      "options": "",
      "order": 1
    },
    {
      "label": "Referees may be contacted",
      "type": "text",
      "value": "February 2027",
      "icon": "calendar",
      "options": "",
      "order": 2
    },
    {
      "label": "Unsuccessful applicants informed",
      "type": "text",
      "value": "Usually by mid-March 2027",
      "icon": "calendar",
      "options": "",
      "order": 3
    },
    {
      "label": "PhD starts",
      "type": "text",
      "value": "September 2027",
      "icon": "calendar",
      "options": "",
      "order": 4
    },
    {
      "label": "Study mode",
      "type": "text",
      "value": "Full-time",
      "icon": "graduation-cap",
      "options": "",
      "order": 5
    }
  ]
}$json$::jsonb
where not exists (
    select 1 from public.service_items
    where kind = 'scholarship' and data ->> 'reference_id' = '88216'
);
