import { createContext, useContext, useEffect, useState } from "react";
import { translations, Language, TranslationKey } from "./translations";

type LanguageProviderProps = {
  children: React.ReactNode;
  defaultLanguage?: Language;
  storageKey?: string;
};

type LanguageProviderState = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
  translateNumber: (num: number | string) => string;
};

const initialState: LanguageProviderState = {
  language: "ar",
  setLanguage: () => null,
  t: (key) => key,
  translateNumber: (num) => String(num),
};

const LanguageProviderContext = createContext<LanguageProviderState>(initialState);

export function LanguageProvider({
  children,
  defaultLanguage = "ar",
  storageKey = "app-language",
  ...props
}: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>(
    () => (localStorage.getItem(storageKey) as Language) || defaultLanguage
  );

  useEffect(() => {
    const root = window.document.documentElement;
    const isArabic = language === "ar";
    
    root.lang = language;
    root.dir = isArabic ? "rtl" : "ltr";
    
    localStorage.setItem(storageKey, language);
  }, [language, storageKey]);

  const t = (key: TranslationKey): string => {
    return translations[language][key] || key;
  };

  const translateNumber = (num: number | string): string => {
    const numStr = String(num);
    if (language === "ar") {
      const arabicNumerals: Record<string, string> = {
        '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤',
        '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩'
      };
      return numStr.replace(/[0-9]/g, (digit) => arabicNumerals[digit] || digit);
    }
    return numStr;
  };

  const value = {
    language,
    setLanguage,
    t,
    translateNumber,
  };

  return (
    <LanguageProviderContext.Provider {...props} value={value}>
      {children}
    </LanguageProviderContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageProviderContext);

  if (context === undefined)
    throw new Error("useLanguage must be used within a LanguageProvider");

  return context;
};
