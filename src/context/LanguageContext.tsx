import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'en' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_KEY = '@library_app_language';

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
      if (savedLanguage === 'hi' || savedLanguage === 'en') {
        setLanguageState(savedLanguage);
      }
    } catch (error) {
      console.error('Error loading language:', error);
    }
  };

  const setLanguage = async (lang: Language) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_KEY, lang);
      setLanguageState(lang);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translations
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Home Screen
    welcomeBack: 'Welcome back,',
    totalUsers: 'Total Students',
    activePlans: 'Active Plans',
    availableSeats: 'Available Seats',
    totalPayments: 'Total Payments',
    quickActions: 'Quick Actions',
    manageUsers: 'Manage Students',
    manageUsersDesc: 'View and manage library students',
    managePlans: 'Manage Plans',
    managePlansDesc: 'Configure seat plans and pricing',
    processPayments: 'Payments',
    processPaymentsDesc: 'Handle payments and generate invoices',
    viewInvoices: 'View Invoices',
    viewInvoicesDesc: 'View and manage invoices',
    
    // Settings/Language
    selectLanguage: 'Select Language',
    english: 'English',
    hindi: 'हिंदी (Hindi)',
    languageSettings: 'Language Settings',
    cancel: 'Cancel',
    
    // Common
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    back: 'Back',
    confirm: 'Confirm',
    search: 'Search',
  },
  hi: {
    // Home Screen
    welcomeBack: 'वापसी पर स्वागत है,',
    totalUsers: 'कुल छात्र',
    activePlans: 'सक्रिय योजनाएं',
    availableSeats: 'उपलब्ध सीटें',
    totalPayments: 'कुल भुगतान',
    quickActions: 'त्वरित क्रियाएं',
    manageUsers: 'छात्र प्रबंधित करें',
    manageUsersDesc: 'पुस्तकालय छात्रों को देखें और प्रबंधित करें',
    managePlans: 'योजनाओं का प्रबंधन करें',
    managePlansDesc: 'सीट योजनाएं और मूल्य निर्धारण कॉन्फ़िगर करें',
    processPayments: 'भुगतान',
    processPaymentsDesc: 'भुगतान संभालें और चालान बनाएं',
    viewInvoices: 'चालान देखें',
    viewInvoicesDesc: 'चालान देखें और प्रबंधित करें',
    
    // Settings/Language
    selectLanguage: 'भाषा चुनें',
    english: 'English',
    hindi: 'हिंदी (Hindi)',
    languageSettings: 'भाषा सेटिंग्स',
    cancel: 'रद्द करें',
    
    // Common
    loading: 'लोड हो रहा है...',
    error: 'त्रुटि',
    success: 'सफलता',
    save: 'सहेजें',
    delete: 'हटाएं',
    edit: 'संपादित करें',
    add: 'जोड़ें',
    back: 'वापस',
    confirm: 'पुष्टि करें',
    search: 'खोजें',
  },
};
