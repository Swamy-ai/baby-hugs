import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LANGS, STRINGS } from "./strings";
import { fillTemplate, localize } from "./site";

export const LANG_KEY = "bh-lang";
const CODES = LANGS.map((l) => l.code);

function readSaved() {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return CODES.includes(v) ? v : null;
  } catch {
    return null;
  }
}

const LangContext = createContext(null);

export function LanguageProvider({ children }) {
  const [saved, setSaved] = useState(readSaved);
  const lang = saved || "en";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((code) => {
    if (!CODES.includes(code)) return;
    try {
      localStorage.setItem(LANG_KEY, code);
    } catch {
      /* private mode: keep it for this visit only */
    }
    setSaved(code);
  }, []);

  const value = useMemo(() => {
    const t = (key, vars) => fillTemplate(STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key, vars || {});
    const pick = (v) => localize(v, lang);
    return { lang, setLang, chosen: Boolean(saved), t, pick };
  }, [lang, saved, setLang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(LangContext);
