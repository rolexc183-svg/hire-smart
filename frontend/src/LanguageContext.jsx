import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const LanguageContext = createContext(null)

const translations = {
  en: {
    language: 'English',
    switchLanguage: 'العربية',

    common: {
      dashboard: 'Dashboard',
      notifications: 'Notifications',
      logout: 'Logout',
      systemOnline: 'Workspace ready',
      workspace: 'Workspace',
      smartMatching: 'Smart Matching',
      poweredByAI: 'Powered by intelligent analysis',
      aiWorkspace: 'HIRE SMART · AI WORKSPACE',
    },

    candidate: {
      role: 'Candidate',
      dashboard: 'Dashboard',
      findJobs: 'Find Jobs',
      profile: 'Profile',
      resume: 'Resume',
      applications: 'Applications',
      welcome: 'Discover opportunities that match your potential.',
    },

    recruiter: {
      role: 'Recruiter',
      dashboard: 'Dashboard',
      manageJobs: 'Manage Jobs',
      companyProfile: 'Company Profile',
      welcome: 'Find and manage the right talent faster.',
    },

    admin: {
      role: 'Administrator',
      dashboard: 'Dashboard',
      welcome: 'Monitor users and system access.',
    },
  },

  ar: {
    language: 'العربية',
    switchLanguage: 'EN',

    common: {
      dashboard: 'لوحة التحكم',
      notifications: 'الإشعارات',
      logout: 'تسجيل الخروج',
      systemOnline: 'مساحة العمل جاهزة',
      workspace: 'مساحة العمل',
      smartMatching: 'المطابقة الذكية',
      poweredByAI: 'مدعوم بالتحليل الذكي',
      aiWorkspace: 'HIRE SMART · مساحة العمل الذكية',
    },

    candidate: {
      role: 'مرشح',
      dashboard: 'لوحة التحكم',
      findJobs: 'البحث عن وظائف',
      profile: 'الملف الشخصي',
      resume: 'السيرة الذاتية',
      applications: 'طلباتي',
      welcome: 'اكتشف الفرص التي تتناسب مع إمكانياتك.',
    },

    recruiter: {
      role: 'مسؤول توظيف',
      dashboard: 'لوحة التحكم',
      manageJobs: 'إدارة الوظائف',
      companyProfile: 'ملف الشركة',
      welcome: 'ابحث عن المواهب المناسبة وأدرها بسهولة.',
    },

    admin: {
      role: 'مسؤول النظام',
      dashboard: 'لوحة التحكم',
      welcome: 'راقب المستخدمين وصلاحيات الوصول للنظام.',
    },
  },
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('hire-smart-language') || 'en'
  })

  useEffect(() => {
    localStorage.setItem('hire-smart-language', language)

    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  const toggleLanguage = () => {
    setLanguage(current => (current === 'en' ? 'ar' : 'en'))
  }

  const value = useMemo(() => {
    return {
      language,
      isArabic: language === 'ar',
      t: translations[language],
      setLanguage,
      toggleLanguage,
    }
  }, [language])

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider')
  }

  return context
}