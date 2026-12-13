"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { DictKey } from "@/lib/i18n";
import { RUBRIC } from "@/lib/rubric";
import { Attribution } from "../Header";
import { useApp } from "../Providers";
import { KeelCard } from "./KeelCard";
import { Pipeline } from "./Pipeline";
import { Reveal } from "./Reveal";
import { Simulator } from "./Simulator";
import { Wallets } from "./Wallets";

export interface ProofPoint {
  date: string;
  n: number;
  rho: number;
  p: number;
}

function SearchForm({ id, autoFocus = false }: { id: string; autoFocus?: boolean }) {
  const { t } = useApp();
  const router = useRouter();
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const s = q.trim();
    if (s) router.push(`/analyze?q=${encodeURIComponent(s)}`);
  };
  return (
    <form onSubmit={submit} className="max-w-xl">
      <label htmlFor={id} className="sr-only">
        {t("input_label")}
      </label>
      <div className="search-shell">
        <div className="search-inner">
          <input
            id={id}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("input_placeholder")}
            autoComplete="off"
            spellCheck={false}
            autoFocus={autoFocus}
            className="mono text-sm"
          />
          <button type="submit" className="btn" disabled={!q.trim()}>
            {t("analyze")}
          </button>
        </div>
      </div>
    </form>
  );
}

function HeroTitle({ text }: { text: string }) {
  const words = text.split(/(\s+)/).filter((w) => w.length > 0);
  let n = 0;
  return (
    <h1 className="hero-title display text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[4.6rem]">
      {words.map((w, i) => {
        if (/^\s+$/.test(w)) return <span key={i}>{w}</span>;
        const delay = 120 + n++ * 90;
        const em = /keel|lunas/i.test(w);
        return (
          <span key={i} className="word" style={{ animationDelay: `${delay}ms` }}>
            {em ? <em>{w}</em> : w}
          </span>
        );
      })}
    </h1>
  );
}

function Sea() {
  // Two layered waves; the path repeats every 200px so the CSS loop is seamless.
  const wave = (amp: number, y: number) => {
    let d = `M -200 ${y}`;
    for (let x = -200; x < 2400; x += 200) d += ` q 50 ${-amp} 100 0 t 100 0`;
    return `${d} V 200 H -200 Z`;
  };
  return (
    <svg className="hero-sea" viewBox="0 0 2200 200" preserveAspectRatio="none" aria-hidden>
      <path className="wave-path slow" d={wave(14, 92)} fill="var(--accent-soft)" />
      <path className="wave-path" d={wave(10, 118)} fill="var(--accent-soft)" />
      <path className="wave-path" d={wave(6, 150)} fill="var(--bg-2)" opacity="0.9" />
    </svg>
  );
}

function ProofBars({ points }: { points: ProofPoint[] }) {
  const { t } = useApp();
  const max = 0.5;
  return (
    <div className="panel p-6 md:p-8">
      <div className="grid gap-5 text-sm">
        {points.map((p, i) => {
          const w = Math.min(1, Math.abs(p.rho) / max) * 50;
          const sig = p.p < 0.05;
          return (
            <Reveal key={p.date} delay={((i % 3) + 1) as 1 | 2 | 3} className="grid grid-cols-[5.5rem_1fr] sm:grid-cols-[6.5rem_1fr_auto] items-center gap-x-4 gap-y-1">
              <span className="mono text-xs muted">{p.date}</span>
              <span className="proof-track" aria-hidden>
                <span className="proof-zero" />
                <span
                  className={`proof-bar ${sig ? "is-sig" : ""} ${p.rho >= 0 ? "is-pos" : ""}`}
                  style={p.rho < 0 ? { right: "50%", width: `${w}%` } : { left: "50%", width: `${w}%` }}
                />
              </span>
              <span className="mono text-xs sm:text-end whitespace-nowrap col-start-2 sm:col-start-auto">
                <span className={sig ? "neg" : ""}>{p.rho.toFixed(2)}</span>
                <span className="muted">
                  {" "}
                  · p {p.p < 0.001 ? "<0.001" : p.p.toFixed(3)} · {p.n} {t("proofc_n")}
                </span>
              </span>
            </Reveal>
          );
        })}
      </div>
      <div className="mt-6 flex justify-between text-xs muted mono">
        <span>−0.5</span>
        <span>{t("proofc_rho")} 0</span>
        <span>+0.5</span>
      </div>
    </div>
  );
}

export function Landing({ proof }: { proof: ProofPoint[] }) {
  const { t } = useApp();
  const router = useRouter();
  const [fresh, setFresh] = useState<{ mint: string; name: string } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/example")
      .then((r) => (r.ok ? r.json() : null))
      .then((j: unknown) => {
        const o = j as { mint?: unknown; name?: unknown } | null;
        if (alive && o && typeof o.mint === "string" && o.mint) {
          setFresh({ mint: o.mint, name: typeof o.name === "string" ? o.name : o.mint });
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const go = (q: string) => router.push(`/analyze?q=${encodeURIComponent(q)}`);
  const strip = RUBRIC.map((r) => ({ id: r.id, label: t(`ind_${r.id}` as DictKey) }));
  const faqs: [DictKey, DictKey][] = [
    ["faq_q1", "faq_a1"],
    ["faq_q2", "faq_a2"],
    ["faq_q3", "faq_a3"],
    ["faq_q4", "faq_a4"],
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="hero-bg" aria-hidden>
          <div className="hero-grid" />
          <Sea />
        </div>
        <div className="wrap relative z-10 grid items-center gap-12 pb-28 pt-14 md:pt-20 lg:grid-cols-12 lg:gap-8 lg:pb-36">
          <div className="lg:col-span-7">
            <p className="kicker hero-kicker">{t("hero_kicker2")}</p>
            <div className="mt-5">
              <HeroTitle text={t("hero_title2")} />
            </div>
            <p className="mt-6 max-w-xl text-lg muted hero-fade" style={{ animationDelay: "700ms" }}>
              {t("hero_sub2")}
            </p>
            <div className="mt-8 hero-fade" style={{ animationDelay: "850ms" }}>
              <SearchForm id="q-hero" />
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="muted me-1">{t("examples")}:</span>
                <button type="button" className="btn-ghost btn-sm mono" onClick={() => go("bonk")}>
                  bonk
                </button>
                <button type="button" className="btn-ghost btn-sm mono" onClick={() => go("jupiter-exchange-solana")}>
                  jupiter-exchange-solana
                </button>
                {fresh && (
                  <button type="button" className="btn-ghost btn-sm" onClick={() => go(fresh.mint)} title={fresh.mint}>
                    {t("example_fresh")}: {fresh.name}
                  </button>
                )}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link href="/method" className="underline-link text-sm">
                  {t("hero_cta2")}
                </Link>
                <Attribution />
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 hero-fade" style={{ animationDelay: "500ms" }}>
            <KeelCard />
          </div>
        </div>
      </section>

      {/* What every report reads */}
      <section className="border-y rule band">
        <div className="wrap py-5 flex items-center gap-6">
          <p className="kicker plain shrink-0 hidden md:block">{t("strip_label")}</p>
          <div className="marquee flex-1">
            <div className="marquee-track">
              {[...strip, ...strip].map((s, i) => (
                <span key={i} className="whitespace-nowrap text-sm">
                  <span className="mono text-xs accent me-2">{s.id}</span>
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline */}
      <section className="wrap pt-24 md:pt-32">
        <Reveal>
          <p className="kicker">{t("pipe_kicker")}</p>
          <h2 className="display mt-3 text-4xl md:text-5xl max-w-3xl">{t("pipe_title")}</h2>
        </Reveal>
        <Reveal delay={1} className="mt-10">
          <Pipeline />
        </Reveal>
      </section>

      {/* Simulator */}
      <section id="rubric" className="wrap pt-24 md:pt-32">
        <Simulator />
      </section>

      {/* Proof */}
      <section className="wrap pt-24 md:pt-32 grid gap-10 lg:grid-cols-12 items-start">
        <Reveal className="lg:col-span-5">
          <p className="kicker">{t("proofc_kicker")}</p>
          <h2 className="display mt-3 text-3xl md:text-4xl">{t("proofc_title")}</h2>
          <p className="mt-5 muted text-lg">{t("proofc_body")}</p>
          <Link href="/proof" className="mt-6 inline-block underline-link">
            {t("proofc_link")}
          </Link>
        </Reveal>
        <Reveal delay={1} className="lg:col-span-7">
          <ProofBars points={proof} />
        </Reveal>
      </section>

      {/* Record + wallets */}
      <section className="wrap pt-24 md:pt-32 grid gap-10 lg:grid-cols-12 items-start">
        <Reveal className="lg:col-span-5">
          <p className="kicker">{t("rec_kicker")}</p>
          <h2 className="display mt-3 text-3xl md:text-4xl">{t("rec_title")}</h2>
          <p className="mt-5 muted text-lg">{t("rec_body")}</p>
          <Link href="/verify" className="mt-6 inline-block underline-link">
            {t("nav_verify")}
          </Link>
        </Reveal>
        <div className="lg:col-span-7">
          <Wallets />
        </div>
      </section>

      {/* FAQ */}
      <section className="wrap pt-24 md:pt-32 grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="kicker">{t("faq_kicker")}</p>
        </Reveal>
        <Reveal delay={1} className="lg:col-span-8 border-t rule">
          {faqs.map(([q, a]) => (
            <details key={q} className="faq">
              <summary>
                <span className="text-lg">{t(q)}</span>
                <span className="plus mono text-xl accent" aria-hidden>
                  +
                </span>
              </summary>
              <p className="pb-5 muted max-w-2xl">{t(a)}</p>
            </details>
          ))}
        </Reveal>
      </section>

      {/* Closing call to action */}
      <section className="wrap pt-24 md:pt-32">
        <Reveal className="cta-band panel overflow-hidden p-8 md:p-14 grid gap-8 lg:grid-cols-12 items-end">
          <div className="lg:col-span-6">
            <h2 className="display text-4xl md:text-5xl">{t("cta_title")}</h2>
            <p className="mt-3 muted text-lg">{t("cta_sub")}</p>
          </div>
          <div className="lg:col-span-6">
            <SearchForm id="q-cta" />
          </div>
        </Reveal>
      </section>
    </>
  );
}
