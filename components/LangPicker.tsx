"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { HAND_WRITTEN, LANGUAGES, findLang } from "@/lib/languages";
import { useApp } from "./Providers";

export function LangPicker() {
  const { lang, setLang, t, loadingLang } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const current = findLang(lang) ?? LANGUAGES[0];

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return LANGUAGES;
    return LANGUAGES.filter((l) => l.name.toLowerCase().includes(s) || l.native.toLowerCase().includes(s) || l.code.toLowerCase().startsWith(s));
  }, [q]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.setTimeout(() => input.current?.focus(), 30);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  useEffect(() => setCursor(0), [q]);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${cursor}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const choose = (code: string) => {
    setLang(code);
    setOpen(false);
    setQ("");
  };

  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        className="iconbtn gap-2 px-3"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("lang_label")}
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z" />
        </svg>
        <span className="text-sm max-w-[9rem] truncate">{current.native}</span>
        {loadingLang && <span className="spinner" aria-hidden />}
      </button>
      {open && (
        <div className="popover absolute end-0 mt-2 w-[19rem] z-50" role="dialog" aria-label={t("lang_label")}>
          <div className="p-2 border-b rule">
            <input
              ref={input}
              className="field py-2 text-sm"
              placeholder={`${t("lang_search")} (${LANGUAGES.length})`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setCursor((c) => Math.min(items.length - 1, c + 1));
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setCursor((c) => Math.max(0, c - 1));
                }
                if (e.key === "Enter" && items[cursor]) choose(items[cursor].code);
              }}
            />
          </div>
          <ul ref={list} role="listbox" className="max-h-80 overflow-y-auto py-1">
            {items.map((l, i) => (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={l.code === lang}
                  data-i={i}
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => choose(l.code)}
                  className={`langrow ${i === cursor ? "is-cursor" : ""} ${l.code === lang ? "is-current" : ""}`}
                >
                  <span className="truncate" dir={l.rtl ? "rtl" : "ltr"}>{l.native}</span>
                  <span className="text-xs muted truncate">
                    {l.name}
                    {!HAND_WRITTEN.has(l.code) ? ` · ${t("lang_machine")}` : ""}
                  </span>
                </button>
              </li>
            ))}
            {!items.length && <li className="px-3 py-3 text-sm muted">-</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
