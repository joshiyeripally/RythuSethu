import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, getNestedValue } from '../i18n/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('rythusetu_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('rythusetu_lang', lang);
      document.documentElement.lang = lang === 'te' ? 'te' : 'en';
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'te' : 'en'));
  };

  const t = (key, fallback) => {
    const val = getNestedValue(translations[lang], key);
    if (val !== undefined) return val;
    const enVal = getNestedValue(translations.en, key);
    return enVal !== undefined ? enVal : fallback || key;
  };

  /**
   * Pick localized field from an object: e.g., pick(scheme, 'name') -> scheme.nameTe or scheme.name
   */
  const pick = (obj, field) => {
    if (!obj) return '';
    if (lang === 'te' && obj[`${field}Te`]) return obj[`${field}Te`];
    return obj[field] ?? '';
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
