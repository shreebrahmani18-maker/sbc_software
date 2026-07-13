import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LangKey, translate } from "./translations";

type LanguageState = {
  lang: LangKey;
  toggleLang: () => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageState | null>(null);
const STORAGE_KEY = "bc_lang_v1";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<LangKey>("en");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === "en" || saved === "gu") setLang(saved);
    });
  }, []);

  const toggleLang = () => {
    const next: LangKey = lang === "en" ? "gu" : "en";
    setLang(next);
    AsyncStorage.setItem(STORAGE_KEY, next);
  };

  const t = (key: string) => translate(key, lang);

  return <LanguageContext.Provider value={{ lang, toggleLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
