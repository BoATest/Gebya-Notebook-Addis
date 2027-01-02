import { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { EN, AM, EN_OVERRIDES, AM_OVERRIDES } from "./dictionaries.js";
import { setCalendarLang } from "../utils/ethiopianCalendar.js";

// WARNING: NATIVE-SPEAKER VERIFICATION REQUIRED
// All Amharic (AM) strings in dictionaries.js were machine-translated and have NOT been
// reviewed by a native Amharic speaker. Before public launch, every string in
// the AM object must be verified and corrected by a native speaker - especially
// financial/business terminology, verb forms, and formal/informal register.
// Do NOT ship to production without completing this review.

export const LangContext = createContext(null);

export function LangProvider({ children }) {
  // Default to Amharic: this app is built for Ethiopian shopkeepers first.
  // Users can toggle to English from the header pill (choice persists via
  // localStorage). Existing users keep their saved preference.
  const [lang, setLang] = useState('am');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('gebya_lang');
      if (stored === 'en' || stored === 'am') {
        setLang(stored);
      }
    } catch {
      // localStorage may be unavailable in SSR or private mode.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.body.dataset.lang = lang;
    // Keep date/time formatting (Ethiopian calendar & clock) in the same
    // language as the UI so English mode never shows Ethiopic month names.
    setCalendarLang(lang);
    try {
      localStorage.setItem('gebya_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLang = () => {
    setLang(prev => {
      const next = prev === 'en' ? 'am' : 'en';
      return next;
    });
  };

  const t = useMemo(() => {
    return lang === 'am' ? { ...AM, ...AM_OVERRIDES } : { ...EN, ...EN_OVERRIDES };
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

// Complete English-leaning dictionary (Amharic fallback for any key not yet
// translated to English). Used to force the platform-admin Command Center to
// render in English regardless of the visitor's saved language preference.
export { ENGLISH_T } from "./dictionaries.js";



