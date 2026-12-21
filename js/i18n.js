/*
 * Masar i18n: Arabic is the source language (RTL). English (LTR) is applied by
 * translating rendered text, so stored records keep their original Arabic values.
 */
(function () {
  'use strict';

  const LANG_KEY = 'masar_lang';
  const ARABIC = /[\u0600-\u06FF]/;

  const EN = {
    // Brand and navigation
    مَسار: 'Masar',
    'مرصد الفرص المهنية': 'Career Opportunity Tracker',
    'القائمة الرئيسية': 'Main menu',
    التنقل: 'Navigation',
    'لوحة المؤشرات': 'Dashboard',
    'الفرص الوظيفية': 'Opportunities',
    'الفرص المستبعدة': 'Excluded',
    'مقارنة الفرص': 'Compare',
    'أحمد الجابري': 'Ahmed Aljabri',
    'ماجستير ذكاء اصطناعي • PMP': 'MSc Artificial Intelligence • PMP',
    '● البيانات محفوظة محليًا': '● Data stays on this device',
    // Header
    'مسارك المهني • المملكة العربية السعودية': 'Your career path • Saudi Arabia',
    'لوحة متابعة الفرص الوظيفية': 'Job Opportunity Dashboard',
    'كل فرصتك في مكان واحد، بتقييم واضح وأولوية ذكية.':
      'Every opportunity in one place, with a clear score and a smart priority.',
    '⇩ نسخة احتياطية': '⇩ Backup',
    '＋ إضافة فرصة': '＋ Add opportunity',
    'تعذّر الحفظ المحلي في هذا المتصفح؛ لن تبقى التغييرات بعد إغلاق الصفحة. افتح الملف في متصفح يسمح بالتخزين.':
      'Local storage is unavailable in this browser, so changes will be lost when the page closes. Use a browser that allows storage.',
    'تعرض اللوحة الآن سجلات تجريبية للاستعراض فقط.': 'The dashboard is showing sample records for demonstration only.',
    'حذف البيانات التجريبية': 'Remove sample data',
    // Hero
    نبذة: 'About',
    'قرارك الوظيفي، مبني على البيانات.': 'Career decisions, backed by data.',
    'لوحة عربية تجمع فرص تحليل البيانات وذكاء الأعمال والذكاء الاصطناعي، وتحدد الأفضل وفق توافق المهارات، أولوية المدينة، وقرب موعد التقديم.':
      'A bilingual tracker for data analytics, business intelligence and AI roles that ranks each opportunity by skills match, preferred city and deadline.',
    'الموقع المهني ↗': 'Portfolio ↗',
    'بيانات • ذكاء أعمال • ذكاء اصطناعي': 'Data • BI • AI',
    // KPIs
    'مؤشرات الأداء': 'Key indicators',
    'الفرص المناسبة': 'Relevant opportunities',
    'بعد استبعاد الوظائف غير ذات الصلة': 'After excluding unrelated roles',
    'طلبات قُدّمت': 'Applications sent',
    'قدمت / تحت المراجعة / مقابلة / عرض': 'Applied / review / interview / offer',
    'مواعيد خلال 7 أيام': 'Deadlines in 7 days',
    'فرص مناسبة لم تُغلق بعد': 'Open relevant opportunities',
    'متوسط التوافق': 'Average match',
    'الذكاء الاصطناعي • PMP • الأدوات': 'AI • PMP • tools',
    // Dashboard panels
    'توزيع الفرص حسب أولوية المدينة': 'Opportunities by city preference',
    'أولوية مخصصة لك': 'Personal ranking',
    'مراحل التقديم': 'Application stages',
    'للأدوار المناسبة': 'Relevant roles only',
    'المواعيد القادمة': 'Upcoming deadlines',
    'للفرص المفتوحة، الأقرب أولًا': 'Open opportunities, nearest first',
    'لا توجد مواعيد قادمة للفرص المفتوحة.': 'No upcoming deadlines for open opportunities.',
    'أعلى الفرص أولوية': 'Top priority opportunities',
    'مرتبة وفق المدينة والتوافق والموعد النهائي.': 'Ranked by city, match and deadline.',
    'عرض جميع الفرص ←': 'View all opportunities →',
    'كيف تُحتسب الأولوية؟': 'How is priority calculated?',
    'معادلة واضحة وقابلة للفهم': 'A transparent formula',
    'درجة الأولوية =': 'Priority score =',
    '56% توافق المؤهلات والمهارات': '56% qualifications and skills match',
    '+ 30% أولوية المدينة + 14% قرب آخر موعد. والتوافق نفسه يُحسب من درجاتك (من 0 إلى 5): الماجستير 25%، PMP\u200f 10%، Power BI\u200f 20%، SQL\u200f 15%، Python\u200f 15%، Excel\u200f 15%. هذه درجات تنظيمية تقديرية وليست ضمانًا للقبول.':
      '+ 30% city preference + 14% deadline proximity. The match itself comes from your 0-5 ratings: MSc 25%, PMP 10%, Power BI 20%, SQL 15%, Python 15%, Excel 15%. These are planning estimates, not a guarantee of acceptance.',
    'ترتيب المدن: المدينة المنورة ← ينبع ← الرياض ← جدة ← الشرقية ← بقية المدن ← العمل عن بُعد. الفرص التي لا تثبت صلتها بتحليل البيانات أو ذكاء الأعمال أو الذكاء الاصطناعي تُنقل إلى سجل المستبعدة.':
      'City order: Madinah → Yanbu → Riyadh → Jeddah → Eastern Province → other cities → remote. Roles with no proven link to data analytics, BI or AI move to the excluded list.',
    'لا توجد فرص مسجلة بعد': 'No opportunities yet',
    'ابدأ بإضافة أول فرصة من إعلان موثوق، وستظهر تلقائيًا هنا وفي المؤشرات.':
      'Add your first opportunity from a trusted posting and it will appear here and in the indicators.',
    '＋ إضافة أول فرصة': '＋ Add first opportunity',
    'جرّب ببيانات تجريبية': 'Try with sample data',
    // Jobs view
    'سجل الفرص الوظيفية': 'Opportunity register',
    'صفِّ النتائج، افتح الروابط، حدّث حالة الطلب، وقارن الفرص.':
      'Filter results, open links, update status and compare opportunities.',
    '⇧ استيراد JSON': '⇧ Import JSON',
    '⇩ تصدير CSV': '⇩ Export CSV',
    'بحث عام': 'Search',
    'الجهة أو المسمى أو المتطلبات... (اضغط /)': 'Employer, title, skills… (press /)',
    المسمى: 'Title',
    القطاع: 'Sector',
    المصدر: 'Source',
    'حالة التقديم': 'Status',
    المدينة: 'City',
    الموعد: 'Deadline',
    الفرز: 'Sort by',
    الكل: 'All',
    مفتوحة: 'Open',
    'تنتهي خلال 7 أيام': 'Due within 7 days',
    منتهية: 'Expired',
    'بدون موعد': 'No deadline',
    'الأولوية الأعلى': 'Highest priority',
    'التوافق الأعلى': 'Highest match',
    'أقرب آخر موعد': 'Nearest deadline',
    'أولوية المدينة': 'City preference',
    'الأحدث إضافة': 'Recently added',
    '⇄ قارن المحدد': '⇄ Compare selected',
    'مسح الفلاتر': 'Clear filters',
    'لا توجد نتائج مطابقة': 'No matching results',
    'يمكنك تغيير الفلاتر أو تسجيل فرصة جديدة.': 'Change the filters or add a new opportunity.',
    // Table
    قارن: 'Compare',
    'الجهة والمسمى': 'Employer & title',
    التوافق: 'Match',
    الأولوية: 'Priority',
    الحالة: 'Status',
    'آخر موعد': 'Deadline',
    'سبب الاستبعاد': 'Exclusion reason',
    الإجراءات: 'Actions',
    تعديل: 'Edit',
    'الرابط ↗': 'Link ↗',
    حذف: 'Delete',
    مستبعدة: 'Excluded',
    'غير محدد': 'Not set',
    'ينتهي اليوم': 'Due today',
    يوم: 'days',
    اليوم: 'today',
    مقارنة: 'Compare',
    // Excluded view
    'سجل الفرص المستبعدة': 'Excluded opportunities',
    'نحتفظ بالفرص غير المرتبطة بوضوح بالتخصص مع سبب استبعادها؛ يمكنك تعديل القرار لاحقًا.':
      'Roles without a clear link to the field are kept here with the reason; you can change the decision later.',
    'العودة للفرص': 'Back to opportunities',
    'الاستبعاد لا يعني الحذف: تبقى الفرصة محفوظة في النسخة الاحتياطية، ولا تدخل في مؤشرات أو مقارنة الفرص المناسبة.':
      'Excluding is not deleting: the record stays in backups but is left out of indicators and comparisons.',
    'لا توجد وظائف مستبعدة': 'No excluded roles',
    'ستظهر هنا تلقائيًا الوظائف غير المرتبطة بوضوح بالمجالات المستهدفة مع سبب الاستبعاد.':
      'Roles not clearly related to the target fields will appear here with the reason.',
    'الوظائف المستبعدة': 'Excluded roles',
    'سجل مستقل للوظائف غير المرتبطة بشكل واضح بالتخصص.': 'A separate list of roles not clearly related to the field.',
    'فرز ومتابعة ومقارنة الفرص المناسبة لك.': 'Sort, track and compare the opportunities that fit you.',
    // Footer
    'مسار • أداة شخصية بدون تسجيل دخول أو تتبع': 'Masar • personal tool, no sign-in, no tracking',
    'الحفظ محلي في المتصفح والجهاز الحالي فقط — لتجنب فقدان السجلات أو نقلها بين الأجهزة صدّر نسخة JSON دوريًا.':
      'Data is saved only in this browser on this device. Export a JSON backup regularly to keep it safe or move it.',
    // Form
    'إضافة فرصة وظيفية': 'Add opportunity',
    'تعديل الفرصة الوظيفية': 'Edit opportunity',
    '✕ إغلاق': '✕ Close',
    إغلاق: 'Close',
    'البيانات الأساسية': 'Basic details',
    'اسم الجهة *': 'Employer *',
    'مثال: هيئة أو شركة': 'e.g. an authority or company',
    'المسمى الوظيفي *': 'Job title *',
    'اختر أو اكتب المسمى': 'Pick or type a title',
    'المدينة *': 'City *',
    'اسم المدينة الأخرى': 'Other city name',
    'اسم المدينة': 'City name',
    'القطاع *': 'Sector *',
    'مصدر الفرصة *': 'Source *',
    'رابط الوظيفة': 'Posting URL',
    'تاريخ العثور عليها *': 'Date found *',
    'آخر موعد للتقديم': 'Application deadline',
    'حالة التقديم *': 'Status *',
    'المجال المرتبط بالوظيفة *': 'Related field *',
    'تحليل البيانات والتقارير': 'Data analysis & reporting',
    'ذكاء الأعمال ومؤشرات الأداء': 'Business intelligence & KPIs',
    'الذكاء الاصطناعي وعلوم البيانات': 'AI & data science',
    'غير مرتبطة بشكل واضح — استبعاد': 'Not clearly related — exclude',
    'المتطلبات والمؤهلات المطلوبة': 'Requirements and qualifications',
    'المهارات والخبرة والشهادات والملاحظات الواردة بالإعلان...':
      'Skills, experience and certificates listed in the posting…',
    'إثبات الصلة بالتخصص (مهم للمسميات غير الواضحة)': 'Evidence of relevance (for unclear titles)',
    'مثال: يتطلب إنشاء تقارير Power BI وتحليل بيانات SQL': 'e.g. requires building Power BI reports and SQL analysis',
    'درجات التوافق مع مؤهلاتك • من 0 إلى 5': 'Match with your qualifications • 0 to 5',
    'قيم تقديرية تُدخلها يدويًا لكل فرصة': 'Manual estimates for each opportunity',
    'المتابعة والقرار': 'Follow-up and decision',
    'الملاحظات والخطوة التالية': 'Notes and next step',
    'موعد المتابعة، حالة الرد، وسائل التواصل...': 'Follow-up date, response, contact…',
    'سبب الاستبعاد (إلزامي عند عدم المناسبة)': 'Exclusion reason (required when not relevant)',
    'مثال: المسمى دعم فني ولا يتضمن تحليل بيانات أو ذكاء أعمال': 'e.g. technical support role with no data or BI work',
    'المسميات غير المستهدفة تتطلب إثباتًا واضحًا من وصف الوظيفة؛ وإلا ستُنقل تلقائيًا إلى سجل المستبعدة.':
      'Non-target titles need clear evidence from the job description, otherwise they move to the excluded list.',
    إلغاء: 'Cancel',
    'حفظ الفرصة': 'Save opportunity',
    // Compare
    'مقارنة الفرص المختارة': 'Compare selected opportunities',
    المتطلبات: 'Requirements',
    الملاحظات: 'Notes',
    'فتح إعلان الوظيفة ↗': 'Open job posting ↗',
    // Skills
    'ماجستير الذكاء الاصطناعي': 'MSc in AI',
    'شهادة PMP': 'PMP certificate',
    // Enumerations
    'المدينة المنورة': 'Madinah',
    ينبع: 'Yanbu',
    الرياض: 'Riyadh',
    جدة: 'Jeddah',
    'المنطقة الشرقية': 'Eastern Province',
    'بقية المدن': 'Other cities',
    'عن بُعد': 'Remote',
    'مدينة أخرى': 'Other city',
    حكومي: 'Government',
    'هيئات ومؤسسات عامة': 'Public authorities',
    'شبه حكومي': 'Semi-government',
    'شركات كبرى': 'Large companies',
    'قطاع خاص': 'Private sector',
    'بنوك وخدمات مالية': 'Banking & finance',
    'تعليم وبحث': 'Education & research',
    'غير ربحي': 'Non-profit',
    أخرى: 'Other',
    جدارات: 'Jadarat',
    صبّار: 'Sabbar',
    'أي وظيفة': 'Ayvazifa',
    'وظيفة.كوم': 'Wadhefa.com',
    'موقع الجهة': 'Employer website',
    'موقع التوظيف الرسمي': 'Official careers site',
    'X / تويتر': 'X / Twitter',
    'مصدر آخر': 'Other source',
    'لم أقدم': 'Not applied',
    مهتم: 'Interested',
    'تم التقديم': 'Applied',
    'تحت المراجعة': 'Under review',
    مقابلة: 'Interview',
    'عرض وظيفي': 'Offer',
    مرفوض: 'Rejected',
    مغلق: 'Closed',
    'تم التقديم وما بعده': 'Applied and beyond',
    'مرفوض / مغلق': 'Rejected / closed',
    'أخصائي تقارير': 'Reporting specialist',
    'أخصائي مؤشرات أداء': 'KPI specialist',
    'لم يثبت الارتباط المباشر بتحليل البيانات أو ذكاء الأعمال أو الذكاء الاصطناعي من المسمى أو الوصف.':
      'No direct link to data analytics, BI or AI was shown in the title or description.',
    'المجال غير مرتبط بالتخصص': 'Field not related to the target roles',
    'لم يُوثق ارتباط واضح بين المسمى ومهام البيانات أو ذكاء الأعمال أو الذكاء الاصطناعي':
      'No documented link between the title and data, BI or AI work',
    // Toasts and dialogs
    'يمكن مقارنة ثلاث فرص كحد أقصى.': 'You can compare up to three opportunities.',
    'حُذفت الفرصة من هذا السجل.': 'Opportunity deleted.',
    'يرجى إكمال الجهة والمسمى والمدينة.': 'Please fill in employer, title and city.',
    'أدخل سبب استبعاد الوظيفة.': 'Enter the exclusion reason.',
    'هناك فرصة مشابهة محفوظة بالفعل. هل تريد تسجيل نسخة أخرى؟':
      'A similar opportunity is already saved. Save another copy?',
    'حُفظت الفرصة في سجل المستبعدة مع الحفاظ عليها.': 'Saved to the excluded list.',
    'حُفظت الفرصة وتحدّثت المؤشرات تلقائيًا.': 'Opportunity saved and indicators updated.',
    'حدد فرصتين أو ثلاثًا من جدول الفرص للمقارنة.': 'Select two or three opportunities in the table to compare.',
    'تم تنزيل نسخة JSON من جميع السجلات، بما فيها المستبعدة.':
      'JSON backup of all records downloaded, excluded ones included.',
    'تم تنزيل سجل CSV متوافق مع Excel.': 'Excel-compatible CSV downloaded.',
    'حجم الملف يتجاوز 5 ميجابايت.': 'The file is larger than 5 MB.',
    'ملف JSON غير صالح.': 'Invalid JSON file.',
    'الملف ليس نسخة سجلات متوافقة.': 'This file is not a compatible backup.',
    'سيتم دمج سجلات الملف مع الحالية مع منع التكرار حسب المعرف أو الجهة والمسمى والمدينة والرابط. هل تريد المتابعة؟':
      'Records will be merged with existing ones, skipping duplicates by id or employer, title, city and link. Continue?',
    'تعذر حفظ السجل في المتصفح. صدّر نسخة احتياطية الآن.': 'Could not save in this browser. Export a backup now.',
    'أُضيفت بيانات تجريبية للاستعراض؛ يمكنك حذفها بزر واحد.':
      'Sample data added for exploration; remove it with one click.',
    'حُذفت البيانات التجريبية فقط، وبقيت سجلاتك كما هي.': 'Only sample data was removed; your records are unchanged.',
    // Sample data
    'جهة حكومية (مثال)': 'Government entity (sample)',
    'شركة طاقة (مثال)': 'Energy company (sample)',
    'بنك (مثال)': 'Bank (sample)',
    'هيئة عامة (مثال)': 'Public authority (sample)',
    'شركة اتصالات (مثال)': 'Telecom company (sample)',
    'جامعة (مثال)': 'University (sample)',
    'شركة لوجستية (مثال)': 'Logistics company (sample)',
    'منصة رقمية (مثال)': 'Digital platform (sample)',
    'شركة تجزئة (مثال)': 'Retail company (sample)',
    'مندوب مبيعات': 'Sales representative',
    'تحليل بيانات الخدمات وإعداد لوحات Power BI أسبوعية.': 'Service data analysis and weekly Power BI dashboards.',
    'بناء نماذج بيانات وتقارير تشغيلية للمصانع.': 'Data models and operational reports for plants.',
    'مؤشرات أداء الفروع وتقارير الإدارة العليا.': 'Branch KPIs and executive reporting.',
    'نماذج تنبؤ وتصنيف بلغة Python.': 'Forecasting and classification models in Python.',
    'تحليل نصوص العملاء وأتمتة التقارير.': 'Customer text analytics and report automation.',
    'متابعة مؤشرات الخطة الاستراتيجية.': 'Tracking strategic plan KPIs.',
    'تقارير الشحن اليومية.': 'Daily shipping reports.',
    'إدارة قواعد البيانات وتقارير الإدارة.': 'Database administration and management reports.',
    'سجل تجريبي لاستعراض الأداة.': 'Sample record for demonstration.',
    'وظيفة مبيعات لا تتضمن تحليل بيانات أو ذكاء أعمال.': 'Sales role with no data analysis or BI work.',
  };

  const PATTERNS = [
    [/^(\S+) فرصة من أصل (\S+)$/, (a, b) => `${a} of ${b} opportunities`],
    [/^(\S+) محددة للمقارنة$/, (a) => `${a} selected for comparison`],
    [/^خلال (\S+) يوم$/, (a) => `in ${a} days`],
    [/^انتهى قبل (\S+) يوم$/, (a) => `expired ${a} days ago`],
    [/^وزن (\S+)%$/, (a) => `weight ${a}%`],
    [/^سبب الاستبعاد: (.+)$/s, (a) => `Exclusion reason: ${EN[a] || a}`],
    [
      /^تم استيراد (\S+) سجل جديد؛ بقيت السجلات الحالية محفوظة\.$/,
      (a) => `Imported ${a} new records; existing records were kept.`,
    ],
    [
      /^هل تريد حذف فرصة «(.+)» نهائيًا؟ يُفضل تصدير نسخة احتياطية قبل الحذف\.$/s,
      (a) => `Delete “${a}” permanently? Consider exporting a backup first.`,
    ],
    [
      /^المقارنة ترتب البيانات جنبًا إلى جنب دون تعديل السجلات\. عدد الفرص: (\S+)\.$/,
      (a) => `Side-by-side view; records are not changed. Opportunities: ${a}.`,
    ],
  ];

  function translate(str) {
    const key = str.trim();
    if (!key || !ARABIC.test(key)) return null;
    if (Object.prototype.hasOwnProperty.call(EN, key)) return str.replace(key, EN[key]);
    for (const [re, fn] of PATTERNS) {
      const m = key.match(re);
      if (m) return str.replace(key, fn(...m.slice(1)));
    }
    return null;
  }

  const fromQuery = new URLSearchParams(location.search).get('lang');
  let lang = fromQuery === 'en' || fromQuery === 'ar' ? fromQuery : null;
  try {
    lang = lang || localStorage.getItem(LANG_KEY);
  } catch {}
  if (lang !== 'en') lang = 'ar';

  const original = new WeakMap();
  const ATTRS = ['placeholder', 'aria-label', 'title'];

  function translateTree(root) {
    if (lang !== 'en' || !root) return;
    if (root.nodeType === Node.TEXT_NODE) return translateText(root);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(translateText);
    [root, ...root.querySelectorAll('[placeholder],[aria-label],[title]')].forEach((el) => {
      ATTRS.forEach((a) => {
        const v = el.getAttribute?.(a);
        if (!v || !ARABIC.test(v)) return;
        const r = translate(v);
        if (r !== null) {
          el.setAttribute('data-ar-' + a, v);
          el.setAttribute(a, r);
        }
      });
    });
  }

  function translateText(node) {
    const parent = node.parentElement;
    if (!parent || ['SCRIPT', 'STYLE'].includes(parent.tagName) || parent.closest('[data-no-i18n]')) return;
    const r = translate(node.nodeValue);
    if (r !== null) {
      original.set(node, node.nodeValue);
      node.nodeValue = r;
    }
  }

  function restoreArabic() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (original.has(node)) node.nodeValue = original.get(node);
    }
    ATTRS.forEach((a) =>
      document.querySelectorAll('[data-ar-' + a + ']').forEach((el) => {
        el.setAttribute(a, el.getAttribute('data-ar-' + a));
        el.removeAttribute('data-ar-' + a);
      }),
    );
  }

  function applyDocument() {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.title = lang === 'en' ? 'Masar | Career Opportunity Tracker' : 'مسار | مرصد الفرص المهنية';
    const btn = document.getElementById('langBtn');
    if (btn) {
      btn.textContent = lang === 'en' ? 'العربية' : 'English';
      btn.lang = lang === 'en' ? 'ar' : 'en';
      btn.setAttribute('aria-label', lang === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
    }
  }

  const observer = new MutationObserver((records) => {
    if (lang !== 'en') return;
    for (const r of records) {
      if (r.type === 'characterData') translateText(r.target);
      else r.addedNodes.forEach(translateTree);
    }
  });

  function setLang(next) {
    if (next !== 'en' && next !== 'ar') return;
    lang = next;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
    if (lang === 'ar') restoreArabic();
    applyDocument();
    translateTree(document.body);
    document.dispatchEvent(new CustomEvent('masar:lang', { detail: { lang } }));
  }

  function start() {
    applyDocument();
    translateTree(document.body);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.MasarI18n = {
    get lang() {
      return lang;
    },
    t: (str) => (lang === 'en' ? (translate(str) ?? str) : str),
    locale: () => (lang === 'en' ? 'en-GB' : 'ar-SA'),
    setLang,
    toggle: () => setLang(lang === 'en' ? 'ar' : 'en'),
    start,
    dictionary: EN,
  };
})();
