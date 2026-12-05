import type {
  KUser,
  KDocument,
  KSpace,
  KActivity,
  KNotification,
  KOrgSettings,
  KMonthlyMetric,
} from "@/types/knowledge";

export const initialUsers: KUser[] = [
  {
    id: "u1",
    fullName: "سارا احمدی",
    title: "مدیر ارشد فناوری اطلاعات",
    role: "ADMIN",
    department: "فناوری اطلاعات",
    email: "s.ahmadi@arian-tech.ir",
    status: "ACTIVE",
    joinedAt: "2024-03-15T09:00:00.000Z",
    documentsCount: 34,
  },
  {
    id: "u2",
    fullName: "علی رضایی",
    title: "کارشناس ارشد منابع انسانی",
    role: "EDITOR",
    department: "منابع انسانی",
    email: "a.rezaei@arian-tech.ir",
    status: "ACTIVE",
    joinedAt: "2024-05-10T09:00:00.000Z",
    documentsCount: 28,
  },
  {
    id: "u3",
    fullName: "مریم کریمی",
    title: "مدیر مالی و بودجه‌بندی",
    role: "MANAGER",
    department: "مالی و حسابداری",
    email: "m.karimi@arian-tech.ir",
    status: "ACTIVE",
    joinedAt: "2023-11-20T09:00:00.000Z",
    documentsCount: 21,
  },
  {
    id: "u4",
    fullName: "حسین موسوی",
    title: "سرپرست تضمین کیفیت و ایمنی",
    role: "REVIEWER",
    department: "تولید و عملیات",
    email: "h.mousavi@arian-tech.ir",
    status: "ACTIVE",
    joinedAt: "2024-01-08T09:00:00.000Z",
    documentsCount: 42,
  },
  {
    id: "u5",
    fullName: "نگار صادقی",
    title: "راهبر برند و ارتباطات",
    role: "EDITOR",
    department: "بازاریابی و برند",
    email: "n.sadeghi@arian-tech.ir",
    status: "ACTIVE",
    joinedAt: "2024-07-02T09:00:00.000Z",
    documentsCount: 19,
  },
  {
    id: "u6",
    fullName: "کاوه جعفری",
    title: "مشاور حقوقی قراردادها",
    role: "REVIEWER",
    department: "حقوقی و قراردادها",
    email: "k.jafari@arian-tech.ir",
    status: "ACTIVE",
    joinedAt: "2024-02-14T09:00:00.000Z",
    documentsCount: 15,
  },
  {
    id: "u7",
    fullName: "آرش بهرامی",
    title: "مهندس دواپس و امنیت ابر",
    role: "EDITOR",
    department: "فناوری اطلاعات",
    email: "a.bahrami@arian-tech.ir",
    status: "ACTIVE",
    joinedAt: "2024-09-18T09:00:00.000Z",
    documentsCount: 26,
  },
  {
    id: "u8",
    fullName: "الهام شریفی",
    title: "تحلیل‌گر فرآیندهای کسب‌وکار",
    role: "VIEWER",
    department: "تولید و عملیات",
    email: "e.sharifi@arian-tech.ir",
    status: "INVITED",
    joinedAt: "2026-11-28T09:00:00.000Z",
    documentsCount: 3,
  },
];

export const initialSpaces: KSpace[] = [
  {
    id: "sp1",
    name: "فناوری اطلاعات",
    description:
      "مستندات زیرساخت ابری، امنیت شبکه، معماری سرویس‌ها و رویه‌های توسعه نرم‌افزار",
    icon: "server",
    documentCount: 128,
    memberCount: 24,
    color: "ink",
    department: "فناوری اطلاعات",
    leadName: "سارا احمدی",
  },
  {
    id: "sp2",
    name: "منابع انسانی",
    description:
      "آیین‌نامه‌های اداری، فرآیند جذب و آنبوردینگ، ارزیابی عملکرد و آموزش کارکنان",
    icon: "users",
    documentCount: 76,
    memberCount: 18,
    color: "gold",
    department: "منابع انسانی",
    leadName: "علی رضایی",
  },
  {
    id: "sp3",
    name: "مالی و حسابداری",
    description:
      "دستورالعمل‌های مالی، بودجه‌بندی سالانه، تنخواه‌گردانی و گزارش‌های فصلی",
    icon: "landmark",
    documentCount: 54,
    memberCount: 11,
    color: "success",
    department: "مالی و حسابداری",
    leadName: "مریم کریمی",
  },
  {
    id: "sp4",
    name: "تولید و عملیات",
    description:
      "استانداردهای کنترل کیفیت، دستورالعمل‌های ایمنی HSE و رویه‌های استاندارد خط تولید",
    icon: "factory",
    documentCount: 203,
    memberCount: 41,
    color: "warning",
    department: "تولید و عملیات",
    leadName: "حسین موسوی",
  },
  {
    id: "sp5",
    name: "بازاریابی و برند",
    description:
      "راهنمای جامع هویت بصری برند، لحن نوشتاری، تقویم کمپین‌ها و تحقیقات بازار",
    icon: "megaphone",
    documentCount: 39,
    memberCount: 9,
    color: "info",
    department: "بازاریابی و برند",
    leadName: "نگار صادقی",
  },
  {
    id: "sp6",
    name: "حقوقی و قراردادها",
    description:
      "قالب قراردادهای تیپ، محرمانگی NDA، مستندات ثبتی و انطباق با مقررات",
    icon: "scale",
    documentCount: 22,
    memberCount: 6,
    color: "danger",
    department: "حقوقی و قراردادها",
    leadName: "کاوه جعفری",
  },
];

const [u1, u2, u3, u4, u5, u6, u7] = initialUsers as [
  KUser,
  KUser,
  KUser,
  KUser,
  KUser,
  KUser,
  KUser,
];

export const initialDocuments: KDocument[] = [
  {
    id: "d1",
    title: "راهنمای جامع امنیت زیرساخت ابری",
    excerpt:
      "استانداردهای پیکربندی امن سرورها، مدیریت دسترسی حداقل امتیاز (Least Privilege) و سیاست‌های رمزنگاری داده در محیط ابری سازمان.",
    spaceId: "sp1",
    spaceName: "فناوری اطلاعات",
    status: "PUBLISHED",
    tags: ["امنیت", "زیرساخت", "ابری"],
    author: u1,
    updatedAt: "2026-12-04T20:40:00.000Z",
    lastViewedAt: "2026-12-04T21:10:00.000Z",
    viewCount: 1284,
    readTimeMin: 7,
    isFavorite: true,
    sections: [
      {
        id: "s1",
        heading: "۱. هدف و دامنه کاربرد",
        body: "این سند مرجع رسمی واحد فناوری اطلاعات برای استقرار، سخت‌سازی و پایش کلیه خوشه‌های ابری و پایگاه‌های داده تولیدی است. رعایت این استاندارد برای تمام تیم‌های محصول و دواپس پیش از انتقال سرویس به محیط عملیاتی الزامی است.",
      },
      {
        id: "s2",
        heading: "۲. الزامات کنترل دسترسی و احراز هویت",
        body: "کلیه دسترسی‌های مدیریتی به زیرساخت باید از طریق سامانه احراز هویت یکپارچه سازمانی (SSO) و احراز هویت دوعاملی سخت‌افزاری انجام شود.",
        bullets: [
          "اعمال اصل حداقل دسترسی (Least Privilege) برای حساب‌های کاربری و سرویس‌ها",
          "چرخش خودکار کلیدهای رمزنگاری و توکن‌های API حداکثر هر ۹۰ روز یک‌بار",
          "ممنوعیت کامل ذخیره هرگونه کلید دسترسی یا رمز عبور در مخازن کد",
        ],
      },
      {
        id: "s3",
        heading: "۳. رمزنگاری و پشتیبان‌گیری",
        body: "تمام داده‌های حساس در حالت ذخیره با الگوریتم AES-256 و در حین انتقال با پروتکل TLS 1.3 رمزنگاری می‌شوند. نسخه‌های پشتیبان به‌صورت روزانه در دو منطقه جغرافیایی مستقل ذخیره و ماهانه بازیابی آزمایشی می‌شوند.",
        callout:
          "نکته عملیاتی: گزارش آزمون بازیابی (DR Drill) هر فصل باید در فضای فناوری اطلاعات ثبت و به تأیید مدیر امنیت برسد.",
      },
    ],
    keyPoints: [
      "احراز هویت دوعاملی و SSO برای تمامی دسترسی‌های زیرساختی الزامی است.",
      "کلیدهای API و گواهی‌ها باید حداکثر هر ۹۰ روز به‌صورت خودکار چرخش یابند.",
      "داده‌ها با AES-256 در حالت ذخیره و TLS 1.3 در انتقال رمزنگاری می‌شوند.",
    ],
    englishSummary:
      "Official IT infrastructure security baseline covering SSO/MFA enforcement, 90-day secret rotation, AES-256/TLS 1.3 encryption, and quarterly disaster recovery validation.",
    versions: [
      {
        id: "v1-3",
        version: "نسخه ۲.۳",
        author: u1,
        summary: "افزودن الزام چرخش ۹۰ روزه کلیدهای API و به‌روزرسانی پروتکل TLS 1.3",
        createdAt: "2026-12-04T20:40:00.000Z",
      },
      {
        id: "v1-2",
        version: "نسخه ۲.۲",
        author: u7,
        summary: "اصلاح چک‌لیست آزمون بازیابی فصلی و افزودن بخش جداسازی شبکه",
        createdAt: "2026-11-18T14:20:00.000Z",
      },
      {
        id: "v1-1",
        version: "نسخه ۲.۰",
        author: u1,
        summary: "انتشار بازنگری کامل سند منطبق با استاندارد ISO 27001",
        createdAt: "2026-09-10T10:00:00.000Z",
      },
    ],
    comments: [
      {
        id: "c1",
        author: u7,
        content:
          "بخش چرخش خودکار کلیدها با سرویس Vault داخلی هماهنگ شد و از ابتدای ماه آینده به‌صورت خودکار اجرا می‌شود.",
        createdAt: "2026-12-04T19:15:00.000Z",
      },
      {
        id: "c2",
        author: u4,
        content:
          "پیشنهاد می‌کنم جدول سطح‌بندی حوادث امنیتی نیز در پیوست شماره ۱ اضافه شود.",
        createdAt: "2026-12-02T11:30:00.000Z",
      },
    ],
  },
  {
    id: "d2",
    title: "فرآیند جذب، استخدام و آنبوردینگ نیروی جدید",
    excerpt:
      "مراحل کامل از ثبت درخواست جذب نیرو توسط مدیر واحد تا مصاحبه فنی، ارسال پیشنهاد همکاری و برنامه ۳۰ روز نخست همکار جدید.",
    spaceId: "sp2",
    spaceName: "منابع انسانی",
    status: "PUBLISHED",
    tags: ["استخدام", "آنبوردینگ", "منابع انسانی"],
    author: u2,
    updatedAt: "2026-12-04T18:00:00.000Z",
    lastViewedAt: "2026-12-04T19:45:00.000Z",
    viewCount: 842,
    readTimeMin: 6,
    isFavorite: false,
    sections: [
      {
        id: "s1",
        heading: "۱. ثبت درخواست و تعریف شرح شغل",
        body: "مدیر واحد متقاضی پس از تأیید بودجه نفرات، فرم درخواست جذب را با ذکر مهارت‌های کلیدی، سطح ارشدیت و شاخص‌های موفقیت سه‌ماهه در سامانه ثبت می‌کند.",
      },
      {
        id: "s2",
        heading: "۲. ارزیابی چندمرحله‌ای متقاضیان",
        body: "فرآیند ارزیابی شامل سه گام شفاف است تا تجربه متقاضی محترمانه و تصمیم‌گیری مبتنی بر داده باشد:",
        bullets: [
          "گفت‌وگوی شناختی با کارشناس جذب برای هم‌راستایی فرهنگی (۳۰ دقیقه)",
          "ارزیابی تخصصی یا بررسی نمونه کار با سرپرست تیم مربوطه (۶۰ دقیقه)",
          "جلسه نهایی با مدیر واحد و جمع‌بندی پیشنهاد همکاری حداکثر ظرف ۳ روز کاری",
        ],
      },
      {
        id: "s3",
        heading: "۳. برنامه ۳۰ روزه ورود همکار جدید",
        body: "پیش از روز شروع، ایمیل سازمانی، تجهیزات و دسترسی به فضاهای دانش مرتبط آماده می‌شود و یک همیار (Buddy) برای دو هفته اول به همکار جدید اختصاص می‌یابد.",
        callout:
          "چک‌لیست تجهیزات فناوری اطلاعات باید حداقل ۵ روز کاری پیش از تاریخ شروع ارسال شود.",
      },
    ],
    keyPoints: [
      "ارزیابی متقاضیان در سه مرحله ساختاریافته و شفاف انجام می‌شود.",
      "نتیجه نهایی حداکثر تا ۳ روز کاری پس از مصاحبه به متقاضی اعلام می‌گردد.",
      "تخصیص همیار (Buddy) و آماده‌سازی دسترسی‌ها ۵ روز پیش از شروع الزامی است.",
    ],
    englishSummary:
      "End-to-end hiring and onboarding SOP covering requisition approval, structured 3-stage interviews, 3-day SLA feedback, and 30-day buddy-guided onboarding.",
    versions: [
      {
        id: "v2-2",
        version: "نسخه ۱.۵",
        author: u2,
        summary: "افزودن استاندارد زمان پاسخ‌گویی ۳ روزه و چک‌لیست برنامه همیار",
        createdAt: "2026-12-04T18:00:00.000Z",
      },
      {
        id: "v2-1",
        version: "نسخه ۱.۴",
        author: u2,
        summary: "به‌روزرسانی فرم مصاحبه فنی برای نقش‌های مهندسی",
        createdAt: "2026-10-12T08:30:00.000Z",
      },
    ],
    comments: [
      {
        id: "c3",
        author: u1,
        content: "زمان ۵ روزه برای آماده‌سازی لپ‌تاپ و دسترسی‌ها کاملاً مناسب است.",
        createdAt: "2026-12-03T15:00:00.000Z",
      },
    ],
  },
  {
    id: "d3",
    title: "دستورالعمل تهیه گزارش‌های مالی فصلی",
    excerpt:
      "قالب استاندارد صورت‌های مالی، جدول زمان‌بندی بستن حساب‌ها و نحوه ارسال گزارش عملکرد بودجه به هیئت‌مدیره و حسابرس مستقل.",
    spaceId: "sp3",
    spaceName: "مالی و حسابداری",
    status: "IN_REVIEW",
    tags: ["گزارش مالی", "بودجه", "حسابرسی"],
    author: u3,
    updatedAt: "2026-12-03T16:15:00.000Z",
    lastViewedAt: "2026-12-04T14:20:00.000Z",
    viewCount: 356,
    readTimeMin: 8,
    isFavorite: true,
    sections: [
      {
        id: "s1",
        heading: "۱. تقویم بستن حساب‌های فصلی",
        body: "کلیه واحدهای عملیاتی موظفند اسناد هزینه، فاکتورهای پیمانکاران و گزارش تنخواه را حداکثر تا روز پنجم ماه نخست فصل جدید به واحد مالی تحویل دهند.",
      },
      {
        id: "s2",
        heading: "۲. اقلام الزامی بسته گزارش مدیریت",
        body: "بسته گزارش فصلی شامل مقایسه انحراف بودجه، جریان نقدینگی و تحلیل بهای تمام‌شده است.",
        bullets: [
          "صورت سود و زیان مقایسه‌ای نسبت به بودجه مصوب و فصل مشابه سال قبل",
          "گزارش جریان وجوه نقد و پیش‌بینی نقدینگی ۹۰ روز آینده",
          "یادداشت‌های توضیحی انحرافات بالای ۱۰ درصد در هر مرکز هزینه",
        ],
      },
    ],
    keyPoints: [
      "مهلت ارسال اسناد هزینه واحدها تا روز پنجم ماه نخست فصل بعد است.",
      "انحرافات بودجه‌ای بالای ۱۰ درصد نیازمند یادداشت توضیحی مدیر واحد است.",
      "این نسخه در انتظار تأیید نهایی کمیته حسابرسی داخلی قرار دارد.",
    ],
    englishSummary:
      "Quarterly financial close schedule and board reporting package requirements, including variance analysis thresholds (>10%) and 90-day cash flow forecasts.",
    versions: [
      {
        id: "v3-2",
        version: "نسخه ۳.۰ (بازبینی)",
        author: u3,
        summary: "اضافه‌کردن جدول پیش‌بینی نقدینگی ۹۰ روزه به درخواست هیئت‌مدیره",
        createdAt: "2026-12-03T16:15:00.000Z",
      },
      {
        id: "v3-1",
        version: "نسخه ۲.۴",
        author: u3,
        summary: "اصلاح کدینگ مراکز هزینه واحد تولید",
        createdAt: "2026-08-29T10:15:00.000Z",
      },
    ],
    comments: [
      {
        id: "c4",
        author: u6,
        content: "لطفاً بند انطباق با دستورالعمل مالیات ارزش افزوده جدید را نیز پیش از انتشار بازبینی کنید.",
        createdAt: "2026-12-04T09:10:00.000Z",
      },
    ],
  },
  {
    id: "d4",
    title: "استاندارد ایمنی و کنترل کیفیت خط تولید شماره ۲",
    excerpt:
      "الزامات ایمنی HSE، تجهیزات حفاظت فردی (PPE)، نقاط کنترل کیفیت حین تولید و رویه‌های واکنش سریع اضطراری.",
    spaceId: "sp4",
    spaceName: "تولید و عملیات",
    status: "PUBLISHED",
    tags: ["ایمنی", "SOP", "تولید"],
    author: u4,
    updatedAt: "2026-12-04T15:30:00.000Z",
    lastViewedAt: "2026-12-04T17:00:00.000Z",
    viewCount: 967,
    readTimeMin: 9,
    isFavorite: false,
    sections: [
      {
        id: "s1",
        heading: "۱. تجهیزات حفاظت فردی پیش از شروع شیفت",
        body: "ورود به سالن تولید شماره ۲ بدون کفش ایمنی استاندارد، عینک محافظ و گوشی صداگیر اکیداً ممنوع است. سرپرست شیفت پیش از راه‌اندازی خطوط، چک‌لیست ایمنی را امضا می‌کند.",
      },
      {
        id: "s2",
        heading: "۲. نقاط کنترل کیفیت در خط",
        body: "نمونه‌برداری کنترلی در هر ۲ ساعت کاری از ایستگاه‌های حساس انجام شده و مقادیر اندازه‌گیری در برگه ثبت دیجیتال وارد می‌شود.",
        bullets: [
          "بازرسی اولیه راه‌اندازی (First Piece Inspection) پیش از تولید انبوه",
          "ثبت فوری هرگونه توقف بیش از ۱۵ دقیقه همراه با علت ریشه‌ای",
          "جداسازی اقلام نامنطبق در منطقه قرنطینه با برچسب قرمز مشخص",
        ],
      },
    ],
    keyPoints: [
      "امضای چک‌لیست ایمنی و کنترل PPE پیش از شروع هر شیفت الزامی است.",
      "نمونه‌برداری کیفیت هر ۲ ساعت در ایستگاه‌های کلیدی انجام می‌شود.",
      "توقف‌های بالای ۱۵ دقیقه باید با تحلیل علت ریشه‌ای ثبت شوند.",
    ],
    englishSummary:
      "Production Line 2 HSE safety protocol and in-process quality assurance SOP covering PPE checks, 2-hour sampling cadences, and downtime root-cause logging.",
    versions: [
      {
        id: "v4-1",
        version: "نسخه ۴.۱",
        author: u4,
        summary: "به‌روزرسانی رویه قرنطینه قطعات نامنطبق و افزودن فرم ثبت دیجیتال",
        createdAt: "2026-12-04T15:30:00.000Z",
      },
    ],
    comments: [],
  },
  {
    id: "d5",
    title: "راهنمای هویت بصری و لحن نوشتاری برند کسرا",
    excerpt:
      "قواعد دقیق استفاده از نشانه، پالت رنگی سرمه‌ای و طلایی، نظام تایپوگرافی وزیرمتن و اصول لحن نوشتاری در مستندات و کمپین‌ها.",
    spaceId: "sp5",
    spaceName: "بازاریابی و برند",
    status: "PUBLISHED",
    tags: ["برند", "طراحی", "تایپوگرافی"],
    author: u5,
    updatedAt: "2026-12-01T12:00:00.000Z",
    lastViewedAt: "2026-12-03T11:30:00.000Z",
    viewCount: 611,
    readTimeMin: 5,
    isFavorite: false,
    sections: [
      {
        id: "s1",
        heading: "۱. فلسفه رنگ و شخصیت برند",
        body: "پالت بصری برند بر پایه آبی جوهری آرشیوی برای القای اعتبار و دانش ماندگار و طلایی گرم به‌عنوان رنگ تأکید محدود طراحی شده است.",
      },
      {
        id: "s2",
        heading: "۲. اصول لحن نوشتاری",
        body: "لحن مکاتبات و رابط کاربری ما حرفه‌ای، شفاف، صمیمی و به دور از اصطلاحات پیچیده اداری است.",
        bullets: [
          "استفاده از جملات کوتاه، فعل‌های معلوم و دستورالعمل‌های قابل اجرا",
          "رعایت یکنواختی نیم‌فاصله و اعداد فارسی در تمام صفحات و گزارش‌ها",
        ],
      },
    ],
    keyPoints: [
      "رنگ اصلی آبی جوهری و رنگ تأکید طلایی گرم (حداکثر ۱۰٪ فضا) است.",
      "لحن نوشتاری باید شفاف، حرفه‌ای و عاری از عبارت‌پردازی اداری باشد.",
    ],
    englishSummary:
      "Kasra brand identity manual defining the archival ink-blue & warm manuscript-gold palette, Vazirmatn typography rules, and clear active-voice copy standards.",
    versions: [
      {
        id: "v5-1",
        version: "نسخه ۱.۲",
        author: u5,
        summary: "تکمیل بخش قوانین استفاده در حالت تاریک (Dark Mode)",
        createdAt: "2026-12-01T12:00:00.000Z",
      },
    ],
    comments: [],
  },
  {
    id: "d6",
    title: "قالب استاندارد قرارداد همکاری با پیمانکاران فنی",
    excerpt:
      "بندهای الزامی مالکیت فکری، تعهدات سطح خدمت (SLA)، شرایط فسخ و پیوست محرمانگی برای انعقاد قرارداد با پیمانکاران بیرونی.",
    spaceId: "sp6",
    spaceName: "حقوقی و قراردادها",
    status: "DRAFT",
    tags: ["قرارداد", "حقوقی", "پیمانکاران"],
    author: u6,
    updatedAt: "2026-12-04T21:15:00.000Z",
    viewCount: 94,
    readTimeMin: 10,
    isFavorite: false,
    sections: [
      {
        id: "s1",
        heading: "۱. موضوع قرارداد و مالکیت فکری",
        body: "کلیه خروجی‌های نرم‌افزاری، مستندات فنی و طراحی‌های تولیدشده در چارچوب این قرارداد متعلق به کارفرما بوده و پیمانکار حق واگذاری یا استفاده مجدد بدون مجوز کتبی را ندارد.",
      },
      {
        id: "s2",
        heading: "۲. محرمانگی و امنیت اطلاعات",
        body: "پیمانکار متعهد است پس از پایان همکاری کلیه دسترسی‌ها، نسخه‌های محلی و داده‌های آزمایشی را مطابق استاندارد پاک‌سازی امحا کرده و گواهی کتبی ارائه دهد.",
      },
    ],
    keyPoints: [
      "مالکیت کامل خروجی‌ها و کدهای منبع متعلق به سازمان کارفرما است.",
      "پیوست محرمانگی (NDA) به مدت ۵ سال پس از خاتمه قرارداد معتبر می‌ماند.",
    ],
    englishSummary:
      "Draft contractor master service agreement template covering IP assignment, SLA penalties, 5-year NDA obligations, and offboarding data destruction.",
    versions: [
      {
        id: "v6-1",
        version: "پیش‌نویس ۰.۹",
        author: u6,
        summary: "تنظیم بندهای جدید امنیت داده و مالکیت فکری هوش مصنوعی",
        createdAt: "2026-12-04T21:15:00.000Z",
      },
    ],
    comments: [
      {
        id: "c5",
        author: u3,
        content: "شرایط پرداخت مرحله‌ای بر اساس تحویل مایلستون‌ها شفاف‌تر شود.",
        createdAt: "2026-12-04T21:25:00.000Z",
      },
    ],
  },
  {
    id: "d7",
    title: "سیاست بازبینی و تأیید کد پیش از استقرار",
    excerpt:
      "الزامات بررسی همتایان (Code Review)، معیارهای پذیرش Pull Request، پوشش آزمون خودکار و چک‌لیست استقرار بدون توقف.",
    spaceId: "sp1",
    spaceName: "فناوری اطلاعات",
    status: "PUBLISHED",
    tags: ["توسعه نرم‌افزار", "کیفیت", "CI/CD"],
    author: u7,
    updatedAt: "2026-12-04T13:10:00.000Z",
    lastViewedAt: "2026-12-04T16:40:00.000Z",
    viewCount: 502,
    readTimeMin: 6,
    isFavorite: true,
    sections: [
      {
        id: "s1",
        heading: "۱. قواعد ارسال درخواست ادغام (PR)",
        body: "هر Pull Request باید روی یک تغییر مشخص متمرکز باشد، زیر ۴۰۰ خط تغییر داشته باشد و شامل توضیح کوتاه از دلیل تغییر و روش آزمون باشد.",
      },
      {
        id: "s2",
        heading: "۲. الزامات تأیید و استقرار",
        body: "ادغام در شاخه اصلی تنها پس از عبور کامل پایپ‌لاین CI، نبود هشدار امنیتی بحرانی و تأیید حداقل یک مهندس ارشد مجاز است.",
        bullets: [
          "حداقل ۸۰ درصد پوشش تست واحد برای ماژول‌های هسته تجاری",
          "بررسی خودکار تایپ‌اسکریپت و اسکن آسیب‌پذیری وابستگی‌ها",
        ],
      },
    ],
    keyPoints: [
      "هر PR باید متمرکز، زیر ۴۰۰ خط و دارای حداقل یک تأییدیه مهندس ارشد باشد.",
      "پوشش آزمون واحد برای منطق هسته نباید از ۸۰ درصد کمتر شود.",
    ],
    englishSummary:
      "Engineering code review policy enforcing focused PRs (<400 lines), mandatory senior approval, 80% unit test coverage, and automated CI security gates.",
    versions: [
      {
        id: "v7-1",
        version: "نسخه ۱.۸",
        author: u7,
        summary: "افزودن بند اسکن خودکار وابستگی‌ها پیش از ادغام",
        createdAt: "2026-12-04T13:10:00.000Z",
      },
    ],
    comments: [],
  },
  {
    id: "d8",
    title: "دستورالعمل مرخصی، دورکاری و مأموریت کاری",
    excerpt:
      "انواع مرخصی سالانه و استعلاجی، سیاست دورکاری ترکیبی، سقف انتقال مرخصی و مراحل ثبت درخواست در سامانه پرسنلی.",
    spaceId: "sp2",
    spaceName: "منابع انسانی",
    status: "PUBLISHED",
    tags: ["مرخصی", "دورکاری", "آیین‌نامه"],
    author: u2,
    updatedAt: "2026-12-02T10:30:00.000Z",
    lastViewedAt: "2026-12-03T09:10:00.000Z",
    viewCount: 1503,
    readTimeMin: 4,
    isFavorite: false,
    sections: [
      {
        id: "s1",
        heading: "۱. سقف مرخصی سالانه و نحوه ثبت",
        body: "هر همکار مشمول ۲۶ روز کاری مرخصی استحقاقی در سال است. برای مرخصی‌های بیش از ۳ روز متوالی، هماهنگی با سرپرست حداقل یک هفته پیش از شروع ضروری است.",
      },
      {
        id: "s2",
        heading: "۲. الگوی دورکاری ترکیبی (Hybrid)",
        body: "اعضای تیم‌های فنی و پشتیبانی می‌توانند با هماهنگی مدیر واحد تا ۲ روز در هفته به‌صورت دورکاری فعالیت کنند.",
      },
    ],
    keyPoints: [
      "سقف مرخصی استحقاقی ۲۶ روز کاری در سال و امکان ذخیره تا ۹ روز است.",
      "الگوی دورکاری ترکیبی تا ۲ روز در هفته با هماهنگی مدیر واحد مجاز است.",
    ],
    englishSummary:
      "Employee leave and hybrid work policy detailing 26 annual PTO days, 1-week notice for extended leave, and up to 2 remote workdays per week.",
    versions: [
      {
        id: "v8-1",
        version: "نسخه ۲.۱",
        author: u2,
        summary: "شفاف‌سازی قانون دورکاری دو روز در هفته",
        createdAt: "2026-12-02T10:30:00.000Z",
      },
    ],
    comments: [],
  },
  {
    id: "d9",
    title: "راهنمای مدیریت حوادث و پاسخ به بحران (Incident Runbook)",
    excerpt:
      "سطح‌بندی شدت حوادث (SEV1 تا SEV3)، نقش فرمانده حادثه، زمان‌بندی اطلاع‌رسانی و الگوی تحلیل پس از حادثه (Postmortem).",
    spaceId: "sp1",
    spaceName: "فناوری اطلاعات",
    status: "IN_REVIEW",
    tags: ["SRE", "پایش", "مدیریت بحران"],
    author: u7,
    updatedAt: "2026-12-03T19:00:00.000Z",
    viewCount: 274,
    readTimeMin: 8,
    isFavorite: true,
    sections: [
      {
        id: "s1",
        heading: "۱. طبقه‌بندی شدت حوادث",
        body: "حوادث بر اساس میزان اثرگذاری بر مشتریان و سرویس‌های حیاتی در سه سطح تعریف می‌شوند و برای SEV1 اتاق وضعیت ظرف ۱۵ دقیقه تشکیل می‌شود.",
      },
      {
        id: "s2",
        heading: "۲. گزارش بدون سرزنش پس از حادثه",
        body: "ظرف ۴۸ ساعت پس از رفع هر حادثه سطح ۱ یا ۲، سند Postmortem بدون سرزنش فردی تدوین و اقدامات پیشگیرانه با مسئول مشخص ثبت می‌شود.",
      },
    ],
    keyPoints: [
      "تشکیل اتاق وضعیت برای حوادث SEV1 حداکثر ظرف ۱۵ دقیقه انجام می‌شود.",
      "تدوین گزارش Postmortem بدون سرزنش ظرف ۴۸ ساعت پس از رفع حادثه الزامی است.",
    ],
    englishSummary:
      "Incident response runbook defining SEV1–SEV3 severities, 15-minute SEV1 mobilization SLA, and blameless 48-hour postmortem procedures.",
    versions: [
      {
        id: "v9-1",
        version: "نسخه ۱.۰ (بازبینی)",
        author: u7,
        summary: "نسخه اولیه دستورالعمل پاسخ به بحران بر اساس ساختار SRE",
        createdAt: "2026-12-03T19:00:00.000Z",
      },
    ],
    comments: [],
  },
  {
    id: "d10",
    title: "آیین‌نامه خرید سازمانی و تنخواه‌گردانی واحدها",
    excerpt:
      "حدود اختیارات تأیید خرید، استعلام سه قیمتی، سقف تنخواه ماهانه و مدارک لازم برای تسویه فاکتورها.",
    spaceId: "sp3",
    spaceName: "مالی و حسابداری",
    status: "PUBLISHED",
    tags: ["خرید", "تنخواه", "مالی"],
    author: u3,
    updatedAt: "2026-11-26T11:45:00.000Z",
    viewCount: 418,
    readTimeMin: 5,
    isFavorite: false,
    sections: [
      {
        id: "s1",
        heading: "۱. سطوح مجاز خرید",
        body: "خریدهای خرد تا سقف ۲۰ میلیون تومان از محل تنخواه واحد و با تأیید مدیر واحد قابل انجام است؛ خریدهای بالاتر نیازمند استعلام سه قیمتی و تأیید کمیته تدارکات است.",
      },
    ],
    keyPoints: [
      "سقف خرید از تنخواه واحد ۲۰ میلیون تومان تعیین شده است.",
      "برای مبالغ بالاتر ارائه حداقل سه پیش‌فاکتور معتبر الزامی است.",
    ],
    englishSummary:
      "Procurement and petty cash regulation defining approval thresholds and mandatory three-quote bidding requirements.",
    versions: [
      {
        id: "v10-1",
        version: "نسخه ۱.۳",
        author: u3,
        summary: "به‌روزرسانی سقف تنخواه ماهانه برای سال ۱۴۰۵",
        createdAt: "2026-11-26T11:45:00.000Z",
      },
    ],
    comments: [],
  },
  {
    id: "d11",
    title: "نسخه قدیمی آیین‌نامه حضور و غیاب (۱۴۰۳)",
    excerpt:
      "سند منسوخ‌شده مقررات تردد و ساعات شناور سال ۱۴۰۳؛ جهت استناد تاریخی بایگانی شده است.",
    spaceId: "sp2",
    spaceName: "منابع انسانی",
    status: "ARCHIVED",
    tags: ["بایگانی", "آیین‌نامه", "۱۴۰۳"],
    author: u2,
    updatedAt: "2026-06-14T08:00:00.000Z",
    viewCount: 689,
    readTimeMin: 4,
    isFavorite: false,
    sections: [
      {
        id: "s1",
        heading: "۱. یادداشت بایگانی",
        body: "این سند با انتشار دستورالعمل جدید مرخصی و دورکاری ترکیبی جایگزین شده و صرفاً جهت حفظ سوابق سازمانی نگهداری می‌شود.",
      },
    ],
    keyPoints: [
      "این سند منسوخ شده و نسخه جایگزین آن در فضای منابع انسانی منتشر شده است.",
    ],
    englishSummary:
      "Archived 2024 attendance and flexible-hours regulation superseded by the current hybrid work policy.",
    versions: [
      {
        id: "v11-1",
        version: "نسخه ۱.۰ (بایگانی)",
        author: u2,
        summary: "انتقال به بایگانی پس از تصویب آیین‌نامه جدید",
        createdAt: "2026-06-14T08:00:00.000Z",
      },
    ],
    comments: [],
  },
  {
    id: "d12",
    title: "گزارش مهاجرت سرورهای دیتاسنتر قدیم (آرشیو)",
    excerpt:
      "مستندات فنی پروژه انتقال سرویس‌ها از دیتاسنتر قدیمی به ابر خصوصی سازمان؛ پروژه تکمیل و سند بایگانی شده است.",
    spaceId: "sp1",
    spaceName: "فناوری اطلاعات",
    status: "ARCHIVED",
    tags: ["مهاجرت", "دیتاسنتر", "بایگانی"],
    author: u1,
    updatedAt: "2026-05-03T13:20:00.000Z",
    viewCount: 312,
    readTimeMin: 7,
    isFavorite: false,
    sections: [
      {
        id: "s1",
        heading: "۱. خلاصه تکمیل پروژه",
        body: "انتقال ۴۲ سرویس عملیاتی با کمترین توقف (زیر ۴ دقیقه) به پایان رسید و زیرساخت قبلی به‌طور کامل از مدار خارج شد.",
      },
    ],
    keyPoints: [
      "۴۲ سرویس بدون از دست رفتن داده به زیرساخت ابری جدید منتقل شدند.",
    ],
    englishSummary:
      "Completed legacy datacenter migration archive documenting zero-data-loss transfer of 42 production services.",
    versions: [
      {
        id: "v12-1",
        version: "نسخه پایانی",
        author: u1,
        summary: "بستن مستندات پروژه و انتقال به بایگانی",
        createdAt: "2026-05-03T13:20:00.000Z",
      },
    ],
    comments: [],
  },
];

export const initialActivities: KActivity[] = [
  {
    id: "a1",
    actor: u6,
    action: "CREATED",
    documentTitle: "قالب استاندارد قرارداد همکاری با پیمانکاران فنی",
    documentId: "d6",
    createdAt: "2026-12-04T21:15:00.000Z",
  },
  {
    id: "a2",
    actor: u1,
    action: "UPDATED",
    documentTitle: "راهنمای جامع امنیت زیرساخت ابری",
    documentId: "d1",
    createdAt: "2026-12-04T20:40:00.000Z",
  },
  {
    id: "a3",
    actor: u7,
    action: "COMMENTED",
    documentTitle: "راهنمای جامع امنیت زیرساخت ابری",
    documentId: "d1",
    createdAt: "2026-12-04T19:15:00.000Z",
  },
  {
    id: "a4",
    actor: u2,
    action: "UPDATED",
    documentTitle: "فرآیند جذب، استخدام و آنبوردینگ نیروی جدید",
    documentId: "d2",
    createdAt: "2026-12-04T18:00:00.000Z",
  },
  {
    id: "a5",
    actor: u4,
    action: "PUBLISHED",
    documentTitle: "استاندارد ایمنی و کنترل کیفیت خط تولید شماره ۲",
    documentId: "d4",
    createdAt: "2026-12-04T15:30:00.000Z",
  },
  {
    id: "a6",
    actor: u1,
    action: "APPROVED",
    documentTitle: "سیاست بازبینی و تأیید کد پیش از استقرار",
    documentId: "d7",
    createdAt: "2026-12-04T13:10:00.000Z",
  },
  {
    id: "a7",
    actor: u6,
    action: "COMMENTED",
    documentTitle: "دستورالعمل تهیه گزارش‌های مالی فصلی",
    documentId: "d3",
    createdAt: "2026-12-04T09:10:00.000Z",
  },
];

export const initialNotifications: KNotification[] = [
  {
    id: "n1",
    title: "نظر جدید روی سند امنیت ابر",
    description: "آرش بهرامی روی «راهنمای جامع امنیت زیرساخت ابری» دیدگاه ثبت کرد.",
    href: "/documents/d1",
    createdAt: "2026-12-04T19:15:00.000Z",
    read: false,
    type: "comment",
  },
  {
    id: "n2",
    title: "سند آماده بازبینی و تأیید",
    description: "مریم کریمی سند «دستورالعمل تهیه گزارش‌های مالی فصلی» را برای بازبینی ارسال کرد.",
    href: "/documents/d3",
    createdAt: "2026-12-04T09:30:00.000Z",
    read: false,
    type: "approval",
  },
  {
    id: "n3",
    title: "انتشار استاندارد جدید خط تولید",
    description: "حسین موسوی «استاندارد ایمنی و کنترل کیفیت خط تولید شماره ۲» را منتشر کرد.",
    href: "/documents/d4",
    createdAt: "2026-12-04T15:30:00.000Z",
    read: true,
    type: "publish",
  },
  {
    id: "n4",
    title: "دعوت عضو جدید به سازمان",
    description: "دعوت‌نامه همکاری برای الهام شریفی در واحد تولید و عملیات ارسال شد.",
    href: "/users",
    createdAt: "2026-12-02T10:00:00.000Z",
    read: true,
    type: "mention",
  },
];

export const initialOrgSettings: KOrgSettings = {
  orgName: "شرکت فناوری آریان",
  orgDomain: "arian-tech.ir",
  orgTagline: "مرجع یکپارچه دانش و مستندات سازمانی",
  defaultVisibility: "ORG",
  requireReviewBeforePublish: true,
  ssoEnabled: true,
  twoFactorRequired: true,
  density: "comfortable",
  emailNotifications: true,
  mentionNotifications: true,
  weeklyDigest: true,
};

export const monthlyMetrics: KMonthlyMetric[] = [
  { month: "فروردین", views: 19200, docsCreated: 38, activeContributors: 62 },
  { month: "اردیبهشت", views: 22450, docsCreated: 46, activeContributors: 71 },
  { month: "خرداد", views: 25800, docsCreated: 54, activeContributors: 78 },
  { month: "تیر", views: 24100, docsCreated: 49, activeContributors: 74 },
  { month: "مرداد", views: 29300, docsCreated: 63, activeContributors: 89 },
  { month: "شهریور", views: 32900, docsCreated: 71, activeContributors: 96 },
  { month: "مهر", views: 35600, docsCreated: 79, activeContributors: 104 },
  { month: "آبان", views: 38420, docsCreated: 86, activeContributors: 118 },
];

// Keep backwards-compatible exports for any direct imports
export const users = initialUsers;
export const spaces = initialSpaces;
export const documents = initialDocuments;
export const activities = initialActivities;
export const currentUser: KUser = initialUsers[0]!;

export const statusLabelsFa: Record<string, string> = {
  DRAFT: "پیش‌نویس",
  IN_REVIEW: "در حال بازبینی",
  PUBLISHED: "منتشرشده",
  ARCHIVED: "بایگانی‌شده",
};

export const actionLabelsFa: Record<string, string> = {
  CREATED: "سند را ایجاد کرد",
  UPDATED: "سند را ویرایش کرد",
  COMMENTED: "روی سند نظر ثبت کرد",
  PUBLISHED: "سند را منتشر کرد",
  APPROVED: "سند را تأیید کرد",
  ARCHIVED: "سند را بایگانی کرد",
};

export const roleLabelsFa: Record<string, string> = {
  OWNER: "مالک",
  ADMIN: "مدیر سیستم",
  MANAGER: "مدیر",
  EDITOR: "ویرایشگر",
  REVIEWER: "بازبین",
  VIEWER: "بیننده",
  GUEST: "مهمان",
};

export const userStatusLabelsFa: Record<string, string> = {
  ACTIVE: "فعال",
  INVITED: "دعوت‌شده",
  INACTIVE: "غیرفعال",
};
