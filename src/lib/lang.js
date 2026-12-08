// Central language utility — the application is English-only.

export function getLang() {
  return 'en';
}

export function setLang() {
  // no-op: English is the only supported language
}

const translations = {
  en: {
    // Auth Layout
    'auth.subtitle': "Malaysia's Smart Pineapple Platform",

    // Login
    'login.title': 'Log In',
    'login.email': 'Email',
    'login.emailPlaceholder': 'name@example.com',
    'login.password': 'Password',
    'login.forgotPassword': 'Forgot password?',
    'login.submit': 'Log In',
    'login.loading': 'Logging in...',
    'login.noAccount': "Don't have an account?",
    'login.register': 'Register Now',
    'login.error': 'Invalid email or password',
    'login.f1title': 'Secure & Trusted',
    'login.f1desc': 'Your farm data is protected with enterprise-grade security',
    'login.f2title': 'Full Transparency',
    'login.f2desc': 'Track every batch from farm to buyer with QR codes',
    'login.f3title': 'Real-time Analytics',
    'login.f3desc': 'Monitor market prices and your farm performance',

    // Registration
    'register.farmer': 'Farmer',
    'register.buyer': 'Buyer',

    // Onboarding
    'onboarding.subtitle': "Let's get you started",
    'onboarding.step1title': 'I am a...',
    'onboarding.step1desc': 'Choose your role to personalise your experience',
    'onboarding.farmer': 'Farmer',
    'onboarding.farmerDesc': 'Manage farms & batches',
    'onboarding.buyer': 'Buyer',
    'onboarding.buyerDesc': 'Browse verified batches',
    'onboarding.step2title': 'Your details',
    'onboarding.step2desc': 'Tell us a bit more about yourself',
    'onboarding.phone': 'Phone number',
    'onboarding.phonePlaceholder': '+60 12-345 6789',
    'onboarding.farmName': 'Farm name',
    'onboarding.farmPlaceholder': 'Barkath Pineapple Farm',
    'onboarding.companyName': 'Company name',
    'onboarding.companyPlaceholder': 'Business Name Sdn. Bhd.',
    'onboarding.getStarted': 'Get Started',
    'onboarding.setting': 'Setting up...',

    // Farmer Dashboard
    'dashboard.greeting.morning': 'Good Morning',
    'dashboard.greeting.afternoon': 'Good Afternoon',
    'dashboard.greeting.evening': 'Good Evening',
    'dashboard.stat.farms': 'Plots',
    'dashboard.stat.activeBatches': 'Active Batches',
    'dashboard.stat.weight': 'Weight (kg)',
    'dashboard.stat.revenue': 'Revenue (RM)',
    'dashboard.modules': 'Farmer Modules',
    'dashboard.viewAll': 'View all',

    // Farmer modules
    'mod.harvest': 'Harvest', 'mod.harvestDesc': 'Record & analyse harvests',
    'mod.calendar': 'Harvest Calendar', 'mod.calendarDesc': 'Planting & harvest schedule',
    'mod.fertilizer': 'Fertilizer', 'mod.fertilizerDesc': 'Calculate inputs & log usage',
    'mod.analytics': 'Analytics', 'mod.analyticsDesc': 'Charts & performance data',
    'mod.qrCodes': 'QR Codes', 'mod.qrCodesDesc': 'Generate & share QR codes',

    'chart.title': 'Market Price Trends',
    'chart.subtitle': 'Last 6 months · RM/kg',
    'chart.hint': 'Tap a variety to show/hide',
  },
};

export function t(key) {
  return translations.en[key] || key;
}