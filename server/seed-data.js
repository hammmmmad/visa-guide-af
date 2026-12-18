'use strict';

/**
 * First-run seed data. It is inserted once into a fresh database and can then
 * be fully managed (edited, unpublished or deleted) from the Admin Panel.
 */
const DEFAULT_CATEGORIES = [
    {
        slug: 'immigration-news',
        name: 'Immigration News',
        nameFa: 'اخبار مهاجرت',
        namePs: 'د مهاجرت خبرونه',
        nameEn: 'Immigration News',
    },
    {
        slug: 'humanitarian-pathways',
        name: 'Humanitarian Pathways',
        nameFa: 'مسیرهای بشردوستانه',
        namePs: 'بشردوستانه لارې',
        nameEn: 'Humanitarian Pathways',
    },
    {
        slug: 'visa-updates',
        name: 'Visa Updates',
        nameFa: 'به‌روزرسانی‌های ویزا',
        namePs: 'د ویزې تازه معلومات',
        nameEn: 'Visa Updates',
    },
    {
        slug: 'announcements',
        name: 'Announcements',
        nameFa: 'اعلان‌ها',
        namePs: 'اعلانونه',
        nameEn: 'Announcements',
    },
];

const SAMPLE_NEWS = {
    slug: 'important-immigration-updates-for-afghan-nationals',
    categorySlug: 'immigration-news',
    coverImage: '/uploads/sample-news-cover.png',
    status: 'published',
    primaryLanguage: 'en',
    publishedAt: '2026-12-18T09:00:00.000Z',
    translations: {
        en: {
            title: 'Important Immigration Updates for Afghan Nationals',
            shortDescription: 'The latest immigration information, humanitarian pathways, visa opportunities, and important updates for Afghan nationals.',
            fullContent: [
                'Visa Guide Af provides the latest immigration information and updates for Afghan nationals around the world. Our news section helps users stay informed about humanitarian immigration programs, visa opportunities, application procedures, policy changes, and important announcements.',
                'Users can access detailed information directly within the application without being redirected to external websites.',
            ].join('\n\n'),
            sourceName: 'Visa Guide AF',
            sourceUrl: '',
        },
        fa: {
            title: 'به‌روزرسانی‌های مهم مهاجرتی برای اتباع افغانستان',
            shortDescription: 'تازه‌ترین اطلاعات مهاجرتی، مسیرهای بشردوستانه، فرصت‌های ویزا و اعلان‌های مهم برای اتباع افغانستان.',
            fullContent: [
                'ویزا گاید اف تازه‌ترین اطلاعات و به‌روزرسانی‌های مهاجرتی را برای اتباع افغانستان در سراسر جهان ارائه می‌کند. بخش اخبار ما به کاربران کمک می‌کند تا در جریان برنامه‌های مهاجرت بشردوستانه، فرصت‌های ویزا، مراحل درخواست، تغییرات سیاست‌ها و اعلان‌های مهم قرار بگیرند.',
                'کاربران می‌توانند اطلاعات کامل را مستقیماً در داخل اپلیکیشن مطالعه کنند، بدون آنکه به وب‌سایت‌های بیرونی انتقال داده شوند.',
            ].join('\n\n'),
            sourceName: 'Visa Guide AF',
            sourceUrl: '',
        },
        ps: {
            title: 'د افغانانو لپاره مهم د مهاجرت تازه معلومات',
            shortDescription: 'د مهاجرت تازه معلومات، بشردوستانه لارې، د ویزې فرصتونه او د افغانانو لپاره مهم اعلانونه.',
            fullContent: [
                'ویزا ګایډ اف د نړۍ په کچه د افغانانو لپاره د مهاجرت تازه معلومات او تازه والي وړاندې کوي. زموږ د خبرونو برخه کاروونکو سره مرسته کوي څو د بشردوستانه مهاجرت پروګرامونو، د ویزې فرصتونو، د غوښتنلیک پروسو، د پالیسیو بدلونونو او مهمو اعلانونو په اړه پوه شي.',
                'کاروونکي کولی شي بشپړ معلومات مستقیم د اپلیکیشن په دننه کې ولولي، پرته له دې چې بهرنیو ویبسایتونو ته واستول شي.',
            ].join('\n\n'),
            sourceName: 'Visa Guide AF',
            sourceUrl: '',
        },
    },
};

module.exports = { DEFAULT_CATEGORIES, SAMPLE_NEWS };
