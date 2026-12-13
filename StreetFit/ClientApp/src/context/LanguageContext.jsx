import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    // Nav & Common
    home: 'Home',
    about: 'About',
    store: 'Store',
    book: 'Book',
    dashboard: 'Dashboard',
    logout: 'Logout',
    signIn: 'Sign In',
    cairo: 'Cairo',
    giza: 'Giza',
    egp: 'EGP',
    session: 'Session',
    loading: 'Loading...',

    // Search & Hero
    heroTitle1: 'TRAIN ANYWHERE',
    heroTitle2: 'ACHIEVE EVERYWHERE',
    heroSubtitle: 'Book sessions, find the best trainers, explore gyms & parks, and gear up for your journey.',
    findSession: 'Find a session',
    selectLocation: 'Select Location',
    search: 'Search',
    
    // Stats
    trainers: 'Trainers',
    gymsParks: 'Gyms & Parks',
    activeUsers: 'Active Users',
    sessionsBooked: 'Sessions Booked',
    
    // How it works
    howItWorks: 'HOW STREET FIT WORKS',
    step1Title: 'Find',
    step1Desc: 'Search for sessions, trainers, or outdoor spots.',
    step2Title: 'Book',
    step2Desc: 'Choose your time and book instantly.',
    step3Title: 'Train',
    step3Desc: 'Show up and give your best.',
    step4Title: 'Achieve',
    step4Desc: 'Track progress and become your best self.',
    
    // Featured sections
    topTrainers: 'TOP RATED TRAINERS',
    exploreGyms: 'EXPLORE GYMS & PARKS',
    ourStore: 'OUR STORE',
    viewAll: 'View All',
    bookNow: 'Book Now',
    addToCart: 'Add to Cart',
    
    // Testimonials
    testimonials: 'WHAT OUR USERS SAY',
    
    // Pricing
    choosePlan: 'CHOOSE YOUR PLAN',
    basic: 'Basic',
    premium: 'Premium',
    trainerPlan: 'Trainer Plan',
    mostPopular: 'Most Popular',
    getStarted: 'Get Started',
    getPremium: 'Get Premium',
    joinTrainer: 'Join as Trainer',
    free: 'Free',
    month: 'month',
    
    // CTA
    readyTitle: 'READY TO START YOUR JOURNEY?',
    readyDesc: 'Join thousands of athletes and start achieving your goals with Street Fit.',
    getStartedNow: 'Get Started Now',
    
    // Booking / Hub page
    hubTitle: 'The Hub',
    hubSubtitle: 'Connect with elite coaches and discover ultimate training grounds.',
    proCoaches: 'Pro Coaches',
    parksGyms: 'Parks & Gyms',
    targetDateTime: 'Target Session Date & Time',
    locationNotice: '*Location coordination will occur via secure chat after booking confirmation.',
    loadingRoster: 'Loading Elite Roster...',
    independent: 'Independent',
    affiliatedPro: 'Affiliated Pro',
    requestSession: 'Request Session',
    noCoaches: 'No coaches available.',
    exploreScopes: 'Explore Scopes',
    cairoScope: 'Cairo Scope',
    cairoScopeDesc: 'Top urban parks and indoor gyms in the capital.',
    gizaScope: 'Giza Scope',
    gizaScopeDesc: 'Legendary training spots under the desert sun.',
    outdoorScope: 'Outdoor Scope',
    outdoorScopeDesc: 'Free public parks with elite bar setups.',
    enterScope: 'Enter Scope',
    backToScopes: '← Back to Scopes',
    locationsTitle: 'Locations',
    found: 'Found',
    scanningScope: 'Scanning...',
    noSpots: 'No matching spots found in this scope.',
    viewMap: 'View Map',
    details: 'Details',
    coachFilterPlaceholder: 'Filter by coach name or skill...',
    allLocations: 'All Locations',
    
    // Trainer Profile page
    aboutMe: 'About Me',
    achievements: 'Achievements & Facts',
    specializations: 'Specializations',
    availableSessions: 'Available Sessions',
    chooseSessionType: 'Step 1: Choose a skill/session type',
    selectDate: 'Select Date & Time',
    pickDateDesc: 'Step 2: Pick your preferred date and time for',
    bookingSummary: 'Booking Summary',
    coach: 'Coach',
    sessionName: 'Session',
    duration: 'Duration',
    dateTime: 'Date & Time',
    totalPrice: 'Total Price',
    continuePayment: 'Continue to Payment',
    
    // Footer
    quickLinks: 'Quick Links',
    aboutDesc: 'Street Fit is Egypt\'s premier calisthenics and street workout platform, connecting athletes with top coaches, gyms, and outdoor spots.',
    rights: 'All Rights Reserved.',
    
    // Chatbot
    chatbotTitle: 'STREET FIT ASSISTANT',
    chatbotWelcome: 'Hey! Ask me anything about street workouts or booking coaches.',
    typeMessage: 'Type a message...',

    // Auth Page
    signInTitle: 'Sign In to Street Fit',
    createAccountTitle: 'Create Your Account',
    fullNameLabel: 'Full Name',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    roleLabel: 'I am a...',
    roleClient: 'Athlete / Client',
    roleTrainer: 'Professional Trainer',
    roleGym: 'Gym Owner / Representative',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    signUpButton: 'Sign Up',

    // Store Page
    fitStore: 'Fit Store',
    storeSubtitle: 'Gear up with our premium street workout accessories.',
    allCategories: 'All Categories',
    equipmentCat: 'Equipment',
    apparelCat: 'Apparel',
    accessoriesCat: 'Accessories',
    outOfStock: 'Out of Stock',
    viewDetails: 'View Details',
    cart: 'Cart',
    noProducts: 'No products found.',
    loadingMarket: 'Loading Market...',
    market: 'Market',
    marketDesc: 'Premium gear for serious athletes. Pro-grade equipment.',
    checkout: 'Checkout',
    total: 'Total',
    inStock: 'In Stock',
    unavailable: 'Unavailable',
    lowStock: 'Low Stock',
    addedToCart: 'Added to cart.',

    // Footer sections
    joinRevolution: 'Join the Revolution.',
    yourEmail: 'YOUR EMAIL ADDRESS',
    subscribe: 'Subscribe',
    footerDesc: 'The #1 platform connecting Street Workout athletes with coaches and gyms in Egypt.',
    liveSessions: 'Live Sessions 4PM @StreetFitLive',
    marketFooter: 'Market',
    pullUpBars: 'Pull-up Bars',
    pushUpStands: 'Push-Up Stands',
    apparel: 'Apparel',
    accessories: 'Accessories',
    hub: 'Hub',
    findCoach: 'Find a Coach',
    parksAndGyms: 'Parks & Gyms',
    communityHistory: 'Community History',
    support: 'Support',
    connect: 'Connect',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service',
    copyright: 'Copyright © 2026 STREETFIT EGYPT. All rights reserved.',

    // Chatbot
    streetBot: 'StreetBot',
    onlineReady: '● Online — Always ready',
    askMe: 'Ask me!',
    poweredBy: 'Powered by StreetFit AI · Select an option above',

    // Auth extras
    welcomeBack: 'Welcome Back',
    joinMovement: 'Join the Movement',
    scopeLocation: 'Scope (Location)',
    trainerSubPlan: 'Trainer Subscription Plan',
    normalSubscription: 'Normal Subscription',
    perMonth: '/ month',
    createProfile: 'Create your public profile',
    acceptBookings: 'Accept session bookings',
    manageAvailability: 'Manage your availability',
    trackRevenue: 'Track revenue in dashboard',
    redirectPayment: '* You will be redirected to payment after registration.',
    createAccount: 'Create Account',
    signUp: 'Sign up',
    logIn: 'Log in',
    athlete: 'Athlete (User)',
    trainer: 'Trainer',
    gymOwner: 'Gym Owner',

    // Trainer Profile extras
    bookSession: 'Book Session',
    fitnessCoach: 'Fitness Coach',
    yearsExperience: 'Years Experience',
    sessions: 'Sessions',
    rating: 'Rating',
    minSession: 'min session',
    perSession: '/ session',
    selected: 'Selected ✓',
    selectSkillFirst: 'Please select a skill/session type first.',
    selectDateTime: 'Please select a date and time for your session.',
    trainerNotFound: 'Trainer not found',
    failedLoad: 'Failed to load trainer profile. Please refresh.',
    // Gym Profile
    loadingFacilityData: 'Loading Facility Data...',
    facilityNotFound: 'Facility Not Found',
    website: 'Website',
    aboutFacility: 'About the Facility',
    noDescription: 'No description provided.',
    ourAthletesCoaches: 'Our Athletes / Coaches',
    noCoachesAffiliated: 'No coaches are currently affiliated with this facility.',
    bookSessionArrow: 'Book Session →',
    facilityReviews: 'Facility Reviews',
    noReviewsYet: 'No reviews yet. Be the first to review this facility!',
    visitUs: 'Visit Us',
    status: 'Status',
    openNow: 'Open Now',
    locationLabel: 'Location',
    getDirections: 'Get Directions',
  },
  ar: {
    // Nav & Common
    home: 'الرئيسية',
    about: 'من نحن',
    store: 'المتجر',
    book: 'الحجز',
    dashboard: 'لوحة التحكم',
    logout: 'تسجيل الخروج',
    signIn: 'تسجيل الدخول',
    cairo: 'القاهرة',
    giza: 'الجيزة',
    egp: 'جنيه مصري',
    session: 'حصة تدريبية',
    loading: 'جاري التحميل...',

    // Search & Hero
    heroTitle1: 'تمرن في أي مكان',
    heroTitle2: 'وحقق أهدافك في كل مكان',
    heroSubtitle: 'احجز حصصك التدريبية، وابحث عن أفضل المدربين، واستكشف الصالات الرياضية والحدائق، واستعد لرحلتك.',
    findSession: 'ابحث عن حصة تدريبية',
    selectLocation: 'اختر الموقع',
    search: 'بحث',
    
    // Stats
    trainers: 'مدربين',
    gymsParks: 'صالات وحدائق',
    activeUsers: 'مستخدم نشط',
    sessionsBooked: 'حصة محجوزة',
    
    // How it works
    howItWorks: 'كيف يعمل ستريت فيت',
    step1Title: 'ابحث',
    step1Desc: 'ابحث عن الحصص التدريبية، المدربين، أو الأماكن المفتوحة.',
    step2Title: 'احجز',
    step2Desc: 'اختر وقتك المفضل واحجز فوراً.',
    step3Title: 'تمرن',
    step3Desc: 'احضر وابذل قصارى جهدك.',
    step4Title: 'حقق',
    step4Desc: 'تتبع تقدمك وكن أفضل نسخة من نفسك.',
    
    // Featured sections
    topTrainers: 'أعلى المدربين تقييماً',
    exploreGyms: 'استكشف الصالات الرياضية والحدائق',
    ourStore: 'متجرنا',
    viewAll: 'عرض الكل',
    bookNow: 'احجز الآن',
    addToCart: 'أضف إلى السلة',
    
    // Testimonials
    testimonials: 'ماذا يقول مستخدمونا',
    
    // Pricing
    choosePlan: 'اختر خطتك',
    basic: 'الأساسي',
    premium: 'المميز',
    trainerPlan: 'خطة المدرب',
    mostPopular: 'الأكثر شعبية',
    getStarted: 'ابدأ الآن',
    getPremium: 'احصل على المميز',
    joinTrainer: 'انضم كمدرب',
    free: 'مجاني',
    month: 'شهر',
    
    // CTA
    readyTitle: 'هل أنت مستعد لبدء رحلتك؟',
    readyDesc: 'انضم إلى آلاف الرياضيين وابدأ في تحقيق أهدافك مع ستريت فيت.',
    getStartedNow: 'ابدأ الآن',
    
    // Booking / Hub page
    hubTitle: 'المركز الرئيسي',
    hubSubtitle: 'تواصل مع نخبة المدربين واكتشف أفضل ساحات التدريب.',
    proCoaches: 'المدربين المحترفين',
    parksGyms: 'الحدائق والصالات',
    targetDateTime: 'تاريخ ووقت الحصة المستهدفة',
    locationNotice: '*تنسيق الموقع سيتم عبر المحادثة الآمنة بعد تأكيد الحجز.',
    loadingRoster: 'جاري تحميل قائمة النخبة...',
    independent: 'مستقل',
    affiliatedPro: 'مدرب معتمد',
    requestSession: 'طلب حصة تدريبية',
    noCoaches: 'لا يوجد مدربون متاحون.',
    exploreScopes: 'استكشف النطاقات',
    cairoScope: 'نطاق القاهرة',
    cairoScopeDesc: 'أفضل الحدائق العامة والصالات الرياضية المغلقة في العاصمة.',
    gizaScope: 'نطاق الجيزة',
    gizaScopeDesc: 'أماكن تدريب أسطورية تحت أشعة الشمس الصحراوية.',
    outdoorScope: 'النطاق المفتوح',
    outdoorScopeDesc: 'حدائق عامة مجانية مجهزة بأقوى معدات الكاليسثينكس.',
    enterScope: 'دخول النطاق',
    backToScopes: '← العودة إلى النطاقات',
    locationsTitle: 'المواقع',
    found: 'تم العثور على',
    scanningScope: 'جاري البحث...',
    noSpots: 'لم يتم العثور على أماكن تطابق هذا النطاق.',
    viewMap: 'عرض الخريطة',
    details: 'التفاصيل',
    coachFilterPlaceholder: 'ابحث عن مدرب بالاسم أو المهارة...',
    allLocations: 'كل المواقع',
    
    // Trainer Profile page
    aboutMe: 'نبذة عني',
    achievements: 'الإنجازات والحقائق',
    specializations: 'التخصصات',
    availableSessions: 'الحصص المتاحة',
    chooseSessionType: 'الخطوة الأولى: اختر نوع الحصة التدريبية',
    selectDate: 'اختر التاريخ والوقت',
    pickDateDesc: 'الخطوة الثانية: حدد وقت وتاريخ حصة',
    bookingSummary: 'ملخص الحجز',
    coach: 'المدرب',
    sessionName: 'الحصة',
    duration: 'المدة',
    dateTime: 'التاريخ والوقت',
    totalPrice: 'السعر الإجمالي',
    continuePayment: 'الاستمرار في الدفع',
    
    // Footer
    quickLinks: 'روابط سريعة',
    aboutDesc: 'ستريت فيت هو المنصة الأولى لرياضة الكاليسثينكس والشارع في مصر، يربط الرياضيين بأفضل المدربين، الصالات، والحدائق العامة.',
    rights: 'جميع الحقوق محفوظة.',
    
    // Chatbot
    chatbotTitle: 'مساعد ستريت فيت',
    chatbotWelcome: 'مرحباً! اسألني عن أي شيء يتعلق بتدريبات الشارع أو حجز المدربين.',
    typeMessage: 'اكتب رسالة...',

    // Auth Page
    signInTitle: 'تسجيل الدخول إلى ستريت فيت',
    createAccountTitle: 'إنشاء حساب جديد',
    fullNameLabel: 'الاسم الكامل',
    emailLabel: 'البريد الإلكتروني',
    passwordLabel: 'كلمة المرور',
    roleLabel: 'أنا...',
    roleClient: 'رياضي / متدرب',
    roleTrainer: 'مدرب محترف',
    roleGym: 'صاحب صالة / ممثل',
    noAccount: 'ليس لديك حساب؟',
    hasAccount: 'لديك حساب بالفعل؟',
    signUpButton: 'إنشاء الحساب',

    // Store Page
    fitStore: 'متجر اللياقة البدنية',
    storeSubtitle: 'تجهز بأفضل الملحقات الرياضية لتدريبات الشارع والوزن الحر.',
    allCategories: 'جميع الفئات',
    equipmentCat: 'معدات وأدوات',
    apparelCat: 'ملابس رياضية',
    accessoriesCat: 'اكسسوارات',
    outOfStock: 'غير متوفر',
    viewDetails: 'عرض التفاصيل',
    cart: 'السلة',
    noProducts: 'لا توجد منتجات.',
    loadingMarket: 'جاري تحميل المتجر...',
    market: 'المتجر',
    marketDesc: 'أفضل المعدات الرياضية للرياضيين المحترفين.',
    checkout: 'إتمام الشراء',
    total: 'الإجمالي',
    inStock: 'متوفر',
    unavailable: 'غير متاح',
    lowStock: 'مخزون منخفض',
    addedToCart: 'تمت الإضافة إلى السلة.',

    // Footer sections
    joinRevolution: 'انضم إلى الثورة.',
    yourEmail: 'عنوان بريدك الإلكتروني',
    subscribe: 'اشترك',
    footerDesc: 'المنصة الأولى التي تربط رياضيي الشارع بالمدربين والصالات في مصر.',
    liveSessions: 'حصص مباشرة 4 مساءً @StreetFitLive',
    marketFooter: 'المتجر',
    pullUpBars: 'بارات العقلة',
    pushUpStands: 'حوامل الضغط',
    apparel: 'ملابس رياضية',
    accessories: 'اكسسوارات',
    hub: 'المركز',
    findCoach: 'ابحث عن مدرب',
    parksAndGyms: 'حدائق وصالات',
    communityHistory: 'تاريخ المجتمع',
    support: 'الدعم',
    connect: 'تواصل معنا',
    privacyPolicy: 'سياسة الخصوصية',
    termsOfService: 'شروط الخدمة',
    copyright: 'حقوق النشر © 2026 ستريت فيت مصر. جميع الحقوق محفوظة.',

    // Chatbot
    streetBot: 'ستريت بوت',
    onlineReady: '● متصل — جاهز دائماً',
    askMe: 'اسألني!',
    poweredBy: 'مدعوم من ستريت فيت AI · اختر خياراً أعلاه',

    // Auth extras
    welcomeBack: 'مرحباً بعودتك',
    joinMovement: 'انضم إلى الحركة',
    scopeLocation: 'النطاق (الموقع)',
    trainerSubPlan: 'خطة اشتراك المدرب',
    normalSubscription: 'اشتراك عادي',
    perMonth: '/ شهر',
    createProfile: 'إنشاء ملفك الشخصي العام',
    acceptBookings: 'قبول حجوزات الحصص',
    manageAvailability: 'إدارة أوقات توافرك',
    trackRevenue: 'تتبع الإيرادات في لوحة التحكم',
    redirectPayment: '* سيتم تحويلك إلى الدفع بعد التسجيل.',
    createAccount: 'إنشاء حساب',
    signUp: 'إنشاء حساب',
    logIn: 'تسجيل الدخول',
    athlete: 'رياضي (مستخدم)',
    trainer: 'مدرب',
    gymOwner: 'صاحب صالة',

    // Trainer Profile extras
    bookSession: 'احجز حصة',
    fitnessCoach: 'مدرب لياقة',
    yearsExperience: 'سنوات الخبرة',
    sessions: 'حصص',
    rating: 'التقييم',
    minSession: 'دقيقة',
    perSession: '/ حصة',
    selected: 'تم الاختيار ✓',
    selectSkillFirst: 'يرجى اختيار مهارة/نوع الحصة أولاً.',
    selectDateTime: 'يرجى اختيار تاريخ ووقت لحصتك.',
    trainerNotFound: 'لم يتم العثور على المدرب',
    failedLoad: 'فشل تحميل ملف المدرب. يرجى التحديث.',
    // Gym Profile
    loadingFacilityData: 'جاري تحميل بيانات الصالة...',
    facilityNotFound: 'لم يتم العثور على الصالة',
    website: 'الموقع الإلكتروني',
    aboutFacility: 'عن الصالة الرياضية',
    noDescription: 'لا يوجد وصف متاح.',
    ourAthletesCoaches: 'رياضيونا / مدربونا',
    noCoachesAffiliated: 'لا يوجد مدربون مرتبطون بهذه الصالة حالياً.',
    bookSessionArrow: 'احجز حصة تدريبية ←',
    facilityReviews: 'تقييمات الصالة',
    noReviewsYet: 'لا توجد تقييمات بعد. كن أول من يقيم هذه الصالة!',
    visitUs: 'قم بزيارتنا',
    status: 'الحالة',
    openNow: 'مفتوح الآن',
    locationLabel: 'الموقع',
    getDirections: 'احصل على الاتجاهات',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => localStorage.getItem('lang') || 'en');

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'ar' : 'en';
    setLanguage(nextLang);
    localStorage.setItem('lang', nextLang);
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  useEffect(() => {
    // Update directionality of the page (RTL for Arabic, LTR for English)
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  return useContext(LanguageContext);
};
