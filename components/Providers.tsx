"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { LANG_KEY, THEME_KEY, translate, type Dict, type DictKey, type Lang } from "@/lib/i18n";
import { findLang } from "@/lib/languages";

type Theme = "light" | "dark";

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: DictKey) => string;
  theme: Theme;
  toggleTheme: () => void;
  loadingLang: boolean;
}

const AppCtx = createContext<Ctx | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [dict, setDict] = useState<Dict | null>(null);
  const [loadingLang, setLoadingLang] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");
  const cache = useRef(new Map<string, Dict>());

  useEffect(() => {
    try {
      // A shared link can carry ?lang=xx; it counts as a manual pick and is remembered.
      const q = new URLSearchParams(window.location.search).get("lang");
      if (q && findLang(q)) localStorage.setItem(LANG_KEY, q);
      const l = localStorage.getItem(LANG_KEY);
      if (l && findLang(l)) setLangState(l);
      else {
        // No manual choice yet: follow the visitor's country (set by middleware), English otherwise.
        const geo = document.cookie.match(/(?:^|; )ks-geo=([^;]+)/)?.[1];
        const g = geo ? decodeURIComponent(geo) : "";
        if (g && findLang(g)) setLangState(g);
      }
    } catch {
      /* storage unavailable */
    }
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(THEME_KEY);
      } catch {
        /* ignore */
      }
      if (stored) return;
      const next: Theme = e.matches ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      setTheme(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Machine-translated dictionaries load on demand and are cached for the session.
  useEffect(() => {
    const entry = findLang(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = entry?.rtl ? "rtl" : "ltr";
    if (lang === "en" || lang === "id") {
      setDict(null);
      return;
    }
    const hit = cache.current.get(lang);
    if (hit) {
      setDict(hit);
      return;
    }
    let alive = true;
    setLoadingLang(true);
    // The boot script in the layout starts this download before hydration; reuse it when it matches.
    const w = window as unknown as { __ksDict?: { lang: string; p: Promise<Dict | null> } };
    const early = w.__ksDict?.lang === lang ? w.__ksDict.p : null;
    if (w.__ksDict) delete w.__ksDict;
    (early ?? fetch(`/i18n/${lang}.json`).then((r) => (r.ok ? (r.json() as Promise<Dict>) : null)))
      .then((d) => {
        if (!alive) return;
        if (d) cache.current.set(lang, d);
        setDict(d);
      })
      .catch(() => alive && setDict(null))
      .finally(() => alive && setLoadingLang(false));
    return () => {
      alive = false;
    };
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      const root = document.documentElement;
      root.classList.add("theme-anim");
      root.classList.toggle("dark", next === "dark");
      window.setTimeout(() => root.classList.remove("theme-anim"), 450);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const t = useCallback((k: DictKey) => translate(lang, k, dict), [lang, dict]);

  return <AppCtx.Provider value={{ lang, setLang, t, theme, toggleTheme, loadingLang }}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp must be used inside Providers");
  return c;
}
