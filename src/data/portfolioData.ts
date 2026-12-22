import type {
  EducationItem,
  ExperienceItem,
  ExploringItem,
  FreelancePlatform,
  Language,
  MilestoneItem,
  PricingPlanItem,
  ProjectItem,
  ServiceItem,
  SoftSkillItem,
  SpokenLanguage,
  TestimonialItem,
  ToolItem,
} from '../types/portfolio';

export const ASSETS = {
  ciscoCert: '/assets/cisco_intro_data_science_certificate-DjOcgnNS.jpg',
  ciscoLogo: '/assets/cisco_logo.png',
  adultCensusCover: '/assets/adult_census_income_ml_1795428777065-ZvSEE2MV.jpg',
  homeCreditCover: '/assets/home_credit_risk_eda_1795428777715-C_I_7CvQ.jpg',
  aircraftCover: '/assets/project_aircraft_stability_1795411257330-Cvb6ZhSW.jpg',
  aerotrustCover: '/assets/project_aerotrust_digital_twin_1797714803102.jpg',
  airlinesCover: '/assets/project_airlines_1795407623961-CMw2pU3c.jpg',
  dryBeanCover: '/assets/project_dry_bean_1795407623938-DLUM19RB.jpg',
  incomePredictionCover: '/assets/project_income_prediction_1795407622647-CXOL6Es1.jpg',
  onlineRetailCover: '/assets/project_online_retail_1795407623200-DfvCIF7Y.jpg',
  retailChurnCover: '/assets/project_retail_churn_1795407623988-BKcvLB3z.jpg',
  smartdocCover: '/assets/project_smartdoc_ai_1795407624834-bgKbA8_h.jpg',
  whoIAmArtwork: '/assets/who_i_am_aviation_ai_1795407622971-L6OMuGP1.jpg',
  itiCert: '/assets/aistudio/pic_20261125143529_0_c563e5f1.jpg',
  itiLogo: '/assets/iti_logo-DlEWC5pG.png',
  ntiLogo: '/assets/nti_logo-C5l1V2xA.jpg',
  approvedLogoPng: '/assets/samia_approved_logo-DDrVEpi2.png',
  approvedLogoDarkPng: '/assets/samia_approved_logo_dark.png',
  approvedLogoWebp: '/assets/aistudio/file_0000000051988210a9290e6ea33df2bf_19ab61e8.webp',
  portraitPng: '/assets/samia_portrait_illustrated-DZxQn3K5.png',
  portraitWebp: '/assets/aistudio/1795409342558_49697b59.webp',
  znuLogo: '/assets/zagazig_national_university_logo-BYPX_dc7.png',
} as const;

export const CONTACT_INFO = {
  email: 'samiaalwarwari@gmail.com',
  phoneDisplay: '01005507967',
  phoneIntl: '+201005507967',
  whatsapp: 'https://wa.me/201005507967',
  linkedin:
    'https://www.linkedin.com/in/samia-hassan17?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  github: 'https://github.com/samia-17',
} as const;

export const FREELANCE_PLATFORMS: FreelancePlatform[] = [
  {
    id: 'mostaql',
    nameEn: 'Mostaql',
    nameAr: 'مستقل',
    logo: '/assets/aistudio/IMG_d01d80e9-866a-49b2-acb1-f7465900294e_4d0d42c5.png',
    bgClass: 'bg-[#3897d3]',
    imgClass: 'object-cover',
    profileUrl: 'https://mostaql.com/u/Samia_ALwarwary',
  },
  {
    id: 'khamsat',
    nameEn: 'Khamsat',
    nameAr: 'خمسات',
    logo: '/assets/aistudio/IMG_c07aa480-d77f-4f0d-ba4f-7ded3a33b5f0_a3bea29a.jpg',
    bgClass: 'bg-white',
    imgClass: 'object-contain p-0.5',
    profileUrl: 'https://khamsat.com/user/samia_alwarwari',
  },
  {
    id: 'nafezly',
    nameEn: 'Nafezly',
    nameAr: 'نفذلي',
    logo: '/assets/aistudio/IMG_ea8ea415-b7c7-42dd-890f-d01036c1c7db_ab1a161a.png',
    bgClass: 'bg-[#0098ff]',
    imgClass: 'object-contain p-0.5',
    profileUrl: 'https://nafezly.com/u/Samia_Alwarwari',
  },
  {
    id: 'upwork',
    nameEn: 'Upwork',
    nameAr: 'Upwork',
    logo: '/assets/aistudio/IMG_43bf0347-ab2f-46da-9c54-e4d7b5811a2f_f4b114ac.jpg',
    bgClass: 'bg-[#1d4354]',
    imgClass: 'object-contain p-0.5',
    profileUrl: '',
  },
  {
    id: 'kafil',
    nameEn: 'Kafiil',
    nameAr: 'كفيل',
    logo: '/assets/kafiil_logo.svg',
    bgClass: 'bg-white',
    imgClass: 'object-contain p-1.5',
    profileUrl: '',
  },
];

const PROFILE_EN = {
  name: 'Samia Hassan',
  firstName: 'Samia',
  lastName: 'Hassan',
  heroBadge: 'Aviation Information Systems · Zagazig National University',
  heroKicker: 'HELLO, I AM',
  heroSubtitle: 'Aviation Information Systems · AI & Data Analysis',
  heroLead:
    'Transforming structured datasets into explainable insights and reliable predictive models through disciplined data preparation and honest evaluation.',
  approvedLogoUrl: ASSETS.approvedLogoPng,
  approvedLogoWebpUrl: ASSETS.approvedLogoWebp,
  illustratedPortraitUrl: ASSETS.portraitPng,
  illustratedPortraitWebpUrl: ASSETS.portraitWebp,
  illustratedPortraitAlt: 'Full-body illustrated portrait of Samia Hassan with aviation emblem',
  whoIAmArtworkUrl: ASSETS.whoIAmArtwork,
  whoIAmArtworkAlt:
    'Architectural aviation and data mesh illustration representing Aviation, AI, and Data',
  whoIAmHeading: 'WHO I AM',
  aboutOpeningStatement:
    'Your data is more than numbers. It can help you understand and improve your work.',
  whoIAmSubtitle: 'Where Aviation Meets Intelligent Data.',
  whoIAmMotif: 'AVIATION × AI × DATA',
  whoIAmLocation: 'Aviation Information Systems',
  howIWorkLabel: 'How I Work',
  howIWorkText:
    'I start by understanding the project goals, reviewing and preparing the data, choosing a suitable analysis or modeling approach, and evaluating the results before delivering organized files with a clear explanation.',
  aboutCtaHeading: 'Have a dataset or project in mind?',
  aboutCtaText: "Send me the details, and let's discuss the best way to approach it.",
  whoIAmBadges: [
    "ZNU '28",
    'ITI AI Agents (120h)',
    'NTI Machine Learning',
    'Cisco Data Science',
    'Python & SQL',
  ],
  whoIAmParagraphs: [
    'I help you understand your data, discover patterns, and turn it into clear results through Data Analysis and Machine Learning.',
    "I'm Samia Hassan, a third-year Aviation Information Systems student interested in applying Python to Data Analysis and Machine Learning.",
    "Whether you're a small business owner trying to understand sales and customer data, or a student or researcher working with a dataset that needs preparation and analysis, I can help you work through the process from raw data to meaningful results.",
    'My work includes Data Cleaning and Preparation, Exploratory Data Analysis, Data Visualization, and building and evaluating Machine Learning Models.',
    "I've completed the Machine Learning training program at NTI and developed my skills through hands-on projects.",
  ],
  footerTagline: 'Aviation · AI · Data Analysis',
  cvUrl: '',
};

export function getProfile(lang: Language) {
  if (lang === 'en') return PROFILE_EN;
  return {
    ...PROFILE_EN,
    name: 'سامية حسن',
    firstName: 'سامية',
    lastName: 'حسن',
    heroBadge: 'نظم معلومات الطيران · جامعة الزقازيق الأهلية',
    heroKicker: 'مرحبًا، أنا',
    heroSubtitle: 'نظم معلومات الطيران · الذكاء الاصطناعي وتحليل البيانات',
    heroLead:
      'تحويل مجموعات البيانات المنظمة إلى رؤى واضحة ونماذج تنبؤية موثوقة عبر التجهيز الدقيق للبيانات والتقييم الموضوعي.',
    illustratedPortraitAlt: 'صورة فنية كاملة لسامية حسن مع شعار الطيران',
    whoIAmArtworkAlt: 'رسم معماري يجمع بين الطيران والذكاء الاصطناعي وتحليل البيانات',
    whoIAmHeading: 'من أنا',
    aboutOpeningStatement:
      'بياناتك أكثر من مجرد أرقام؛ يمكنها مساعدتك على فهم عملك وتطويره.',
    whoIAmSubtitle: 'حيث يلتقي الطيران بالبيانات الذكية.',
    whoIAmMotif: 'الطيران × الذكاء الاصطناعي × البيانات',
    whoIAmLocation: 'نظم معلومات الطيران',
    howIWorkLabel: 'كيف أعمل',
    howIWorkText:
      'أبدأ بفهم أهداف المشروع، ثم مراجعة البيانات وتجهيزها، واختيار أسلوب التحليل أو النمذجة المناسب، وتقييم النتائج قبل تسليم ملفات منظمة مصحوبة بشرح واضح.',
    aboutCtaHeading: 'هل لديك مجموعة بيانات أو مشروع في ذهنك؟',
    aboutCtaText: 'أرسل لي التفاصيل، ولنناقش معًا أفضل طريقة للتعامل معه.',
    whoIAmBadges: [
      'جامعة الزقازيق الأهلية 28',
      'ITI وكلاء AI (120 ساعة)',
      'تدريب NTI لتعلم الآلة',
      'شهادة Cisco للبيانات',
      'Python و SQL',
    ],
    whoIAmParagraphs: [
      'أساعدك على فهم بياناتك، واكتشاف الأنماط، وتحويلها إلى نتائج واضحة من خلال تحليل البيانات وتعلم الآلة.',
      'أنا سامية حسن، طالبة في السنة الثالثة بتخصص نظم معلومات الطيران، مهتمة بتطبيق لغة Python في تحليل البيانات وتعلم الآلة.',
      'سواء كنت صاحب مشروع صغير تسعى لفهم بيانات المبيعات والعملاء، أو طالبًا أو باحثًا يعمل على مجموعة بيانات تحتاج إلى تجهيز وتحليل، يمكنني مساعدتك خلال المراحل المختلفة من البيانات الخام وصولًا إلى نتائج ذات معنى.',
      'يشمل عملي تنظيف البيانات وتجهيزها، والتحليل الاستكشافي للبيانات، وتصور البيانات، وبناء وتقييم نماذج تعلم الآلة.',
      'أتممت برنامج التدريب في تعلم الآلة في المعهد القومي للاتصالات (NTI) وطوّرت مهاراتي من خلال مشاريع تطبيقية عملية.',
    ],
    footerTagline: 'نظم الطيران · الذكاء الاصطناعي · تحليل البيانات',
  };
}

const EDUCATION_EN: EducationItem[] = [
  {
    id: 'znu-degree',
    period: '2024–2028',
    title: 'Bachelor of Computers and Information',
    institution: 'Zagazig National University',
    details: 'Program: Aviation Information Systems',
    facultyLabel: 'Faculty of Computers & Information',
    logo: ASSETS.znuLogo,
    type: 'degree',
    tags: ['Machine Learning', 'Data Analysis', 'Aviation Systems', 'Python & SQL', 'Databases'],
  },
  {
    id: 'iti-cert',
    period: 'Jul 5 – Aug 30, 2026 · 120 hours',
    title: 'AI Agents Development Using Python',
    institution: 'ITI — Information Technology Institute',
    officialUrl: 'https://iti.gov.eg/',
    officialLabel: 'iti.gov.eg',
    details: 'Verified completion credential covering Python AI systems, FastAPI, SQL, and LLMs.',
    category: 'ai',
    logo: ASSETS.itiLogo,
    type: 'certificate',
    certificateImage: ASSETS.itiCert,
    tags: ['Python', 'FastAPI', 'SQL', 'LLMs', 'AI Agents'],
  },
  {
    id: 'cisco-cert',
    period: 'Issued Sep 10, 2026',
    title: 'Introduction to Data Science',
    institution: 'Cisco Networking Academy',
    details: 'Certificate of course completion covering the foundations of data science.',
    category: 'data',
    logo: ASSETS.ciscoLogo,
    type: 'certificate',
    certificateImage: ASSETS.ciscoCert,
    tags: ['Data Science', 'Data Analysis', 'Analytics', 'Foundations'],
  },
];

export function getEducation(lang: Language): EducationItem[] {
  if (lang === 'en') return EDUCATION_EN;
  return EDUCATION_EN.map((item) => {
    switch (item.id) {
      case 'znu-degree':
        return {
          ...item,
          title: 'بكالوريوس الحاسبات والمعلومات',
          institution: 'جامعة الزقازيق الأهلية (Zagazig National University)',
          details: 'البرنامج: نظم معلومات الطيران (Aviation Information Systems)',
          facultyLabel: 'كلية الحاسبات والمعلومات',
          tags: ['تعلم الآلة', 'تحليل البيانات', 'نظم الطيران', 'Python و SQL', 'قواعد البيانات'],
        };
      case 'iti-cert':
        return {
          ...item,
          period: '5 يوليو – 30 أغسطس 2026 · 120 ساعة',
          title: 'تطوير وكلاء الذكاء الاصطناعي باستخدام Python',
          institution: 'معهد تكنولوجيا المعلومات (ITI)',
          details:
            'شهادة إتمام معتمدة تغطي أنظمة الذكاء الاصطناعي بلغة Python وFastAPI وSQL والنماذج اللغوية LLMs.',
        };
      case 'cisco-cert':
        return {
          ...item,
          period: 'صدرت في 10 سبتمبر 2026',
          title: 'مقدمة في علم البيانات (Introduction to Data Science)',
          institution: 'أكاديمية Cisco للشبكات',
          details: 'شهادة إتمام مسار تغطي الأساسيات والمبادئ الجوهرية لعلم البيانات.',
          tags: ['علم البيانات', 'تحليل البيانات', 'الأساسيات'],
        };
      default:
        return item;
    }
  });
}

export const TOOLS_LIST: ToolItem[] = [
  { id: 'scikit-learn', name: 'Scikit-learn', category: 'AI & ML' },
  { id: 'pandas', name: 'Pandas', category: 'Data Analysis' },
  { id: 'numpy', name: 'NumPy', category: 'Scientific Computing' },
  { id: 'matplotlib', name: 'Matplotlib', category: 'Visualization' },
  { id: 'seaborn', name: 'Seaborn', category: 'Statistical Plots' },
  { id: 'fastapi', name: 'FastAPI', category: 'Backend APIs' },
  { id: 'sql', name: 'SQL', category: 'Relational Querying' },
  { id: 'jupyter', name: 'Jupyter Notebook', category: 'Interactive Lab' },
  { id: 'colab', name: 'Google Colab', category: 'Cloud Notebooks' },
  { id: 'vscode', name: 'Visual Studio Code', category: 'Code Editor' },
];

export const SPOKEN_LANGUAGES: Record<Language, SpokenLanguage[]> = {
  en: [
    { name: 'Arabic', level: 'Native' },
    { name: 'English', level: 'Intermediate' },
  ],
  ar: [
    { name: 'العربية', level: 'اللغة الأم' },
    { name: 'الإنجليزية', level: 'متوسط' },
  ],
};

export const EXPLORING_TRACKS: Record<Language, ExploringItem[]> = {
  en: [
    {
      title: 'Agentic AI & Tool-Calling Workflows',
      tag: 'ITI Follow-Up',
      description:
        'Extending FastAPI and LLM tool-use patterns from the 120-hour ITI program into document assistants like SmartDoc AI.',
    },
    {
      title: 'Aviation Operations & Flight Data Modeling',
      tag: 'ZNU Domain Focus',
      description:
        'Connecting Aviation Information Systems coursework with Python numerical simulations and structured airline datasets.',
    },
    {
      title: 'Robust ML Evaluation & Leak-Free Pipelines',
      tag: 'Core Practice',
      description:
        'Practising clean preprocessing, anomaly handling, and honest metric comparison across tabular datasets.',
    },
  ],
  ar: [
    {
      title: 'مسارات وكلاء الذكاء الاصطناعي (Agentic AI)',
      tag: 'تطوير بعد تدريب ITI',
      description:
        'توسيع تطبيقات FastAPI والنماذج اللغوية من برنامج ITI (120 ساعة) إلى مشاريع مثل SmartDoc AI.',
    },
    {
      title: 'نمذجة بيانات الطيران والعمليات الجوية',
      tag: 'تخصص نظم الطيران',
      description:
        'ربط الدراسة الأكاديمية في نظم معلومات الطيران بالمحاكاة العددية وتحليل بيانات شركات الطيران.',
    },
    {
      title: 'مسارات تعلم الآلة النظيفة والتقييم الموضوعي',
      tag: 'منهجية العمل',
      description:
        'التركيز على تنظيف البيانات ومعالجة القيم الشاذة وتقييم النماذج دون تسرب بيانات أو مبالغة.',
    },
  ],
};

export const MILESTONES_DATA: Record<Language, MilestoneItem[]> = {
  en: [
    {
      id: 'iti-milestone',
      title: 'ITI AI Agents Program (120 Hours)',
      org: 'Information Technology Institute',
      officialUrl: 'https://iti.gov.eg/',
      officialLabel: 'iti.gov.eg',
      description:
        'Completed intensive training in Python AI engineering, FastAPI services, SQL, and LLM workflows.',
    },
    {
      id: 'nti-milestone',
      title: 'NTI Machine Learning Track',
      org: 'National Telecommunication Institute',
      officialUrl: 'https://www.nti.sci.eg/',
      officialLabel: 'nti.sci.eg',
      description:
        'Built end-to-end proficiency in supervised modeling, preprocessing, and comparative model evaluation.',
    },
    {
      id: 'cisco-milestone',
      title: 'Cisco Data Science Credential',
      org: 'Cisco Networking Academy',
      description:
        'Earned verified certification covering foundational data science principles and analytical thinking.',
    },
    {
      id: 'aviation-milestone',
      title: 'Aviation × AI Interdisciplinary Track',
      org: 'Zagazig National University',
      description:
        'Applying Python modeling to aircraft fuel-mass stability (F-16 & C-130) alongside 9 applied projects.',
    },
  ],
  ar: [
    {
      id: 'iti-milestone',
      title: 'برنامج تطوير وكلاء الذكاء الاصطناعي (120 ساعة)',
      org: 'معهد تكنولوجيا المعلومات — ITI',
      officialUrl: 'https://iti.gov.eg/',
      officialLabel: 'iti.gov.eg',
      description:
        'إتمام تدريب مكثف في تطوير أنظمة AI بلغة Python وFastAPI وقواعد بيانات SQL والنماذج اللغوية.',
    },
    {
      id: 'nti-milestone',
      title: 'مسار تعلم الآلة التطبيقي',
      org: 'المعهد القومي للاتصالات — NTI',
      officialUrl: 'https://www.nti.sci.eg/',
      officialLabel: 'nti.sci.eg',
      description:
        'إتقان عملي لدورة تعلم الآلة الخاضع للإشراف من تنظيف البيانات إلى تقييم النماذج.',
    },
    {
      id: 'cisco-milestone',
      title: 'شهادة أساسيات علم البيانات',
      org: 'أكاديمية Cisco للشبكات',
      description:
        'الحصول على شهادة معتمدة تغطي مبادئ علم البيانات ومنهجيات التفكير التحليلي.',
    },
    {
      id: 'aviation-milestone',
      title: 'مسار التكامل بين الطيران والذكاء الاصطناعي',
      org: 'جامعة الزقازيق الأهلية',
      description:
        'تطبيق النمذجة الرياضية بـ Python على اتزان الطائرات (F-16 و C-130) ضمن 9 مشاريع تطبيقية.',
    },
  ],
};

const EXPERIENCE_EN: ExperienceItem[] = [
  {
    id: 'iti-training',
    title: 'AI Agents Development Using Python',
    organization: 'ITI — Information Technology Institute',
    officialUrl: 'https://iti.gov.eg/',
    officialLabel: 'iti.gov.eg',
    meta: 'Completed Training · 120 hours · Jul – Aug 2026',
    logo: ASSETS.itiLogo,
    challenge:
      'Extend analytical coding into structured AI-powered backend applications and tool integration.',
    action: [
      'Studied Python programming for AI applications alongside the FastAPI framework',
      'Worked with SQL and relational database fundamentals',
      'Applied LLM fundamentals, API integration, and AI agent workflows',
    ],
    result: 'Completed the 120-hour program and earned the ITI completion certificate.',
    tools: ['Python', 'FastAPI', 'SQL', 'LLMs', 'AI Agents'],
  },
  {
    id: 'nti-training',
    title: 'Machine Learning Training',
    organization: 'NTI — National Telecommunication Institute',
    officialUrl: 'https://www.nti.sci.eg/',
    officialLabel: 'nti.sci.eg',
    meta: 'Completed Training',
    logo: ASSETS.ntiLogo,
    challenge: 'Establish a disciplined end-to-end foundation in supervised machine learning.',
    action: [
      'Applied the end-to-end machine learning workflow in Python',
      'Practised data cleaning, preprocessing, model training, and comparative evaluation',
    ],
    result:
      'Completed the end-to-end training program with practical proficiency in supervised modeling and evaluation.',
    tools: ['Python', 'Scikit-learn', 'Data Preprocessing', 'Model Evaluation'],
  },
];

export function getExperience(lang: Language): ExperienceItem[] {
  if (lang === 'en') return EXPERIENCE_EN;
  return EXPERIENCE_EN.map((item) =>
    item.id === 'iti-training'
      ? {
          ...item,
          title: 'تطوير وكلاء الذكاء الاصطناعي باستخدام Python',
          organization: 'معهد تكنولوجيا المعلومات — ITI',
          meta: 'تدريب مكتمل · 120 ساعة · يوليو – أغسطس 2026',
          challenge:
            'توسيع البرمجة التحليلية لبناء تطبيقات خلفية مدعومة بالذكاء الاصطناعي وتكامل الأدوات البرمجية.',
          action: [
            'دراسة برمجة Python لتطبيقات الذكاء الاصطناعي إلى جانب إطار عمل FastAPI',
            'التعامل مع لغة SQL وأساسيات قواعد البيانات العلائقية',
            'تطبيق أساسيات النماذج اللغوية (LLMs) وربط واجهات البرمجة وبناء مسارات AI Agents',
          ],
          result: 'إتمام البرنامج التدريبي لمدة 120 ساعة والحصول على شهادة الإتمام من معهد ITI.',
        }
      : {
          ...item,
          title: 'التدريب العملي في تعلم الآلة (Machine Learning)',
          organization: 'المعهد القومي للاتصالات — NTI',
          meta: 'تدريب مكتمل',
          challenge: 'بناء أساس منهجي متكامل من البداية للنهاية في تعلم الآلة الخاضع للإشراف.',
          action: [
            'تطبيق دورة حياة تعلم الآلة كاملة باستخدام لغة Python',
            'ممارسة تنظيف البيانات وتجهيز الخصائص وتدريب النماذج والمقارنة التقييمية بينها',
          ],
          result:
            'إتمام البرنامج التدريبي التطبيقي باكتساب كفاءة عملية في النمذجة الخاضعة للإشراف وتقييم النماذج.',
        }
  );
}

const SERVICES_EN: ServiceItem[] = [
  {
    id: 'data-cleaning',
    index: '01',
    title: 'Data Cleaning & Preprocessing',
    description:
      'Transforming raw, inconsistent spreadsheets and multi-file datasets into reliable, analysis-ready data structures.',
    problem:
      'Raw tables frequently contain missing entries, duplicate records, mixed types, and anomalous values that distort downstream analysis.',
    result:
      'Clean, validated datasets with consistent schemas, transparent imputation rules, and reproducible Python preprocessing pipelines.',
    tools: ['Python', 'Pandas', 'NumPy', 'Scikit-learn'],
  },
  {
    id: 'exploratory-analysis',
    index: '02',
    title: 'Exploratory Analysis & Visualization',
    description:
      'Uncovering underlying distributions, feature relationships, and domain patterns through structured statistics and clear visual storytelling.',
    problem:
      'High-dimensional tabular datasets hide critical trends, outliers, and class imbalances when inspected only as raw rows.',
    result:
      'Clear statistical summaries and publication-ready Matplotlib and Seaborn charts that communicate actionable findings.',
    tools: ['Python', 'Pandas', 'Matplotlib', 'Seaborn'],
  },
  {
    id: 'predictive-modeling',
    index: '03',
    title: 'Predictive Modeling',
    description:
      'Building supervised classification and regression workflows with disciplined feature engineering and leakage-free data splitting.',
    problem:
      'Turning historical records into dependable predictions without overfitting, target leakage, or fragile ad-hoc assumptions.',
    result:
      'Structured Scikit-learn modeling pipelines comparing multiple candidate algorithms with tuned hyperparameters.',
    tools: ['Python', 'Scikit-learn', 'Pandas', 'NumPy'],
  },
  {
    id: 'model-evaluation',
    index: '04',
    title: 'Model Evaluation',
    description:
      'Benchmarking predictive models objectively using task-appropriate metrics, cross-validation, and error diagnostics.',
    problem:
      'Single headline scores like raw accuracy often conceal class-imbalance bias or weak generalization on edge cases.',
    result:
      'Honest, metric-driven evaluations featuring F1-score, ROC-AUC, confusion matrices, and residual analysis to guide model selection.',
    tools: ['Scikit-learn', 'Matplotlib', 'Seaborn', 'Jupyter'],
  },
];

export function getServices(lang: Language): ServiceItem[] {
  if (lang === 'en') return SERVICES_EN;
  return [
    {
      id: 'data-cleaning',
      index: '01',
      title: 'تنظيف البيانات والمعالجة المسبقة',
      description:
        'تحويل الجداول الخام ومجموعات البيانات غير المتجانسة إلى هياكل نظيفة وموثوقة وجاهزة للتحليل والنمذجة.',
      problem:
        'تحتوي البيانات الخام غالبًا على قيم مفقودة وسجلات مكررة وأنواع غير متسقة وقيم شاذة تشوه دقة التحليل.',
      result:
        'بيانات نظيفة ومُتحقق منها بهياكل موحدة وقواعد معالجة موثقة ومسارات برمجية بلغة Python قابلة لإعادة التشغيل.',
      tools: ['Python', 'Pandas', 'NumPy', 'Scikit-learn'],
    },
    {
      id: 'exploratory-analysis',
      index: '02',
      title: 'التحليل الاستكشافي وتصور البيانات',
      description:
        'استكشاف التوزيعات الإحصائية والعلاقات بين المتغيرات والأنماط السلوكية عبر الإحصاء المنظم والرسوم البيانية الواضحة.',
      problem:
        'تخفي الجداول الكبيرة متعددة الأعمدة الاتجاهات المهمة والقيم الشاذة وعدم توازن الفئات عند الاكتفاء بالفحص اليدوي.',
      result:
        'ملخصات إحصائية واضحة ورسوم بيانية عالية الدقة عبر Matplotlib و Seaborn تبرز الاستنتاجات العملية.',
      tools: ['Python', 'Pandas', 'Matplotlib', 'Seaborn'],
    },
    {
      id: 'predictive-modeling',
      index: '03',
      title: 'النمذجة التنبؤية',
      description:
        'بناء مسارات تصنيف وانحدار خاضعة للإشراف مع هندسة خصائص دقيقة وتقسيم سليم للبيانات يمنع تسرب المعلومات.',
      problem:
        'تحويل السجلات التاريخية إلى تنبؤات موثوقة دون الإفراط في التخصيص (Overfitting) أو تسرب بيانات الاختبار.',
      result:
        'مسارات نمذجة منظمة باستخدام Scikit-learn تقارن بين عدة خوارزميات مع ضبط المعاملات للوصول إلى أداء متوازن.',
      tools: ['Python', 'Scikit-learn', 'Pandas', 'NumPy'],
    },
    {
      id: 'model-evaluation',
      index: '04',
      title: 'تقييم النماذج',
      description:
        'مقارنة النماذج التنبؤية بموضوعية عبر المقاييس المناسبة لطبيعة المهمة والتحقق المتقاطع وتحليل الأخطاء.',
      problem:
        'الاكتفاء بمقياس واحد مثل الدقة الإجمالية قد يخفي ضعف النموذج مع الفئات الأقل تمثيلًا أو الحالات الحرجة.',
      result:
        'تقييمات دقيقة ومحايدة تشمل F1-score و ROC-AUC ومصفوفة الالتباس وتحليل البواقي لدعم اختيار النموذج الأنسب.',
      tools: ['Scikit-learn', 'Matplotlib', 'Seaborn', 'Jupyter'],
    },
  ];
}

// Genuine client testimonials only — add verified entries here when available.
export const TESTIMONIALS_DATA: Record<Language, TestimonialItem[]> = {
  en: [],
  ar: [],
};

export function getTestimonials(lang: Language): TestimonialItem[] {
  return TESTIMONIALS_DATA[lang];
}

const PROJECTS_EN: ProjectItem[] = [
  {
    id: 'aircraft-fuel-stability',
    initials: 'AF',
    category: 'Aviation Engineering',
    filterTrack: 'Aviation Engineering',
    title: 'Aircraft Fuel Consumption & Stability Analysis',
    summary:
      'An aviation engineering project investigating how fuel consumption and mass distribution affect aircraft Center of Gravity (CG), longitudinal stability, and elevator trim requirements using mathematical modeling and Python simulations.',
    challenge:
      'Model how progressive fuel burn alters aircraft mass balance, longitudinal static stability (Cmα), and trim equilibrium across distinct airframe configurations.',
    action:
      'Implemented parametric mass/CG calculations, longitudinal stability derivative analysis, fixed-alpha elevator trim compensation, and comparative F-16 & C-130 modeling in Python.',
    coverImage: ASSETS.aircraftCover,
    coverAlt:
      'Charcoal and dusty rose architectural aviation cover featuring F-16 Fighting Falcon and C-130 Hercules silhouettes',
    tags: ['Python', 'NumPy', 'Matplotlib'],
    showTechIcons: true,
    extras: {
      aircraftModels: 'F-16 Fighting Falcon & C-130 Hercules',
      components: [
        {
          title: '1. Mass & CG Model',
          points: [
            'Simulates fuel mass reduction from 3,000 kg to 0 kg.',
            'Calculates total aircraft mass throughout fuel burn.',
            'Computes Center of Gravity (CG) position from structure, payload, and fuel mass distribution.',
          ],
        },
        {
          title: '2. Longitudinal Stability Analysis',
          points: [
            'Calculates the pitching moment coefficient derivative (Cmα).',
            'Examines the relationship between CG movement and longitudinal stability.',
            'Identifies when the modeled stability derivative reaches or crosses zero.',
          ],
        },
        {
          title: '3. Elevator Trim Compensation',
          points: [
            'Calculates required elevator deflection at a fixed angle of attack of 5 degrees.',
            'Studies how elevator trim requirements change during fuel consumption.',
          ],
        },
        {
          title: '4. Aircraft Comparison',
          points: [
            'Presents the comparison between the F-16 Fighting Falcon and C-130 Hercules models.',
            'Distinguishes aircraft-specific calculations from the general mathematical model without assigning unverified parameters.',
          ],
        },
      ],
      visualizations: [
        {
          title: 'CG Position vs. Fuel Mass',
          description:
            'Tracks modeled Center of Gravity shift as fuel mass decreases from 3,000 kg to 0 kg.',
        },
        {
          title: 'Longitudinal Stability (Cmα) vs. Fuel Mass',
          description:
            'Plots pitching moment derivative sensitivity and zero-crossing behavior across fuel burn.',
        },
        {
          title: 'Elevator Deflection vs. Fuel Mass',
          description:
            'Evaluates trim deflection compensation required to maintain equilibrium at 5° angle of attack.',
        },
      ],
    },
  },
  {
    id: 'aerotrust',
    initials: 'AT',
    category: 'Aviation AI · Digital Twin',
    filterTrack: 'Aviation Engineering',
    title: 'AEROTRUST – Intelligent Aircraft Digital Twin & Sensor Fault Diagnosis',
    summary:
      'An intelligent aviation research platform combining aircraft simulation, digital twin concepts, and machine learning-based sensor fault diagnosis. It explores aircraft behavior monitoring, sensor anomaly detection, and fault analysis through a modular research prototype.',
    outcome:
      'Built a modular research prototype across Artificial Intelligence, Machine Learning, Aviation Systems, and Digital Twin workflows for anomaly detection and fault analysis (not certified or flight-validated).',
    challenge:
      'Monitoring aircraft behavior and diagnosing faulty sensor readings in a simulated environment requires connecting flight-dynamics outputs with structured digital twin representations and anomaly detection workflows while clearly separating research simulation from flight-certified systems.',
    action:
      'Structured a modular Python and Streamlit research prototype integrating JSBSim aircraft simulation concepts with machine learning-based sensor fault diagnosis and interactive 3D aircraft visualization.',
    actionSteps: [
      'Integrated flight simulation concepts powered by JSBSim to explore dynamic aircraft behavior under varying conditions.',
      'Modeled digital twin monitoring workflows to inspect simulated aircraft states and sensor readings interactively.',
      'Explored machine learning-based anomaly detection and sensor fault diagnosis routines to flag irregular signals for analysis.',
      'Presented simulation outputs and diagnostic views inside a modular Streamlit interface with 3D aircraft visualization.',
    ],
    result:
      'Published an open-source research prototype on GitHub exploring how aircraft simulation, digital twin concepts, and machine learning can support sensor anomaly detection and fault analysis (for research and educational exploration; not certified or flight-validated).',
    coverImage: ASSETS.aerotrustCover,
    coverAlt:
      'Obsidian and dusty-rose 3D digital twin wireframe visualization of a research aircraft with sensor telemetry arcs for AEROTRUST',
    tags: [
      'Python',
      'Streamlit',
      'JSBSim',
      'Machine Learning',
      'Sensor Fault Diagnosis',
      '3D Aircraft Visualization',
    ],
    showTechIcons: true,
    status: 'Research Prototype',
    extras: {
      workflow:
        'Artificial Intelligence · Machine Learning · Aviation Systems · Digital Twin — modular research prototype combining JSBSim simulation, sensor anomaly detection, fault analysis, and 3D aircraft visualization in Streamlit.',
      componentsHeading: 'Prototype Modules',
      components: [
        {
          title: 'Aircraft Simulation & Digital Twin',
          points: [
            'Combines JSBSim-based aircraft simulation with digital twin monitoring concepts.',
            'Supports structured inspection of simulated aircraft behavior and sensor signals.',
          ],
        },
        {
          title: 'Sensor Fault Diagnosis & Visualization',
          points: [
            'Applies machine learning concepts to explore sensor anomaly detection and fault analysis.',
            'Presents diagnostic views and 3D aircraft visualization in a modular Streamlit research interface.',
          ],
        },
      ],
      githubUrl: 'https://github.com/samia-17/AEROTRUST',
    },
  },
  {
    id: 'income-prediction',
    initials: 'IP',
    category: 'Data Analysis & ML',
    filterTrack: 'Data Analysis & ML',
    title: 'Income Prediction (Adult Dataset)',
    summary:
      'Supervised classification project predicting individual income brackets from structured demographic records.',
    outcome:
      'Built and evaluated an end-to-end income classification pipeline on cleaned demographic attributes.',
    challenge:
      'Predicting individual income brackets requires handling mixed numerical and categorical demographic records alongside missing entries, while preventing preprocessing transformations from leaking test-set statistics into training.',
    action:
      'Built a disciplined supervised classification workflow in Python and Scikit-learn focused on clean data separation before model fitting.',
    actionSteps: [
      'Audited demographic and employment attributes for missing values and inconsistent categorical labels.',
      'Applied categorical encoding and numerical feature scaling inside structured Scikit-learn pipelines to prevent data leakage.',
      'Trained supervised binary classifiers on the prepared feature space and evaluated generalization behavior on held-out test splits.',
    ],
    result:
      'Delivered a reproducible, leak-free income classification workflow showing how consistent encoding and strict train/test separation support honest evaluation across demographic records.',
    coverImage: ASSETS.incomePredictionCover,
    coverAlt: 'Illustrative cover artwork representing structured demographic classification planes',
    tags: ['Python', 'Scikit-learn', 'Predictive Modeling'],
    extras: {
      dataset: 'Adult dataset',
      workflow:
        'Structured preprocessing, feature encoding, supervised classification modeling, and held-out test-set validation.',
      componentsHeading: 'Model Evaluation',
      components: [
        {
          title: 'Data Preparation & Encoding',
          points: [
            'Cleaned missing entries and encoded mixed categorical and numerical demographic features.',
            'Standardized feature pipelines to prevent data leakage across train and test splits.',
          ],
        },
        {
          title: 'Classification & Model Evaluation',
          points: [
            'Trained supervised classification models on structured demographic attributes.',
            'Evaluated generalization behavior on held-out test records using classification performance criteria.',
          ],
        },
      ],
      githubUrl: 'https://github.com/samia-17/ml-api-income',
    },
  },
  {
    id: 'dry-bean-dataset',
    initials: 'DB',
    category: 'Data Analysis & ML',
    filterTrack: 'Data Analysis & ML',
    title: 'Dry Bean Dataset',
    summary:
      'Exploratory analysis and multi-class classification on physical and geometric dry bean measurements.',
    outcome:
      'Identified key geometric traits separating bean varieties and built a multi-class classification model.',
    challenge:
      'Separating multiple dry bean varieties reliably is difficult because continuous geometric attributes (such as area, perimeter, axis lengths, aspect ratio, eccentricity, and roundness) overlap across classes and span very different numerical scales.',
    action:
      'Combined exploratory distribution analysis in Pandas with feature scaling and multi-class supervised modeling in Python.',
    actionSteps: [
      'Inspected feature distributions, class balance, and geometric shape relationships across varieties using Pandas EDA.',
      'Scaled continuous physical measurements so larger-magnitude features (area, perimeter) do not dominate ratio-based shape traits.',
      'Prepared clean train/test splits and trained multi-class classification models to separate the bean categories.',
    ],
    result:
      'Identified the primary morphological dimensions and shape ratios that differentiate bean varieties, paired with exploratory visualizations and an end-to-end multi-class classification notebook.',
    coverImage: ASSETS.dryBeanCover,
    coverAlt: 'Illustrative cover artwork representing botanical feature classification contours',
    tags: ['EDA', 'Pandas', 'Machine Learning'],
    extras: {
      dataset: 'Dry Bean dataset',
      githubUrl: 'https://github.com/samia-17/ml-api-bean',
    },
  },
  {
    id: 'retail-churn',
    initials: 'RC',
    category: 'Data Analysis & ML',
    filterTrack: 'Data Analysis & ML',
    title: 'Retail Churn',
    summary:
      'Customer retention analysis and supervised churn prediction based on retail purchasing activity.',
    outcome:
      'Surfaced behavioral churn indicators and trained a classification model to flag at-risk customer profiles.',
    challenge:
      'Retail churn behavior is rarely caused by a single event—gradual shifts in purchase frequency, recency, and basket activity make it challenging to distinguish active buyers from customers likely to disengage.',
    action:
      'Analyzed customer transaction logs and built a supervised churn classification pipeline in Python around retention-oriented behavioral features.',
    actionSteps: [
      'Cleaned retail customer activity logs and examined retention patterns across active vs. churned customer profiles.',
      'Prepared behavioral attributes capturing purchasing consistency, activity gaps, and engagement signals.',
      'Trained and evaluated a supervised binary classification model to distinguish likely churners from retained shoppers.',
    ],
    result:
      'Highlighted key behavioral churn signals across purchasing history and delivered a structured Python churn-prediction workflow capable of flagging at-risk customer profiles for review.',
    coverImage: ASSETS.retailChurnCover,
    coverAlt: 'Illustrative cover artwork representing diverging customer retention trajectories',
    tags: ['Python', 'Machine Learning', 'Churn'],
    extras: {
      githubUrl: 'https://github.com/samia-17/ml-api-churn',
    },
  },
  {
    id: 'online-retail-ii',
    initials: 'OR',
    category: 'Data Analysis & ML',
    filterTrack: 'Data Analysis & ML',
    title: 'Online Retail II – Customer Purchase & Sales Analysis',
    summary:
      'Exploratory transactional analysis examining customer purchase frequency and revenue trends.',
    outcome:
      'Cleaned raw retail invoice logs and visualized seasonal demand peaks and repeat-purchase behavior.',
    challenge:
      'Raw Online Retail II invoice logs contain cancelled transactions, negative quantities, missing customer identifiers, and irregular price entries that skew revenue summaries and repeat-purchase metrics if analyzed directly.',
    action:
      'Performed rigorous transactional data cleaning and exploratory visual analysis in Pandas (scoped strictly to EDA and visualization rather than predictive modeling).',
    actionSteps: [
      'Filtered cancelled invoices, negative quantities, and incomplete rows while preserving data integrity checks.',
      'Parsed invoice timestamps to group transactions by time period, revenue contribution, and customer purchase frequency.',
      'Built clear visualizations tracking seasonal sales peaks, order volume shifts, and repeat-customer purchasing behavior.',
    ],
    result:
      'Delivered a cleaned retail transactional dataset and clear exploratory charts explaining seasonal revenue surges and customer buying habits (completed purely as an EDA study with no predictive model built).',
    coverImage: ASSETS.onlineRetailCover,
    coverAlt: 'Illustrative cover artwork representing retail transaction waves and geometry',
    tags: ['Pandas', 'Data Analysis', 'Visualization'],
    extras: { dataset: 'Online Retail II dataset' },
  },
  {
    id: 'airlines',
    initials: 'AL',
    category: 'Data Analysis & ML',
    filterTrack: 'Data Analysis & ML',
    title: 'Airlines',
    summary:
      'Exploratory airline operations analysis connecting Aviation Information Systems studies with Python.',
    outcome:
      'Cleaned and structured operational airline records in Python to highlight route and schedule patterns.',
    challenge:
      'Turning raw operational airline records—across routes, schedules, and carrier attributes—into structured, trustworthy patterns requires resolving categorical inconsistencies while linking Aviation Information Systems theory to real datasets.',
    action:
      'Applied domain-informed data auditing and exploratory analysis in Python without fabricating downstream predictive claims.',
    actionSteps: [
      'Audited dataset schema, missing entries, and formatting anomalies across operational flight columns.',
      'Standardized airline, route, and schedule categories in Python for reliable grouping and summary statistics.',
      'Explored operational distributions and schedule concentrations to extract domain-aligned aviation observations.',
    ],
    result:
      'Produced a clean, structured Python exploratory notebook translating Aviation Information Systems coursework into verifiable route and operational pattern summaries (exploratory analysis only; no predictive model trained).',
    coverImage: ASSETS.airlinesCover,
    coverAlt: 'Illustrative cover artwork representing aircraft flight paths and aviation data',
    tags: ['Python', 'Data Analysis', 'Aviation'],
    extras: {
      dataset: 'Airlines dataset',
      githubUrl: 'https://github.com/samia-17/airline-satisfaction-api',
    },
  },
  {
    id: 'adult-census-income-prediction',
    initials: 'AC',
    category: 'Data Analysis & ML',
    filterTrack: 'Data Analysis & ML',
    title: 'Adult Census Income Prediction',
    summary:
      'End-to-end Data Analysis and Machine Learning project classifying whether annual income exceeds $50,000 using the UCI Adult Census dataset.',
    outcome:
      'Completed full EDA, preprocessing, and supervised classification models (<= $50K vs. > $50K) with public GitHub code.',
    challenge:
      'The UCI Adult Census dataset mixes numerical and high-cardinality categorical socioeconomic features (age, education, occupation, hours per week, marital status) with missing demographic/workclass entries, making careful cleaning and encoding essential before modeling income brackets.',
    action:
      'Executed an end-to-end notebook workflow in Python using Pandas, NumPy, Matplotlib, Seaborn, and Scikit-learn.',
    actionSteps: [
      'Handled missing demographic and employment values and standardized inconsistent text categories across census records.',
      'Conducted thorough EDA visualizing overall income balance alongside relationships with age, education, occupation, working hours, and marital status.',
      'Encoded categorical variables and built and evaluated supervised classification models distinguishing <= $50K from > $50K.',
    ],
    result:
      'Published a reproducible end-to-end GitHub repository linking socioeconomic EDA charts directly to a structured classification pipeline evaluated honestly on UCI Adult Census data.',
    coverImage: ASSETS.adultCensusCover,
    coverAlt:
      'Obsidian and dusty-rose demographic distribution curves and classification boundary planes visualization for Adult Census Income Prediction',
    tags: [
      'Python',
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'Matplotlib',
      'Seaborn',
      'Google Colab',
      'Jupyter Notebook',
    ],
    showTechIcons: true,
    extras: {
      dataset: 'UCI Adult Census Income dataset',
      workflow:
        'End-to-end pipeline combining Data Cleaning & Preprocessing, Exploratory Data Analysis (EDA), and Machine Learning classification.',
      componentsHeading: 'Project Workflow',
      components: [
        {
          title: 'Data Cleaning & Preprocessing',
          points: [
            'Handling missing values across demographic and employment attributes.',
            'Encoding categorical variables and preparing structured features for machine learning.',
          ],
        },
        {
          title: 'Exploratory Data Analysis (EDA)',
          points: [
            'Exploring overall income distribution across census records.',
            'Analyzing relationships between income and features such as age, education, occupation, working hours, and marital status.',
          ],
        },
        {
          title: 'Machine Learning',
          points: [
            'Building and evaluating classification models to predict income categories (<= $50K vs. > $50K).',
          ],
        },
      ],
      githubUrl: 'https://github.com/zOmar112/Adult-Income-Prediction',
    },
  },
  {
    id: 'home-credit-default-risk-eda',
    initials: 'HC',
    category: 'EDA & Feature Engineering',
    filterTrack: 'Data Analysis & ML',
    title: 'Home Credit Default Risk – EDA & Feature Engineering',
    summary:
      'Exploratory data analysis and domain feature engineering study investigating loan repayment patterns in Home Credit records.',
    outcome:
      'Resolved hidden anomalies (XNA, 365243), engineered year/status features, and mapped ~8.07% class imbalance via heatmaps.',
    challenge:
      'Loan application records in Home Credit contain disguised data quality traps—hidden "XNA" strings in categorical fields, an anomalous "365243" sentinel placeholder inside DAYS_EMPLOYED, raw day-based durations that hinder readability, and a strongly imbalanced target (~8.07% default rate).',
    action:
      'Focused exclusively on data quality auditing, domain feature engineering, and visual correlation analysis in Python (explicitly scoping the work to EDA & Feature Engineering without training a predictive model).',
    actionSteps: [
      'Identified and resolved hidden "XNA" placeholders and handled the anomalous "365243" value in DAYS_EMPLOYED without discarding useful borrower information.',
      'Engineered binary flags (IS_UNEMPLOYED_OR_RETIRED, HAS_CAR) and converted day counts into interpretable year features (AGE_YEARS, YEARS_EMPLOYED), dropping raw redundant columns.',
      'Examined the ~8.07% target default-rate imbalance and analyzed feature relationships (EXT_SOURCE_1, EXT_SOURCE_2, EXT_SOURCE_3, AGE_YEARS) with correlation heatmaps while carefully avoiding causal overclaiming.',
    ],
    result:
      'Delivered a cleaner, feature-engineered Home Credit notebook on GitHub documenting anomaly fixes, domain transformations, target imbalance diagnostics, and heatmap correlation findings (EDA & Feature Engineering only; no model trained).',
    coverImage: ASSETS.homeCreditCover,
    coverAlt:
      'Obsidian and dusty-rose correlation matrix heatmap and imbalanced target ratio visualization for Home Credit Default Risk EDA',
    tags: [
      'Python',
      'Pandas',
      'NumPy',
      'Matplotlib',
      'Seaborn',
      'Scikit-learn',
      'Jupyter Notebook',
      'Google Colab',
    ],
    showTechIcons: true,
    extras: {
      dataset: 'Home Credit Default Risk dataset',
      workflow:
        'Dedicated Exploratory Data Analysis (EDA) and Feature Engineering investigation focused on data quality, domain transformations, and target correlation analysis (no final predictive model trained or deployed).',
      componentsHeading: 'Key Work & Methodology',
      components: [
        {
          title: '1. Data Cleaning & Anomaly Handling',
          points: [
            'Identified hidden missing values such as "XNA" in categorical features.',
            'Detected and handled the unusual "365243" placeholder in "DAYS_EMPLOYED".',
            'Improved data quality while preserving meaningful information.',
          ],
        },
        {
          title: '2. Feature Engineering',
          points: [
            'Created "IS_UNEMPLOYED_OR_RETIRED" and "HAS_CAR" binary indicators.',
            'Converted day-based features into interpretable year-based features such as "AGE_YEARS" and "YEARS_EMPLOYED".',
            'Removed the original columns after transformation.',
          ],
        },
        {
          title: '3. Exploratory Data Analysis',
          points: [
            'Investigated target class imbalance, with an approximately 8.07% default rate.',
            'Analyzed feature correlations with the target variable and visualized important relationships using correlation analysis and heatmaps (not treating correlation as proof of causation).',
            'Examined features such as "EXT_SOURCE_1", "EXT_SOURCE_2", "EXT_SOURCE_3", and "AGE_YEARS".',
          ],
        },
      ],
      githubUrl: 'https://github.com/zOmar112/Home-Credit-Default-Risk-EDA',
    },
  },
  {
    id: 'smartdoc-ai',
    initials: 'SD',
    category: 'AI Systems & FastAPI',
    filterTrack: 'AI Systems',
    title: 'SmartDoc AI',
    summary:
      'An AI-powered document management and analysis API built with FastAPI. It supports document creation, text uploads, AI-powered document analysis using Google Gemini, and a read-only AI agent that can search, retrieve, and list documents.',
    outcome:
      'Built a structured FastAPI backend integrating SQLite/Alembic persistence, Pydantic validation, Google Gemini analysis, and a read-only document retrieval agent.',
    challenge:
      'Managing unstructured text documents alongside reliable AI analysis requires strict schema validation, versioned storage migrations, structured categorization, and safe read-only tool access for agent queries.',
    action:
      'Engineered a modular Python and FastAPI backend connecting SQLAlchemy and Alembic migrations with Google Gemini API workflows and controlled error handling.',
    actionSteps: [
      'Document management and text file uploads backed by a SQLite database with SQLAlchemy ORM and Alembic migrations.',
      'AI document analysis using Google Gemini producing structured summaries, key points, and categorization (Technical, Business, and General).',
      'Read-only AI agent equipped with document search, retrieval, and listing tools alongside Pydantic input validation and controlled error handling.',
      'Verified API endpoints and request/response schemas through Swagger UI and Postman.',
    ],
    result:
      'Delivered a clean, documented FastAPI service on GitHub combining persistent SQLite document storage, Gemini-powered structured analysis, and a read-only search and retrieval AI agent.',
    coverImage: ASSETS.smartdocCover,
    coverAlt: 'Illustrative cover artwork representing connected document layers for SmartDoc AI',
    tags: ['Python', 'FastAPI', 'SQLite', 'SQLAlchemy', 'Alembic', 'Google Gemini API', 'Pydantic'],
    showTechIcons: true,
    extras: {
      workflow:
        'FastAPI REST endpoints with Pydantic validation, SQLite/SQLAlchemy storage, Alembic migrations, Google Gemini document analysis, and a read-only search/retrieval AI agent tested via Swagger UI and Postman.',
      componentsHeading: 'Key Features',
      components: [
        {
          title: 'Document Management & Storage',
          points: [
            'Document creation and text file uploads.',
            'SQLite database managed through SQLAlchemy and Alembic migrations.',
            'Input validation with Pydantic and controlled error handling.',
          ],
        },
        {
          title: 'Google Gemini Analysis & AI Agent',
          points: [
            'AI document analysis generating structured summaries and key points.',
            'Document categorization into Technical, Business, and General.',
            'Read-only AI agent with document search, retrieval, and listing tools, tested via Swagger UI and Postman.',
          ],
        },
      ],
      githubUrl: 'https://github.com/samia-17/SmartDoc-AI',
      driveUrl: 'https://drive.google.com/drive/folders/1Tx-x-KuvSCYvcxIJRcAOLoj0L0cCFsF3',
    },
  },
];

export function getProjects(lang: Language): ProjectItem[] {
  if (lang === 'en') return PROJECTS_EN;
  return PROJECTS_EN.map((item) => {
    switch (item.id) {
      case 'aircraft-fuel-stability':
        return {
          ...item,
          category: 'هندسة الطيران',
          title: 'تحليل استهلاك الوقود واتزان الطائرات',
          summary:
            'مشروع هندسي في مجال الطيران يدرس تأثير استهلاك الوقود وتوزيع الكتلة على مركز الثقل (CG) والاتزان الطولي ومتطلبات توازن الدفة باستخدام النمذجة الرياضية والمحاكاة بلغة Python.',
          challenge:
            'نمذجة كيف يؤدي احتراق الوقود التدريجي إلى تغيّر توازن الكتلة والاتزان الطولي الساكن (Cmα) وحالة الاتزان عبر تكوينات طائرات مختلفة.',
          action:
            'تنفيذ حسابات الكتلة ومركز الثقل، وتحليل مشتق الاتزان الطولي، وتعويض توازن الدفة عند زاوية هجوم ثابتة، ومقارنة نمذجة طائرتي F-16 و C-130 باستخدام Python.',
          extras: {
            ...item.extras,
            components: [
              {
                title: '1. نموذج الكتلة ومركز الثقل (CG)',
                points: [
                  'محاكاة تناقص كتلة الوقود من 3,000 كجم إلى 0 كجم.',
                  'حساب الكتلة الإجمالية للطائرة طوال مراحل استهلاك الوقود.',
                  'حساب موضع مركز الثقل (CG) اعتمادًا على توزيع كتلة الهيكل والحمولة والوقود.',
                ],
              },
              {
                title: '2. تحليل الاتزان الطولي',
                points: [
                  'حساب مشتق معامل عزم الانحدار الطولي (Cmα).',
                  'دراسة العلاقة بين تحرك مركز الثقل والاتزان الطولي للطائرة.',
                  'تحديد النقاط التي يصل فيها مشتق الاتزان إلى الصفر أو يتجاوزه.',
                ],
              },
              {
                title: '3. تعويض اتزان الدفة (Elevator Trim)',
                points: [
                  'حساب زاوية انحراف الدفة المطلوبة عند زاوية هجوم ثابتة مقدارها 5 درجات.',
                  'دراسة تغير متطلبات التوازن أثناء استهلاك الوقود.',
                ],
              },
              {
                title: '4. مقارنة الطائرات',
                points: [
                  'عرض المقارنة بين نموذجي F-16 Fighting Falcon و C-130 Hercules.',
                  'الفصل الواضح بين الحسابات الخاصة بكل طائرة والنموذج الرياضي العام دون افتراض معاملات غير موثقة.',
                ],
              },
            ],
            visualizations: [
              {
                title: 'موضع مركز الثقل مقابل كتلة الوقود',
                description: 'تتبع تغير موضع مركز الثقل مع تناقص الوقود من 3,000 كجم إلى 0 كجم.',
              },
              {
                title: 'الاتزان الطولي (Cmα) مقابل كتلة الوقود',
                description: 'رسم حساسية مشتق الاتزان الطولي ونقطة عبور الصفر خلال احتراق الوقود.',
              },
              {
                title: 'انحراف الدفة مقابل كتلة الوقود',
                description: 'تقييم زاوية الانحراف اللازمة للحفاظ على التوازن عند زاوية هجوم 5°.',
              },
            ],
          },
        };
      case 'aerotrust':
        return {
          ...item,
          category: 'أنظمة الطيران · التوأم الرقمي',
          status: 'نموذج بحثي',
          title: 'AEROTRUST – التوأم الرقمي الذكي للطائرات وتشخيص أعطال المستشعرات',
          summary:
            'منصة بحثية ذكية في مجال الطيران تجمع بين محاكاة الطائرات ومفاهيم التوأم الرقمي وتشخيص أعطال المستشعرات باستخدام تعلم الآلة. تستكشف مراقبة سلوك الطائرة واكتشاف شذوذ المستشعرات وتحليل الأعطال عبر نموذج بحثي معياري.',
          outcome:
            'تطوير نموذج بحثي معياري يجمع بين الذكاء الاصطناعي وتعلم الآلة وأنظمة الطيران والتوأم الرقمي لاكتشاف الشذوذ وتحليل الأعطال (غير معتمد أو متحقق منه طيرانيًا).',
          challenge:
            'يتطلب تتبع سلوك الطائرة وتشخيص القراءات غير الطبيعية للمستشعرات داخل بيئة محاكاة ربط مخرجات ديناميكا الطيران بمفاهيم التوأم الرقمي ومسارات اكتشاف الشذوذ، مع الفصل الواضح بين النموذج البحثي والأنظمة المعتمدة للطيران.',
          action:
            'بناء نموذج بحثي معياري بلغة Python وإطار Streamlit يدمج مفاهيم محاكاة الطيران عبر JSBSim مع تشخيص أعطال المستشعرات بتعلم الآلة والتصور ثلاثي الأبعاد للطائرة.',
          actionSteps: [
            'توظيف محاكاة الطيران المعتمدة على JSBSim لاستكشاف سلوك الطائرة الديناميكي عبر ظروف تشغيل متنوعة.',
            'بناء مسارات مراقبة مستوحاة من التوأم الرقمي لفحص حالات الطائرة وقراءات المستشعرات المحاكاة.',
            'استكشاف أساليب تعلم الآلة لاكتشاف الشذوذ وتشخيص أعطال المستشعرات لرصد الإشارات غير المنتظمة وتحليلها.',
            'عرض مخرجات المحاكاة ونتائج التشخيص داخل واجهة Streamlit معيارية مزودة بتصور ثلاثي الأبعاد للطائرة.',
          ],
          result:
            'نشر نموذج بحثي مفتوح المصدر على GitHub يستعرض تكامل محاكاة الطائرات والتوأم الرقمي وتعلم الآلة في تحليل أعطال المستشعرات (لأغراض البحث والتعلم؛ غير معتمد أو متحقق منه طيرانيًا).',
          extras: {
            ...item.extras,
            workflow:
              'الذكاء الاصطناعي · تعلم الآلة · أنظمة الطيران · التوأم الرقمي — نموذج بحثي معياري يدمج محاكاة JSBSim واكتشاف شذوذ المستشعرات وتحليل الأعطال والتصور ثلاثي الأبعاد في Streamlit.',
            componentsHeading: 'وحدات النموذج البحثي',
            components: [
              {
                title: 'محاكاة الطائرة والتوأم الرقمي',
                points: [
                  'يدمج محاكاة الطائرة عبر JSBSim مع مفاهيم المراقبة بالتوأم الرقمي.',
                  'يتيح فحصًا منظمًا لسلوك الطائرة وإشارات المستشعرات المحاكاة.',
                ],
              },
              {
                title: 'تشخيص أعطال المستشعرات والتصور البصري',
                points: [
                  'يستكشف تطبيقات تعلم الآلة في اكتشاف الشذوذ وتحليل أعطال المستشعرات.',
                  'يعرض نتائج التشخيص والتصور ثلاثي الأبعاد للطائرة داخل واجهة Streamlit معيارية.',
                ],
              },
            ],
          },
        };
      case 'income-prediction':
        return {
          ...item,
          category: 'تحليل البيانات وتعلم الآلة',
          title: 'التنبؤ بفئة الدخل (مجموعة بيانات Adult)',
          summary:
            'مشروع تصنيف خاضع للإشراف للتنبؤ بفئات الدخل انطلاقًا من السجلات الديموغرافية المنظمة.',
          outcome: 'بناء وتقييم مسار عمل متكامل لتصنيف الدخل على بيانات ديموغرافية منظفة.',
          challenge:
            'يتطلب التنبؤ بشرائح الدخل التعامل مع متغيرات ديموغرافية مختلطة (رقمية وفئوية) وقيم مفقودة، مع ضرورة عزل إحصائيات مجموعة الاختبار تمامًا عن مرحلة المعالجة لمنع تسرب البيانات.',
          action:
            'تنفيذ مسار تصنيف منضبط بلغة Python ومكتبة Scikit-learn يفصل التنظيف والترميز داخل Pipelines مستقلة قبل تدريب النموذج.',
          actionSteps: [
            'فحص السجلات الديموغرافية والمهنية لرصد القيم المفقودة وعدم اتساق التسميات الفئوية.',
            'تطبيق ترميز الفئات ومواءمة المقاييس العددية داخل Pipelines منظمة في Scikit-learn لمنع تسرب البيانات.',
            'تدريب مصنفات خاضعة للإشراف على الخصائص المجهزة وتقييم القدرة على التعميم على مجموعة اختبار مستقلة.',
          ],
          result:
            'تقديم مسار تصنيف منظم وقابل لإعادة التنفيذ يوضح أثر اتساق المعالجة المسبقة وعزل بيانات التدريب عن الاختبار في موثوقية التقييم.',
          extras: {
            ...item.extras,
            workflow:
              'معالجة مسبقة منظمة، وترميز الخصائص الفئوية، وبناء نماذج تصنيف خاضعة للإشراف مع التحقق على مجموعة اختبار مستقلة.',
            componentsHeading: 'تقييم النموذج',
            components: [
              {
                title: 'تجهيز البيانات والترميز',
                points: [
                  'تنظيف القيم المفقودة وترميز المتغيرات الديموغرافية الفئوية والرقمية.',
                  'توحيد مسارات المعالجة لمنع تسرب البيانات بين مجموعتي التدريب والاختبار.',
                ],
              },
              {
                title: 'التصنيف وتقييم النموذج',
                points: [
                  'تدريب نماذج تصنيف خاضعة للإشراف على الخصائص الديموغرافية المنظمة.',
                  'تقييم قدرة النموذج على التعميم على بيانات اختبار غير مرئية.',
                ],
              },
            ],
          },
        };
      case 'dry-bean-dataset':
        return {
          ...item,
          category: 'تحليل البيانات وتعلم الآلة',
          title: 'تصنيف مجموعة بيانات Dry Bean',
          summary:
            'تحليل استكشافي وتصنيف متعدد الفئات اعتمادًا على القياسات الهندسية للبذور.',
          outcome: 'تحديد أبرز السمات الشكلية الفاصلة بين الأصناف وبناء نموذج تصنيف متعدد الفئات.',
          challenge:
            'يصعب الفصل بين أصناف البذور المتعددة بسبب تداخل القياسات الهندسية المستمرة (مثل المساحة، المحيط، أطوال المحاور، نسبة العرض للارتفاع، والانضغاط) واختلاف نطاقاتها الرقمية بشكل كبير.',
          action:
            'دمج التحليل الاستكشافي البصري في Pandas مع مواءمة المقاييس العددية وتدريب نماذج تصنيف متعددة الفئات بلغة Python.',
          actionSteps: [
            'استكشاف توزيعات الخصائص وتوازن الفئات والعلاقات الهندسية بين الأصناف عبر رسوم Pandas الاستكشافية.',
            'توحيد مقاييس القياسات الفيزيائية حتى لا تطغى القيم الكبيرة كالمساحة على النسب الشكلية.',
            'تقسيم البيانات بشكل متوازن وتدريب مصنفات متعددة الفئات لفصل أصناف البذور.',
          ],
          result:
            'تحديد أبرز الأبعاد والنسب الشكلية الفاصلة بين الأصناف وتقديم رسوم استكشافية واضحة إلى جانب نموذج تصنيف متعدد الفئات مكتمل.',
        };
      case 'retail-churn':
        return {
          ...item,
          category: 'تحليل البيانات وتعلم الآلة',
          title: 'تحليل والتنبؤ بتسرب عملاء التجزئة (Retail Churn)',
          summary:
            'تحليل الاحتفاظ بالعملاء والتنبؤ باحتمالية توقفهم عن الشراء في قطاع التجزئة.',
          outcome: 'رصد المؤشرات السلوكية المبكرة للتسرب وبناء نموذج تصنيف لرصد العملاء المعرضين للمغادرة.',
          challenge:
            'لا يحدث تسرب عملاء التجزئة فجأة في الغالب، بل يسبقه تغيّر تدريجي في وتيرة الشراء وحداثة المعاملات ونشاط السلة مما يصعّب التمييز المبكر بين العميل المستمر والمعرض للمغادرة.',
          action:
            'تحليل سجلات معاملات العملاء وبناء مسار تصنيف ثنائي بلغة Python يعتمد على المؤشرات السلوكية للاحتفاظ.',
          actionSteps: [
            'تنظيف سجلات نشاط العملاء واستكشاف الفروق السلوكية بين العملاء المستمرين والمنقطعين.',
            'تجهيز مؤشرات تعكس انتظام الشراء والفجوات الزمنية وتغيّر مستوى التفاعل.',
            'تدريب وتقييم نموذج تصنيف خاضع للإشراف لرصد العملاء المعرضين لاحتمالية التسرب.',
          ],
          result:
            'ربط أنماط تكرار الشراء بمؤشرات سلوكية واضحة وتقديم دفتر تحليل ونمذجة عملي بلغة Python لرصد مخاطر تسرب العملاء.',
        };
      case 'online-retail-ii':
        return {
          ...item,
          category: 'تحليل البيانات وتعلم الآلة',
          title: 'Online Retail II – تحليل المبيعات وسلوك الشراء',
          summary:
            'تحليل استكشافي لمعاملات المتجر الإلكتروني لفهم تكرار الشراء واتجاهات الإيرادات.',
          outcome: 'تنظيف سجلات الفواتير وإنتاج رسوم بيانية واضحة لذروات المبيعات الموسمية وسلوك العملاء.',
          challenge:
            'تحتوي سجلات فواتير Online Retail II الخام على طلبات ملغاة وكميات سالبة ومعرفات عملاء مفقودة وقيم غير منتظمة تشوه مؤشرات الإيرادات وتكرار الشراء إذا لم تُنظف بدقة.',
          action:
            'تنفيذ تنظيف صارم لسجلات الفواتير وتحليل استكشافي بصري بـ Pandas (نطاق المشروع يقتصر على التحليل الاستكشافي والتصور دون بناء نموذج تنبؤي).',
          actionSteps: [
            'عزل الفواتير الملغاة والكميات السالبة والسجلات الناقصة مع التحقق من سلامة الأسعار.',
            'تحليل التواريخ الزمنية لتجميع المبيعات شهريًا ويوميًا وحساب وتيرة تكرار شراء العملاء.',
            'تصميم رسوم بيانية توضح الذروات الموسمية واتجاهات الإيرادات وسلوك الشراء المتكرر.',
          ],
          result:
            'إعداد مجموعة بيانات معاملات نظيفة ولوحات بصرية واضحة تشرح الذروات الموسمية وعادات الشراء (دراسة استكشافية فقط دون تدريب نموذج تنبؤي).',
        };
      case 'airlines':
        return {
          ...item,
          category: 'تحليل البيانات وتعلم الآلة',
          title: 'تحليل بيانات شركات الطيران (Airlines)',
          summary:
            'تحليل استكشافي لبيانات تشغيل شركات الطيران لربط دراسة نظم معلومات الطيران بالتطبيق البرمجي.',
          outcome: 'هيكلة وتنظيف بيانات التشغيل الجوي بلغة Python لاستخلاص أنماط الرحلات والخطوط.',
          challenge:
            'يتطلب تحويل سجلات تشغيل شركات الطيران الخام عبر الخطوط والجداول والناقلات إلى قراءات موثوقة معالجة التناقضات الفئوية وربط مفاهيم نظم معلومات الطيران بالتحليل البرمجي الفعلي.',
          action:
            'فحص جودة البيانات وإجراء تحليل استكشافي موجه بالمجال الجوي باستخدام Python دون ادعاء نماذج تنبؤية غير مبنية.',
          actionSteps: [
            'مراجعة أنواع الأعمدة والقيم المفقودة والتنسيقات الشاذة عبر سجلات التشغيل الجوية.',
            'توحيد الفئات التشغيلية للرحلات والمسارات في Python تمهيدًا للتجميع الإحصائي.',
            'تحليل التوزيعات التشغيلية وتكرار المسارات لاستخلاص ملاحظات مرتبطة بمجال الطيران.',
          ],
          result:
            'إنتاج دفتر تحليل استكشافي منظم بلغة Python يربط الدراسة الأكاديمية في نظم الطيران بملاحظات تشغيلية وجودة بيانات موثقة (تحليل استكشافي فقط دون نموذج تنبؤي).',
        };
      case 'adult-census-income-prediction':
        return {
          ...item,
          category: 'تحليل البيانات وتعلم الآلة',
          title: 'Adult Census Income Prediction',
          summary:
            'مشروع متكامل في تحليل البيانات وتعلم الآلة لتصنيف فئة الدخل السنوي (<= $50K مقابل > $50K) عبر بيانات UCI Adult Census.',
          outcome:
            'إتمام التحليل الاستكشافي والتنظيف ونماذج التصنيف (<= $50K مقابل > $50K) مع نشر الكود على GitHub.',
          challenge:
            'تجمع بيانات UCI Adult Census بين متغيرات رقمية وفئوية متعددة (العمر، التعليم، المهنة، ساعات العمل، الحالة الاجتماعية) مع وجود قيم مفقودة في بيانات العمل والديموغرافيا مما يتطلب تنظيفًا وترميزًا دقيقًا قبل التصنيف.',
          action:
            'تنفيذ مسار متكامل في Python عبر Pandas وNumPy وMatplotlib وSeaborn وScikit-learn على بيئة Colab / Jupyter.',
          actionSteps: [
            'معالجة القيم المفقودة في المتغيرات الديموغرافية والوظيفية وتوحيد التسميات الفئوية.',
            'إجراء تحليل استكشافي (EDA) لفحص توزيع الدخل وعلاقته بالعمر والتعليم والمهنة وساعات العمل والحالة الاجتماعية.',
            'ترميز الخصائص الفئوية وبناء وتقييم مصنفات خاضعة للإشراف للتمييز بين فئتي (<= $50K و > $50K).',
          ],
          result:
            'نشر مستودع مشروع متكامل وقابل لإعادة التنفيذ على GitHub يربط رسوم التحليل الاستكشافي بمسار تصنيف منظم على سجلات التعداد السكاني.',
          extras: {
            ...item.extras,
            workflow:
              'مسار عمل متكامل يجمع بين تنظيف وتجهيز البيانات، والتحليل الاستكشافي للبيانات (EDA)، وبناء وتقييم نماذج التصنيف.',
            componentsHeading: 'مراحل المشروع',
            components: [
              {
                title: 'تنظيف البيانات وتجهيزها',
                points: [
                  'معالجة القيم المفقودة عبر الخصائص الديموغرافية والوظيفية.',
                  'ترميز المتغيرات الفئوية وتجهيز الخصائص المنظمة لنماذج تعلم الآلة.',
                ],
              },
              {
                title: 'التحليل الاستكشافي للبيانات (EDA)',
                points: [
                  'استكشاف التوزيع العام للدخل عبر سجلات التعداد السكاني.',
                  'تحليل العلاقات بين الدخل ومتغيرات مثل العمر، التعليم، المهنة، ساعات العمل، والحالة الاجتماعية.',
                ],
              },
              {
                title: 'تعلم الآلة (Machine Learning)',
                points: ['بناء وتقييم نماذج تصنيف للتنبؤ بفئة الدخل (<= $50K مقابل > $50K).'],
              },
            ],
          },
        };
      case 'home-credit-default-risk-eda':
        return {
          ...item,
          category: 'التحليل الاستكشافي وهندسة الخصائص',
          title: 'Home Credit Default Risk – التحليل الاستكشافي وهندسة الخصائص',
          summary:
            'دراسة مركّزة في التحليل الاستكشافي وهندسة الخصائص لاستقصاء أنماط صعوبات سداد القروض في بيانات Home Credit.',
          outcome:
            'معالجة الشذوذ (XNA و 365243) واشتقاق خصائص بالسنوات وفحص عدم توازن الفئات (~8.07%) عبر خرائط الارتباط.',
          challenge:
            'تحتوي بيانات طلبات قروض Home Credit على مشكلات جودة خفية مثل الرمز "XNA" للقيم المفقودة في الفئات، والقيمة الشاذة "365243" في عمود DAYS_EMPLOYED، وأعمدة بالأيام يصعب قراءتها مباشرة، مع عدم توازن واضح في الهدف بنسبة تعثر تقارب ~8.07%.',
          action:
            'تركيز العمل حصريًا على تنظيف الشذوذ، وهندسة الخصائص الدالة، وتحليل الارتباطات بصريًا في Python (نطاق المشروع مقتصر على EDA وهندسة الخصائص دون تدريب نموذج تنبؤي).',
          actionSteps: [
            'اكتشاف ومعالجة الرموز المخفية مثل "XNA" والقيمة الشاذة "365243" في DAYS_EMPLOYED مع الحفاظ على دلالة البيانات.',
            'اشتقاق مؤشرات ثنائية (IS_UNEMPLOYED_OR_RETIRED و HAS_CAR) وتحويل الأيام إلى سنوات واضحة (AGE_YEARS و YEARS_EMPLOYED) مع إزالة الأعمدة الأصلية بعدها.',
            'فحص عدم توازن فئة الهدف (~8.07%) وتحليل ارتباطات متغيرات مثل EXT_SOURCE_1 وEXT_SOURCE_2 وEXT_SOURCE_3 وAGE_YEARS عبر خرائط الحرارة دون اعتبار الارتباط سببًا مباشرًا.',
          ],
          result:
            'تقديم دفتر تحليل استكشافي وهندسة خصائص منظم على GitHub يوثق إصلاح الشذوذ والخصائص المشتقة وتوازن الفئات وقراءات خرائط الحرارة (دون تدريب نموذج تنبؤي).',
          extras: {
            ...item.extras,
            workflow:
              'تحليل استكشافي وهندسة خصائص مخصصة للتحقق من جودة البيانات وبناء تحويلات مجال التمويل وتحليل الارتباط مع الهدف (دون تدريب أو نشر نموذج تنبؤي نهائي).',
            componentsHeading: 'الأعمال الرئيسية والمنهجية',
            components: [
              {
                title: '1. تنظيف البيانات ومعالجة الشذوذ',
                points: [
                  'تحديد القيم المفقودة المخفية مثل "XNA" في الخصائص الفئوية.',
                  'اكتشاف ومعالجة القيمة الشاذة "365243" في عمود "DAYS_EMPLOYED".',
                  'تحسين جودة البيانات مع الحفاظ على المعلومات الدالة.',
                ],
              },
              {
                title: '2. هندسة الخصائص (Feature Engineering)',
                points: [
                  'إنشاء المؤشرات الثنائية "IS_UNEMPLOYED_OR_RETIRED" و "HAS_CAR".',
                  'تحويل الخصائص المقاسة بالأيام إلى سنوات واضحة مثل "AGE_YEARS" و "YEARS_EMPLOYED".',
                  'إزالة الأعمدة الأصلية بعد التحويل.',
                ],
              },
              {
                title: '3. التحليل الاستكشافي للبيانات (EDA)',
                points: [
                  'دراسة عدم توازن فئة الهدف بنسبة تعثر تقارب 8.07%.',
                  'تحليل ارتباط الخصائص بالهدف عبر خرائط الحرارة دون اعتبار الارتباط دليلًا على السببية.',
                  'فحص متغيرات مهمة مثل "EXT_SOURCE_1" و "EXT_SOURCE_2" و "EXT_SOURCE_3" و "AGE_YEARS".',
                ],
              },
            ],
          },
        };
      case 'smartdoc-ai':
        return {
          ...item,
          category: 'أنظمة الذكاء الاصطناعي و FastAPI',
          title: 'SmartDoc AI',
          summary:
            'واجهة برمجة تطبيقات (API) لإدارة المستندات وتحليلها بالذكاء الاصطناعي مبنية باستخدام FastAPI، وتدعم إنشاء المستندات ورفع الملفات النصية، وتحليل المستندات عبر Google Gemini، ووكيل ذكاء اصطناعي للقراءة فقط للبحث عن المستندات واسترجاعها وعرضها.',
          outcome:
            'تطوير خدمة خلفية منظمة بـ FastAPI تجمع بين SQLite وترحيلات Alembic والتحقق بـ Pydantic وتحليل Google Gemini ووكيل ذكاء اصطناعي للقراءة فقط.',
          challenge:
            'تتطلب إدارة المستندات النصية وتحليلها بالذكاء الاصطناعي تحققًا صارمًا من المدخلات، وإدارة منظمة لتحديثات قاعدة البيانات، وتصنيفًا واضحًا، مع إتاحة أدوات بحث واسترجاع آمنة للقراءة فقط لوكيل الذكاء الاصطناعي.',
          action:
            'بناء واجهة برمجة تطبيقات بلغة Python وFastAPI تربط قاعدة بيانات SQLite عبر SQLAlchemy وAlembic مع قدرات Google Gemini API ومعالجة مضبوطة للأخطاء.',
          actionSteps: [
            'إدارة المستندات ورفع الملفات النصية مع قاعدة بيانات SQLite وترحيلات Alembic عبر SQLAlchemy.',
            'تحليل المستندات بالذكاء الاصطناعي عبر Google Gemini لاستخراج ملخصات منظمة ونقاط رئيسية وتصنيفها إلى: Technical و Business و General.',
            'وكيل ذكاء اصطناعي للقراءة فقط مزوّد بأدوات البحث عن المستندات واسترجاعها وعرضها مع التحقق من المدخلات بـ Pydantic ومعالجة مضبوطة للأخطاء.',
            'اختبار نقاط النهاية (API Endpoints) عبر Swagger UI و Postman.',
          ],
          result:
            'تقديم خدمة FastAPI موثقة على GitHub تجمع بين التخزين الدائم للمستندات في SQLite والتحليل المنظم عبر Google Gemini ووكيل ذكاء اصطناعي للقراءة فقط.',
          extras: {
            ...item.extras,
            workflow:
              'نقاط نهاية FastAPI مع التحقق عبر Pydantic وتخزين SQLite/SQLAlchemy وترحيلات Alembic وتحليل المستندات بـ Google Gemini ووكيل قراءة فقط مختبر عبر Swagger UI و Postman.',
            componentsHeading: 'أبرز المميزات',
            components: [
              {
                title: 'إدارة المستندات وقاعدة البيانات',
                points: [
                  'إنشاء المستندات ورفع الملفات النصية.',
                  'قاعدة بيانات SQLite مع SQLAlchemy وترحيلات Alembic.',
                  'التحقق من المدخلات عبر Pydantic ومعالجة مضبوطة للأخطاء.',
                ],
              },
              {
                title: 'التحليل عبر Google Gemini ووكيل الذكاء الاصطناعي',
                points: [
                  'تحليل المستندات لاستخراج ملخصات منظمة ونقاط رئيسية.',
                  'تصنيف المستندات إلى: Technical و Business و General.',
                  'وكيل ذكاء اصطناعي للقراءة فقط بأدوات البحث والاسترجاع، مع اختبار API عبر Swagger UI و Postman.',
                ],
              },
            ],
          },
        };
      default:
        return item;
    }
  });
}

export const SOFT_SKILLS_DATA: Record<Language, SoftSkillItem[]> = {
  en: [
    {
      id: 'problem-solving',
      index: '01',
      cluster: 'analytical',
      title: 'Problem Solving',
      description:
        'Breaking ambiguous data anomalies, modeling bottlenecks, and aviation equations into structured, testable steps.',
      contextTag: 'Data Pipelines & Modeling',
      connectedIds: ['critical-thinking', 'adaptability'],
    },
    {
      id: 'teamwork-collaboration',
      index: '02',
      cluster: 'collaboration',
      title: 'Teamwork & Collaboration',
      description:
        'Working effectively across technical teams, sharing reproducible notebooks, and aligning analytical findings with project goals.',
      contextTag: 'Shared Workflows',
      connectedIds: ['communication', 'time-management'],
    },
    {
      id: 'communication',
      index: '03',
      cluster: 'collaboration',
      title: 'Communication',
      description:
        'Translating exploratory charts, classification trade-offs, and technical insights into clear, understandable narratives.',
      contextTag: 'Insight Storytelling',
      connectedIds: ['teamwork-collaboration', 'critical-thinking'],
    },
    {
      id: 'time-management',
      index: '04',
      cluster: 'collaboration',
      title: 'Time Management',
      description:
        'Balancing university Aviation Information Systems coursework alongside intensive technical trainings and end-to-end projects.',
      contextTag: 'Academic & Training Balance',
      connectedIds: ['teamwork-collaboration', 'adaptability'],
    },
    {
      id: 'continuous-learning',
      index: '05',
      cluster: 'growth',
      title: 'Continuous Learning',
      description:
        'Actively expanding skills from data science foundations to modern Python backends, FastAPI services, and AI agent workflows.',
      contextTag: 'ITI · NTI · Cisco',
      connectedIds: ['adaptability', 'problem-solving'],
    },
    {
      id: 'adaptability',
      index: '06',
      cluster: 'growth',
      title: 'Adaptability',
      description:
        'Transitioning smoothly across distinct domains—from aircraft stability math and retail transactions to credit risk exploration.',
      contextTag: 'Cross-Domain Agility',
      connectedIds: ['continuous-learning', 'problem-solving'],
    },
    {
      id: 'critical-thinking',
      index: '07',
      cluster: 'analytical',
      title: 'Critical Thinking',
      description:
        'Questioning dataset assumptions, separating correlation from causation, and inspecting data leakage before trusting results.',
      contextTag: 'Honest Evaluation',
      connectedIds: ['problem-solving', 'communication'],
    },
  ],
  ar: [
    {
      id: 'problem-solving',
      index: '01',
      cluster: 'analytical',
      title: 'حل المشكلات',
      description:
        'تفكيك مشكلات البيانات المعقدة وتحديات النمذجة ومعادلات الطيران إلى خطوات منظمة قابلة للاختبار والتحقق.',
      contextTag: 'مسارات البيانات والنمذجة',
      connectedIds: ['critical-thinking', 'adaptability'],
    },
    {
      id: 'teamwork-collaboration',
      index: '02',
      cluster: 'collaboration',
      title: 'العمل الجماعي والتعاون',
      description:
        'التعاون بفاعلية ضمن الفرق التقنية ومشاركة دفاتر التحليل القابلة لإعادة التنفيذ ومواءمة النتائج مع أهداف المشروع.',
      contextTag: 'سير العمل المشترك',
      connectedIds: ['communication', 'time-management'],
    },
    {
      id: 'communication',
      index: '03',
      cluster: 'collaboration',
      title: 'مهارات التواصل',
      description:
        'تحويل الرسوم البيانية الاستكشافية ونتائج النماذج إلى شروحات واضحة وسلسة تناسب الفرق التقنية وغير التقنية.',
      contextTag: 'توضيح الرؤى والنتائج',
      connectedIds: ['teamwork-collaboration', 'critical-thinking'],
    },
    {
      id: 'time-management',
      index: '04',
      cluster: 'collaboration',
      title: 'إدارة الوقت',
      description:
        'الموازنة المنظمة بين الدراسة الجامعية في نظم معلومات الطيران والبرامج التدريبية المكثفة والمشاريع التطبيقية.',
      contextTag: 'الانضباط الأكاديمي والعملي',
      connectedIds: ['teamwork-collaboration', 'adaptability'],
    },
    {
      id: 'continuous-learning',
      index: '05',
      cluster: 'growth',
      title: 'التعلم المستمر',
      description:
        'التطوير الدائم للمهارات من أساسيات علم البيانات إلى تطوير خدمات Python وFastAPI وبناء أنظمة وكلاء الذكاء الاصطناعي.',
      contextTag: 'ITI · NTI · Cisco',
      connectedIds: ['adaptability', 'problem-solving'],
    },
    {
      id: 'adaptability',
      index: '06',
      cluster: 'growth',
      title: 'المرونة والتكيف',
      description:
        'الانتقال السلس بين مجالات متنوعة؛ من محاكاة اتزان الطائرات إلى تحليل المبيعات واستكشاف مخاطر الائتمان.',
      contextTag: 'تعدد المجالات',
      connectedIds: ['continuous-learning', 'problem-solving'],
    },
    {
      id: 'critical-thinking',
      index: '07',
      cluster: 'analytical',
      title: 'التفكير النقدي',
      description:
        'فحص افتراضات البيانات بدقة، والتمييز بين الارتباط والسببية، واكتشاف تسرب البيانات قبل اعتماد أي نتائج.',
      contextTag: 'التقييم الموضوعي',
      connectedIds: ['problem-solving', 'communication'],
    },
  ],
};

const PRICING_PLANS_DATA: Record<Language, PricingPlanItem[]> = {
  en: [
    {
      id: 'data-cleaning-eda',
      code: 'PLAN 01',
      title: 'Data Cleaning & EDA',
      price: '$15',
      features: [
        'One small dataset.',
        'Data inspection and quality assessment.',
        'Missing values and duplicate handling.',
        'Data cleaning and preprocessing.',
        'Basic EDA.',
        'Up to 3 visualizations.',
        'Jupyter Notebook.',
        'Short findings summary.',
      ],
      ctaLabel: 'Get Started',
      subjectPrefill: 'Data Cleaning & EDA ($15)',
    },
    {
      id: 'advanced-data-analysis',
      code: 'PLAN 02',
      title: 'Advanced Data Analysis',
      price: '$40',
      featured: true,
      features: [
        'One medium-sized dataset.',
        'Data cleaning and preprocessing.',
        'Detailed EDA.',
        'Statistical summaries.',
        'Up to 7 visualizations.',
        'Pattern and trend identification.',
        'Key insights.',
        'Organized Jupyter Notebook.',
        'Structured analysis report.',
      ],
      ctaLabel: 'Get Started',
      subjectPrefill: 'Advanced Data Analysis ($40)',
    },
    {
      id: 'machine-learning',
      code: 'PLAN 03',
      title: 'Machine Learning',
      pricePrefix: 'Starting at',
      price: '$60',
      pricingLabel: 'Custom Quote',
      features: [
        'Custom quotation.',
        'Dataset assessment and preprocessing.',
        'Feature preparation and engineering when appropriate.',
        'ML model development.',
        'Model evaluation.',
        'Model comparison when appropriate.',
        'Organized source code and documentation.',
        'Final pricing depends on project complexity and deliverables.',
      ],
      ctaLabel: 'Request a Custom Quote',
      subjectPrefill: 'Machine Learning — Custom Quote (Starting at $60)',
    },
  ],
  ar: [
    {
      id: 'data-cleaning-eda',
      code: 'الباقة 01',
      title: 'تنظيف البيانات والتحليل الاستكشافي (EDA)',
      price: '$15',
      features: [
        'مجموعة بيانات واحدة صغيرة الحجم.',
        'فحص البيانات وتقييم جودتها.',
        'معالجة القيم المفقودة والتكرارات.',
        'تنظيف البيانات وتجهيزها للمعالجة.',
        'تحليل استكشافي أساسي (EDA).',
        'ما يصل إلى 3 رسوم بيانية توضيحية.',
        'ملف Jupyter Notebook منظم.',
        'ملخص قصير لأهم النتائج.',
      ],
      ctaLabel: 'ابدأ الآن',
      subjectPrefill: 'تنظيف البيانات والتحليل الاستكشافي ($15)',
    },
    {
      id: 'advanced-data-analysis',
      code: 'الباقة 02',
      title: 'تحليل البيانات المتقدم',
      price: '$40',
      featured: true,
      features: [
        'مجموعة بيانات واحدة متوسطة الحجم.',
        'تنظيف البيانات وتجهيزها.',
        'تحليل استكشافي تفصيلي (EDA).',
        'ملخصات إحصائية شاملة.',
        'ما يصل إلى 7 رسوم بيانية واضحة.',
        'اكتشاف الأنماط والاتجاهات الرئيسية.',
        'استخلاص الرؤى والنتائج الأساسية.',
        'ملف Jupyter Notebook منظم ومرتب.',
        'تقرير تحليل منظم.',
      ],
      ctaLabel: 'ابدأ الآن',
      subjectPrefill: 'تحليل البيانات المتقدم ($40)',
    },
    {
      id: 'machine-learning',
      code: 'الباقة 03',
      title: 'تعلم الآلة (Machine Learning)',
      pricePrefix: 'يبدأ من',
      price: '$60',
      pricingLabel: 'تسعير مخصص',
      features: [
        'عرض سعر مخصص حسب المشروع.',
        'فحص وتجهيز مجموعة البيانات.',
        'تجهيز الخصائص وهندسة الميزات عند الحاجة.',
        'تطوير وبناء نموذج تعلم الآلة.',
        'تقييم أداء النموذج.',
        'مقارنة النماذج عند الاقتضاء.',
        'كود مصدري منظم وتوثيق واضح.',
        'يعتمد السعر النهائي على تعقيد المشروع والمخرجات المطلوبة.',
      ],
      ctaLabel: 'اطلب عرض سعر مخصص',
      subjectPrefill: 'تعلم الآلة — تسعير مخصص (يبدأ من $60)',
    },
  ],
};

export function getPricingPlans(lang: Language): PricingPlanItem[] {
  return PRICING_PLANS_DATA[lang];
}

export const UI_COPY = {
  en: {
    brandName: 'Samia Hassan',
    nav: {
      links: [
        { id: 'home', label: 'Home' },
        { id: 'about', label: 'About Me' },
        { id: 'education', label: 'Education' },
        { id: 'skills', label: 'Skills' },
        { id: 'experience', label: 'Training' },
        { id: 'services', label: 'Services' },
        { id: 'projects', label: 'Projects' },
        { id: 'achievements', label: 'Achievements' },
        { id: 'testimonials', label: 'Testimonials' },
      ],
      cta: 'Contact Me',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      langToggleLabel: 'Switch language to Arabic',
      langBadge: 'AR',
      themeToLight: 'Switch to Light Mode',
      themeToDark: 'Switch to Dark Mode',
    },
    hero: {
      typewriterTitles: ['Machine Learning', 'Data Analysis'],
      staticTitles: 'Machine Learning · Data Analysis',
      viewWork: 'View My Work',
      cvLabel: 'CV',
      cvSoonNote: 'CV will be added soon.',
      contactMe: 'Contact Me',
      socialAria: 'Social media profiles',
      githubLabel: 'Samia Hassan on GitHub',
      linkedinLabel: 'Samia Hassan on LinkedIn',
      whatsappLabel: 'Chat with Samia Hassan on WhatsApp',
    },
    welcome: {
      helloLine: 'HELLO, I AM',
      skipLabel: 'Skip',
    },
    about: {
      index: '02',
      label: 'Personal Introduction',
      nexusNodes: ['AVIATION', 'AI', 'DATA'],
    },
    education: {
      index: '03',
      label: 'Education & Certificates',
      title: 'Academic foundation and verified credentials.',
      academicHeading: 'Academic Degree & College',
      coreDomainLabel: 'Core Domain Focus',
      certificatesHeading: 'My Certifications',
      certKeyLearnings: 'Key Learnings & Skills:',
      certCategories: [
        { id: 'all', label: 'All' },
        { id: 'ai', label: 'AI & Python' },
        { id: 'data', label: 'Data Science' },
      ] as const,
      credentialsCountSuffix: 'Credentials',
      enlargeCert: 'Enlarge Certificate',
      openOriginal: 'Open original',
      closeCertModal: 'Close certificate preview',
      certImgFallback: 'Unable to render preview inline. Use "Open original" above.',
    },
    skills: {
      index: '04',
      label: 'Skills & Core Competencies',
      title: 'Core Competencies',
      subtitle:
        'Explore ML techniques, soft skills, tools & technologies, languages, and active exploration areas.',
      tabs: [
        { id: 'ml-techniques', label: 'ML Techniques' },
        { id: 'soft', label: 'Soft Skills' },
        { id: 'tools', label: 'Tools & Technologies' },
        { id: 'languages', label: 'Languages' },
        { id: 'exploring', label: 'Currently Exploring' },
      ] as const,
      technicalSummary:
        'Core Python programming, analytical workflows, feature engineering, predictive modeling, and objective evaluation.',
      softSkillsSummary:
        'Seven core analytical and collaborative strengths—select any card to highlight connected habits.',
      toolsSummary:
        'Python libraries, FastAPI, SQL querying, and notebook environments used across modeling and data workflows.',
      languagesSummary: 'Spoken and written communication languages.',
      exploringSummary:
        'Active learning tracks extending ITI, NTI, and Aviation Information Systems foundations into deeper real-world systems.',
      toolsHeading: 'Tools & Technologies',
      toolsSubheading: 'Core Python libraries, API frameworks, and notebook environments.',
      technologiesCountSuffix: 'Technologies',
      languagesHeading: 'Languages',
      exploringHeading: 'Currently Exploring',
      neuralTitle: 'Python-Core Neural Architecture',
      neuralHint: 'Hover or select any node to trace connected ML capabilities and tools.',
      neuralCenterNote: 'Central language connecting data preparation, modeling, and tooling.',
      neuralConnectedTools: 'Connected Tools & Libraries:',
    },
    softSkills: {
      index: '05',
      label: 'Soft Skills',
      title: 'Human strengths behind reliable engineering.',
      subtitle: 'Select any card to highlight connected strengths.',
      clusters: [
        { id: 'all', label: 'All Strengths' },
        { id: 'analytical', label: 'Analytical Mindset' },
        { id: 'collaboration', label: 'Collaboration & Delivery' },
        { id: 'growth', label: 'Growth & Agility' },
      ] as const,
      clusterNames: {
        analytical: 'Analytical Mindset',
        collaboration: 'Collaboration & Delivery',
        growth: 'Growth & Agility',
      },
      connectedNote: 'Connected strengths highlighted',
      hoverPrompt: 'Click a strength to highlight connections',
    },
    milestones: {
      index: '08',
      label: 'Achievements',
      title: 'Verified Milestones & Trainings',
      subtitle: 'Documented academic progress, completed technical programs, and verified credentials.',
    },
    testimonials: {
      index: '09',
      label: 'Testimonials',
      title: 'Client Testimonials',
      subtitle: 'What People Say About Working With Me',
      comingSoonTitle: 'Testimonials Coming Soon',
      comingSoonBody:
        'Verified feedback from clients, academic mentors, instructors, and project collaborators will be published here once shared.',
      comingSoonBadge: 'Awaiting Verified Reviews',
      prevSlideLabel: 'Previous testimonial',
      nextSlideLabel: 'Next testimonial',
      slideIndicatorPrefix: 'Testimonial',
      leaveBtn: 'Leave a Testimonial',
      closeFormBtn: 'Close Form',
      formHeading: 'Submit a Testimonial',
      formNote:
        'Submissions are delivered privately to samiaalwarwari@gmail.com for verification before appearing on the portfolio.',
      pendingConfigBadge: 'Pending Configuration',
      pendingConfigNote:
        'Email delivery is currently pending server configuration (RESEND_API_KEY must be added to server secrets before live emails can be sent to samiaalwarwari@gmail.com).',
      nameLabel: 'Client Name',
      namePlaceholder: 'Enter your full name',
      emailLabel: 'Email Address (Optional)',
      emailPlaceholder: 'you@example.com',
      serviceProjectLabel: 'Service / Project',
      serviceProjectPlaceholder: 'Write the service or project name',
      ratingLabel: 'Rating',
      ratingAriaPrefix: 'Rate',
      ratingStarsSuffix: 'out of 5 stars',
      messageLabel: 'Testimonial Message',
      messagePlaceholder: 'Share your feedback on collaboration, data analysis, or modeling quality...',
      submitBtn: 'Submit Testimonial',
      submittingBtn: 'Sending...',
      cancelBtn: 'Cancel',
      errName: 'Please enter your name (at least 2 characters).',
      errEmail: 'Please enter a valid email address.',
      errServiceProject: 'Please enter the service or project (at least 2 characters).',
      errRating: 'Please choose a rating from 1 to 5 stars.',
      errMessage: 'Please write your testimonial message (at least 10 characters).',
      errDeliveryFallback: 'Unable to send your testimonial right now. Please try again later.',
      successTitle: 'Testimonial Sent for Review',
      successNote:
        'Thank you! Your feedback has been delivered privately to samiaalwarwari@gmail.com for review. Verified testimonials are published manually after confirmation.',
    },
    experience: {
      index: '05',
      label: 'Training & Experience',
      title: 'Professional learning journey.',
      subtitle: 'Structured Challenge → Action → Result breakdown across completed intensive programs.',
      railLabel: 'ITI → NTI Training Sequence →',
      scenePrefix: 'Scene',
      trainingTag: 'Technical Training',
      challengeLabel: '01 · Challenge',
      actionLabel: '02 · Action',
      resultLabel: '03 · Result',
    },
    services: {
      index: '06',
      label: 'Services',
      title: 'Practical data & ML workflows.',
      subtitle:
        'Structured project support from raw data cleaning and exploratory visualization to predictive modeling and honest evaluation.',
      problemLabel: 'Problem',
      resultLabel: 'Result',
      viewPricingBtn: 'View Pricing Plans',
    },
    pricing: {
      label: 'Pricing Plans',
      title: 'Service Packages & Starting Rates',
      subtitle:
        'Transparent introductory packages for data cleaning, exploratory analysis, and custom machine learning workflows.',
      closeModal: 'Close pricing plans modal',
      scopeFootnote:
        'Introductory starting rates · Final project scope and timeline are agreed upon before work begins.',
    },
    projects: {
      index: '07',
      label: 'Projects',
      title: 'Immersive engineering & ML showcase.',
      subtitle:
        'Explore aviation flight-stability modeling alongside machine learning and data analysis projects.',
      filterAria: 'Filter projects by discipline',
      tracks: [
        { id: 'All', label: 'All' },
        { id: 'Aviation Engineering', label: 'Aviation Engineering' },
        { id: 'Data Analysis & ML', label: 'Data Analysis & ML' },
        { id: 'AI Systems', label: 'AI Systems' },
      ] as const,
      galleryTitlePrefix: 'Horizontal Project Gallery · Scroll to explore',
      worksSuffix: 'works',
      completedStatus: 'Completed',
      featuredPrefix: 'Featured Case Study',
      flightHeader: 'Flight Mass & Trim Simulation',
      flightRange: 'Fuel Range: 3,000 → 0 kg · α = 5°',
      studyCurvesHeading: 'Modeled Study Curves',
      fuelPhaseAria: 'Fuel burn phase',
      fuelBurnLabel: 'Fuel Burn →',
      openInteractiveStudy: 'Open Interactive Study',
      outcomePrefix: 'Outcome:',
      challengePrefix: 'Challenge:',
      actionPrefix: 'Action:',
      actionDetailLabel: 'Action – How I Handled It',
      resultPrefix: 'Result:',
      modelPerformance: 'Model Performance',
      bestLabel: 'Best:',
      trackLabel: 'Track:',
      statusLabel: 'Status:',
      datasetLabel: 'Dataset:',
      workflowLabel: 'Workflow:',
      defaultComponentsHeading: 'Key Steps',
      hideDetails: 'Hide details',
      expandDetails: 'Expand details',
      fullView: 'Full view',
      viewOnGithub: 'View on GitHub',
      viewOnDrive: 'View on Drive',
      liveDemo: 'Live Demo',
      openInteractiveView: 'Open Dashboard',
      closeModal: 'Close project details',
      aircraftModelsPrefix: 'Aircraft Models:',
      visualizationsHeading: 'Modeled Visualizations (Python / Matplotlib)',
      modelsLabel: 'Models:',
      tuningLabel: 'Hyperparameter Tuning:',
      resultsHeading: 'Results',
      radarTitle: 'Aviation × AI × Data Intelligence Radar',
      radarSubtitle:
        'Select any orbital project signal to inspect its cross-discipline link and launch the full case study.',
      radarAxes: ['Aviation', 'Machine Learning', 'Data Analysis'],
      radarOpenStudy: 'Open Case Study',
      radarPrompt: 'Interactive 9-Project Orbital Map',
      workflowVisualTitle: 'Project Workflow Pipeline',
    },
    contact: {
      index: '10',
      label: 'Contact',
      title: "Let's build something intelligent.",
      subtitle:
        'Reach out regarding data analysis, machine learning projects, aviation modeling, or academic collaborations.',
      emailLabel: 'Email',
      phoneLabel: 'Phone',
      whatsappLabel: 'WhatsApp',
      whatsappCta: 'Chat on WhatsApp',
      linkedinLabel: 'LinkedIn',
      copy: 'Copy',
      copied: 'Copied',
      copyEmailAria: 'Copy email address',
      sendEmail: 'Send Email',
      formHeading: 'Compose a Direct Inquiry',
      formNote:
        'Submitting validates your details and opens a pre-filled draft in your email app addressed to samiaalwarwari@gmail.com.',
      nameLabel: 'Your Name',
      namePlaceholder: 'Enter your full name',
      emailInputLabel: 'Your Email',
      emailPlaceholder: 'you@example.com',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'Data analysis project, ML collaboration, or inquiry',
      optionalTag: '(Optional)',
      messageLabel: 'Message',
      messagePlaceholder: 'Share project context, dataset scope, or collaboration goals...',
      submitBtn: 'Send Email',
      copyDraftBtn: 'Copy Message Details',
      copiedDraft: 'Message Details Copied',
      openMailDraftBtn: 'Open Email App',
      submittedSummaryHeading: 'Submitted Inquiry Details',
      defaultSubjectPrefix: 'Portfolio Inquiry from',
      errName: 'Please enter your name (at least 2 characters).',
      errEmail: 'Please enter a valid email address.',
      errMessage: 'Please write a message (at least 10 characters).',
      successNote:
        'Your email client has been prompted with this pre-filled draft. You can also copy the message details directly below if needed.',
    },
    footer: {
      brandColTitle: 'Samia Hassan',
      connectPitch:
        'Always open to discussing data analysis, machine learning projects, and academic collaborations.',
      brandSummary:
        "I'm Samia Hassan, an Aviation Information Systems student passionate about Machine Learning, Data Analysis, and clean AI engineering.",
      quickNavTitle: 'Quick Links',
      exploreTitle: 'Focus Areas',
      exploreItems: [
        { label: 'Machine Learning', track: 'Data Analysis & ML' },
        { label: 'Data Analysis', track: 'Data Analysis & ML' },
        { label: 'Aviation Modeling', track: 'Aviation Engineering' },
        { label: 'AI Systems', track: 'AI Systems' },
      ],
      contactTitle: 'Contact Information',
      backToTop: 'Back to top',
      copyright: '© 2026 Samia Hassan. All Rights Reserved.',
    },
  },
  ar: {
    brandName: 'سامية حسن',
    nav: {
      links: [
        { id: 'home', label: 'الرئيسية' },
        { id: 'about', label: 'من أنا' },
        { id: 'education', label: 'التعليم' },
        { id: 'skills', label: 'المهارات' },
        { id: 'experience', label: 'التدريب' },
        { id: 'services', label: 'الخدمات' },
        { id: 'projects', label: 'المشاريع' },
        { id: 'achievements', label: 'الإنجازات' },
        { id: 'testimonials', label: 'آراء العملاء' },
      ],
      cta: 'تواصل معي',
      openMenu: 'فتح قائمة التنقل',
      closeMenu: 'إغلاق قائمة التنقل',
      langToggleLabel: 'التبديل إلى اللغة الإنجليزية',
      langBadge: 'EN',
      themeToLight: 'التبديل إلى الوضع الفاتح',
      themeToDark: 'التبديل إلى الوضع الداكن',
    },
    hero: {
      typewriterTitles: ['تعلم الآلة', 'تحليل البيانات'],
      staticTitles: 'تعلم الآلة · تحليل البيانات',
      viewWork: 'استعرض أعمالي',
      cvLabel: 'السيرة الذاتية (CV)',
      cvSoonNote: 'سيتم إضافة السيرة الذاتية (CV) قريبًا.',
      contactMe: 'تواصل معي',
      socialAria: 'حسابات التواصل المهنية',
      githubLabel: 'سامية حسن على GitHub',
      linkedinLabel: 'سامية حسن على LinkedIn',
      whatsappLabel: 'محادثة سامية حسن عبر واتساب',
    },
    welcome: {
      helloLine: 'مرحبًا، أنا',
      skipLabel: 'تخطي',
    },
    about: {
      index: '02',
      label: 'نبذة شخصية',
      nexusNodes: ['الطيران', 'الذكاء الاصطناعي', 'البيانات'],
    },
    education: {
      index: '03',
      label: 'التعليم والشهادات',
      title: 'الأساس الأكاديمي والشهادات المعتمدة.',
      academicHeading: 'الدرجة الجامعية والكلية',
      coreDomainLabel: 'محاور الدراسة الأساسية',
      certificatesHeading: 'شهاداتي المعتمدة',
      certKeyLearnings: 'أهم المهارات والمكتسبات:',
      certCategories: [
        { id: 'all', label: 'الكل' },
        { id: 'ai', label: 'الذكاء الاصطناعي و Python' },
        { id: 'data', label: 'علم البيانات' },
      ] as const,
      credentialsCountSuffix: 'شهادات',
      enlargeCert: 'تكبير الشهادة',
      openOriginal: 'فتح الأصل',
      closeCertModal: 'إغلاق معاينة الشهادة',
      certImgFallback: 'تعذر عرض المعاينة مباشرة. استخدم زر «فتح الأصل» بالأعلى.',
    },
    skills: {
      index: '04',
      label: 'المهارات والكفاءات',
      title: 'الكفاءات الأساسية',
      subtitle:
        'استعرض تقنيات تعلم الآلة، المهارات الشخصية، الأدوات والتقنيات، اللغات، ومجالات التطوير الحالية.',
      tabs: [
        { id: 'ml-techniques', label: 'تقنيات تعلم الآلة' },
        { id: 'soft', label: 'المهارات الشخصية' },
        { id: 'tools', label: 'الأدوات والتقنيات' },
        { id: 'languages', label: 'اللغات' },
        { id: 'exploring', label: 'قيد الاستكشاف' },
      ] as const,
      technicalSummary:
        'البرمجة بلغة Python وتحليل البيانات وتجهيزها وهندسة الخصائص والنمذجة التنبؤية والتقييم الموضوعي.',
      softSkillsSummary:
        'سبع مهارات شخصية وتعاونية أساسية — اضغط على أي بطاقة لإبراز المهارات المرتبطة بها.',
      toolsSummary:
        'المكتبات والأطر البرمجية وقواعد بيانات SQL وبيئات العمل التفاعلية المستخدمة في تحليل البيانات والنمذجة.',
      languagesSummary: 'لغات التواصل الشفهي والكتابي.',
      exploringSummary:
        'مسارات التطوير الحالية لتوسيع خبرات ITI وNTI ودراسة نظم معلومات الطيران في أنظمة عملية أعمق.',
      toolsHeading: 'الأدوات والتقنيات',
      toolsSubheading: 'مكتبات Python وأطر الواجهات البرمجية وبيئات الدفاتر التفاعلية.',
      technologiesCountSuffix: 'تقنيات',
      languagesHeading: 'اللغات',
      exploringHeading: 'قيد الاستكشاف',
      neuralTitle: 'الشبكة التفاعلية المرتبطة بلغة Python',
      neuralHint: 'مرّر المؤشر أو اضغط على أي عقدة لإضاءة المسارات والأدوات المرتبطة بها.',
      neuralCenterNote: 'النواة البرمجية التي تربط معالجة البيانات بالنمذجة والأدوات.',
      neuralConnectedTools: 'الأدوات والمكتبات المرتبطة:',
    },
    softSkills: {
      index: '05',
      label: 'المهارات الشخصية',
      title: 'نقاط القوة البشرية خلف العمل الهندسي الموثوق.',
      subtitle: 'اختر أي بطاقة لإبراز المهارات المرتبطة بها.',
      clusters: [
        { id: 'all', label: 'كل المهارات' },
        { id: 'analytical', label: 'التفكير التحليلي' },
        { id: 'collaboration', label: 'التعاون والإنجاز' },
        { id: 'growth', label: 'النمو والمرونة' },
      ] as const,
      clusterNames: {
        analytical: 'التفكير التحليلي',
        collaboration: 'التعاون والإنجاز',
        growth: 'النمو والمرونة',
      },
      connectedNote: 'تم إبراز المهارات المرتبطة',
      hoverPrompt: 'اضغط على أي مهارة لإبراز المهارات المرتبطة',
    },
    milestones: {
      index: '08',
      label: 'الإنجازات',
      title: 'أبرز المحطات الأكاديمية والتدريبية الموثقة',
      subtitle: 'التقدم الأكاديمي الموثق والبرامج التدريبية المكتملة والشهادات المعتمدة.',
    },
    testimonials: {
      index: '09',
      label: 'آراء العملاء',
      title: 'آراء العملاء',
      subtitle: 'ماذا يقول العملاء والمتعاونون عن العمل معي',
      comingSoonTitle: 'آراء العملاء قريبًا',
      comingSoonBody:
        'سيتم عرض التوصيات والآراء الموثقة من العملاء والمشرفين والمتعاونين هنا فور مشاركتها.',
      comingSoonBadge: 'بانتظار التقييمات الموثقة',
      prevSlideLabel: 'التوصية السابقة',
      nextSlideLabel: 'التوصية التالية',
      slideIndicatorPrefix: 'توصية',
      leaveBtn: 'أضف توصية أو رأيًا',
      closeFormBtn: 'إغلاق النموذج',
      formHeading: 'إرسال توصية للمراجعة',
      formNote:
        'تُرسل التوصيات بشكل خاص إلى samiaalwarwari@gmail.com للمراجعة والتوثيق قبل نشرها على الموقع.',
      pendingConfigBadge: 'بانتظار إعداد الخادم',
      pendingConfigNote:
        'إرسال البريد الإلكتروني بانتظار إعداد الخادم حاليًا (يجب إضافة RESEND_API_KEY في متغيرات الخادم لتفعيل الإرسال المباشر إلى samiaalwarwari@gmail.com).',
      nameLabel: 'اسم العميل أو المتعاون',
      namePlaceholder: 'أدخل اسمك الكامل',
      emailLabel: 'البريد الإلكتروني (اختياري)',
      emailPlaceholder: 'you@example.com',
      serviceProjectLabel: 'الخدمة أو المشروع',
      serviceProjectPlaceholder: 'اكتب اسم الخدمة أو المشروع',
      ratingLabel: 'التقييم',
      ratingAriaPrefix: 'تقييم',
      ratingStarsSuffix: 'من 5 نجوم',
      messageLabel: 'نص التوصية',
      messagePlaceholder: 'شارك رأيك حول التعاون أو جودة تحليل البيانات والنمذجة...',
      submitBtn: 'إرسال التوصية',
      submittingBtn: 'جارٍ الإرسال...',
      cancelBtn: 'إلغاء',
      errName: 'يرجى إدخال الاسم (حرفان على الأقل).',
      errEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      errServiceProject: 'يرجى كتابة اسم الخدمة أو المشروع (حرفان على الأقل).',
      errRating: 'يرجى اختيار تقييم من 1 إلى 5 نجوم.',
      errMessage: 'يرجى كتابة نص التوصية (10 أحرف على الأقل).',
      errDeliveryFallback: 'تعذر إرسال التوصية حاليًا. يرجى المحاولة مرة أخرى لاحقًا.',
      successTitle: 'تم إرسال التوصية للمراجعة',
      successNote:
        'شكرًا لك! تم إرسال توصيتك بشكل خاص إلى samiaalwarwari@gmail.com للمراجعة. يتم نشر التوصيات يدويًا بعد التحقق.',
    },
    experience: {
      index: '05',
      label: 'التدريب والخبرة',
      title: 'المسيرة التدريبية العملية.',
      subtitle: 'استعراض منظم لمحطات التدريب وفق منهجية التحدي ← التنفيذ ← النتيجة.',
      railLabel: 'مسار التدريب: ITI ← NTI',
      scenePrefix: 'المحطة',
      trainingTag: 'تدريب تقني',
      challengeLabel: '01 · التحدي',
      actionLabel: '02 · التنفيذ',
      resultLabel: '03 · النتيجة',
    },
    services: {
      index: '06',
      label: 'الخدمات',
      title: 'مسارات عمل عملية في البيانات وتعلم الآلة.',
      subtitle:
        'دعم منظم للمشاريع بدءًا من تنظيف البيانات والتحليل الاستكشافي وحتى النمذجة التنبؤية والتقييم الموضوعي.',
      problemLabel: 'المشكلة',
      resultLabel: 'النتيجة',
      viewPricingBtn: 'عرض خطط الأسعار',
    },
    pricing: {
      label: 'خطط الأسعار',
      title: 'باقات الخدمات والأسعار المبدئية',
      subtitle:
        'باقات واضحة وأسعار مبدئية شفافة لتنظيف البيانات، التحليل الاستكشافي، وحلول تعلم الآلة المخصصة.',
      closeModal: 'إغلاق نافذة خطط الأسعار',
      scopeFootnote:
        'أسعار مبدئية واضحة · يتم الاتفاق على نطاق العمل النهائي ومدة التسليم قبل بدء التنفيذ.',
    },
    projects: {
      index: '07',
      label: 'المشاريع',
      title: 'معرض مشاريع الهندسة وتعلم الآلة.',
      subtitle:
        'استكشف مشاريع نمذجة اتزان الطائرات إلى جانب مشاريع تحليل البيانات وتعلم الآلة والذكاء الاصطناعي.',
      filterAria: 'تصفية المشاريع حسب التخصص',
      tracks: [
        { id: 'All', label: 'الكل' },
        { id: 'Aviation Engineering', label: 'هندسة الطيران' },
        { id: 'Data Analysis & ML', label: 'تحليل البيانات وتعلم الآلة' },
        { id: 'AI Systems', label: 'أنظمة الذكاء الاصطناعي' },
      ] as const,
      galleryTitlePrefix: 'معرض المشاريع الأفقي · مرّر للاستكشاف',
      worksSuffix: 'مشاريع',
      completedStatus: 'مكتمل',
      featuredPrefix: 'دراسة حالة رئيسية',
      flightHeader: 'محاكاة كتلة الوقود والاتزان',
      flightRange: 'مدى الوقود: 3,000 ← 0 كجم · α = 5°',
      studyCurvesHeading: 'منحنيات الدراسة النمذجية',
      fuelPhaseAria: 'مرحلة استهلاك الوقود',
      fuelBurnLabel: 'استهلاك الوقود ←',
      openInteractiveStudy: 'فتح الدراسة التفاعلية',
      outcomePrefix: 'النتيجة المختصرة:',
      challengePrefix: 'التحدي:',
      actionPrefix: 'التنفيذ:',
      actionDetailLabel: 'التنفيذ – كيف تعاملت معه',
      resultPrefix: 'النتيجة:',
      modelPerformance: 'أداء النموذج',
      bestLabel: 'الأفضل:',
      trackLabel: 'المسار:',
      statusLabel: 'الحالة:',
      datasetLabel: 'مجموعة البيانات:',
      workflowLabel: 'منهجية العمل:',
      defaultComponentsHeading: 'الخطوات الرئيسية',
      hideDetails: 'إخفاء التفاصيل',
      expandDetails: 'عرض التفاصيل',
      fullView: 'عرض كامل',
      viewOnGithub: 'عرض على GitHub',
      viewOnDrive: 'عرض على Drive',
      liveDemo: 'معاينة مباشرة',
      openInteractiveView: 'فتح لوحة التحكم',
      closeModal: 'إغلاق تفاصيل المشروع',
      aircraftModelsPrefix: 'نماذج الطائرات:',
      visualizationsHeading: 'الرسوم البيانية النمذجية (Python / Matplotlib)',
      modelsLabel: 'النماذج:',
      tuningLabel: 'ضبط المعاملات:',
      resultsHeading: 'النتائج',
      radarTitle: 'رادار الذكاء الاصطناعي والطيران والبيانات',
      radarSubtitle:
        'اختر أي نقطة مشروع على المدار لاستعراض ارتباطه بالتخصصات وفتح دراسة الحالة الكاملة.',
      radarAxes: ['الطيران', 'تعلم الآلة', 'تحليل البيانات'],
      radarOpenStudy: 'فتح دراسة الحالة',
      radarPrompt: 'خريطة مدارية تفاعلية للمشاريع التسعة',
      workflowVisualTitle: 'مخطط مراحل تنفيذ المشروع',
    },
    contact: {
      index: '10',
      label: 'تواصل معي',
      title: 'لنبني حلولًا ذكية معًا.',
      subtitle:
        'تواصل معي بشأن مشاريع تحليل البيانات، تعلم الآلة، نمذجة الطيران، أو فرص التعاون الأكاديمي والتدريبي.',
      emailLabel: 'البريد الإلكتروني',
      phoneLabel: 'رقم الهاتف',
      whatsappLabel: 'واتساب',
      whatsappCta: 'تواصل عبر واتساب',
      linkedinLabel: 'LinkedIn',
      copy: 'نسخ',
      copied: 'تم النسخ',
      copyEmailAria: 'نسخ البريد الإلكتروني',
      sendEmail: 'إرسال بريد إلكتروني',
      formHeading: 'أرسل رسالة مباشرة',
      formNote:
        'بعد التحقق من الحقول، سيقوم النموذج بفتح مسودة بريد إلكتروني مجهزة مسبقًا عبر تطبيق البريد لديك إلى samiaalwarwari@gmail.com.',
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'أدخل اسمك الكامل',
      emailInputLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'you@example.com',
      subjectLabel: 'الموضوع',
      subjectPlaceholder: 'مشروع تحليل بيانات، تعاون في تعلم الآلة، أو استفسار',
      optionalTag: '(اختياري)',
      messageLabel: 'الرسالة',
      messagePlaceholder: 'شارك تفاصيل المشروع أو البيانات أو أهداف التعاون...',
      submitBtn: 'إرسال البريد الإلكتروني',
      copyDraftBtn: 'نسخ تفاصيل الرسالة',
      copiedDraft: 'تم نسخ تفاصيل الرسالة',
      openMailDraftBtn: 'فتح تطبيق البريد',
      submittedSummaryHeading: 'تفاصيل الرسالة المرسلة',
      defaultSubjectPrefix: 'استفسار من البورتفوليو من',
      errName: 'يرجى إدخال الاسم (حرفان على الأقل).',
      errEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      errMessage: 'يرجى كتابة نص الرسالة (10 أحرف على الأقل).',
      successNote:
        'تم تجهيز مسودة البريد الإلكتروني في تطبيق البريد الخاص بك. يمكنك أيضًا نسخ نص الرسالة مباشرة بالأسفل إذا لزم الأمر.',
    },
    footer: {
      brandColTitle: 'سامية حسن',
      connectPitch:
        'مرحبًا بالتواصل حول مشاريع تحليل البيانات وتعلم الآلة والتعاون الأكاديمي والتدريبي.',
      brandSummary:
        'أنا سامية حسن، طالبة نظم معلومات الطيران، مهتمة ببناء مشاريع تعلم الآلة وتحليل البيانات والأنظمة الذكية.',
      quickNavTitle: 'روابط سريعة',
      exploreTitle: 'مجالات الاهتمام',
      exploreItems: [
        { label: 'تعلم الآلة', track: 'Data Analysis & ML' },
        { label: 'تحليل البيانات', track: 'Data Analysis & ML' },
        { label: 'هندسة الطيران', track: 'Aviation Engineering' },
        { label: 'أنظمة الذكاء الاصطناعي', track: 'AI Systems' },
      ],
      contactTitle: 'معلومات التواصل',
      backToTop: 'العودة للأعلى',
      copyright: '© 2026 سامية حسن. جميع الحقوق محفوظة.',
    },
  },
} as const;
