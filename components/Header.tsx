"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "./Providers";
import { LangPicker } from "./LangPicker";
import { LogoMark } from "./Logo";

export function Header() {
  const { t, theme, toggleTheme } = useApp();
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [path]);

  const links: { href: string; label: string }[] = [
    { href: "/analyze", label: t("nav_analyze") },
    { href: "/method", label: t("nav_method") },
    { href: "/proof", label: t("nav_proof") },
    { href: "/verify", label: t("nav_verify") },
    { href: "/watch", label: t("nav_watch") },
  ];
  const isActive = (href: string) => path?.startsWith(href);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="wrap flex items-center justify-between gap-4 h-16">
        <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="Keelscore home">
          <LogoMark size={30} />
          <span className="wordmark text-[1.15rem]">
            Keel<span className="accent">score</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-1 text-sm" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={isActive(l.href) ? "navlink active" : "navlink"}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangPicker />
          <button type="button" className="iconbtn w-9" onClick={toggleTheme} aria-label={t("theme_toggle")} title={t("theme_toggle")}>
            <span className={`theme-icon ${theme === "dark" ? "is-dark" : ""}`} aria-hidden>
              <svg className="sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
              </svg>
              <svg className="moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" />
              </svg>
            </span>
          </button>
          <Link href="/analyze" className="btn btn-sm !hidden sm:!inline-flex">
            {t("analyze")}
          </Link>
          <button type="button" className="iconbtn w-9 md:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {menu && (
        <nav className="md:hidden border-t rule wrap py-3 flex flex-col gap-1 mobile-menu" aria-label="Mobile">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={isActive(l.href) ? "navlink active" : "navlink"}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const { t } = useApp();
  return (
    <footer className="mt-28 border-t rule">
      <div className="wrap grid gap-8 py-12 md:grid-cols-12 text-sm">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <LogoMark size={26} />
            <span className="wordmark text-base">
              Keel<span className="accent">score</span>
            </span>
          </div>
          <p className="muted max-w-sm">{t("footer_line")}</p>
          <p className="muted">{t("not_advice")}</p>
        </div>
        <div className="md:col-span-3 space-y-2">
          <Link href="/analyze" className="block navlink-plain">{t("nav_analyze")}</Link>
          <Link href="/method" className="block navlink-plain">{t("nav_method")}</Link>
          <Link href="/proof" className="block navlink-plain">{t("nav_proof")}</Link>
          <Link href="/verify" className="block navlink-plain">{t("nav_verify")}</Link>
          <Link href="/watch" className="block navlink-plain">{t("nav_watch")}</Link>
        </div>
        <div className="md:col-span-4 space-y-2 md:text-end">
          <Attribution />
          <p className="muted">Solana mainnet RPC · Solana devnet Memo program</p>
          <a className="block navlink-plain" href="https://github.com/VBryanKwandou/keelscore" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

export function Attribution() {
  return (
    <div className="text-sm space-y-1">
      <p className="inline-flex flex-wrap items-center gap-1.5">
        <a
          href="https://www.geckoterminal.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 underline-link"
        >
          <img src="/brand/geckoterminal-symbol.svg" alt="" aria-hidden="true" width={16} height={16} />
          <span>On-chain data provided by GeckoTerminal</span>
        </a>
        <span aria-hidden="true" className="muted">·</span>
        <span>Powered by</span>
        <a
          href="https://www.coingecko.com/en/api"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center"
          aria-label="Powered by CoinGecko API"
        >
          <img
            src="/brand/coingecko-light.png"
            alt="CoinGecko API"
            width={512}
            height={89}
            className="cg-logo-light"
            style={{ height: 18, width: "auto" }}
          />
          <img
            src="/brand/coingecko-dark.png"
            alt="CoinGecko API"
            width={512}
            height={89}
            className="cg-logo-dark"
            style={{ height: 18, width: "auto" }}
          />
        </a>
      </p>
      <p className="muted">On-chain market data powered by CoinGecko API.</p>
    </div>
  );
}
