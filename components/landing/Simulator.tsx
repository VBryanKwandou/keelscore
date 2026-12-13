"use client";

import { useMemo, useRef, useState } from "react";
import { RUBRIC, classify, computeSaw, type Score } from "@/lib/rubric";
import type { IndicatorId } from "@/lib/types";
import type { DictKey } from "@/lib/i18n";
import sample from "@/data/sample-bonk.json";
import { useApp } from "../Providers";
import { Reveal } from "./Reveal";

type Vals = Record<IndicatorId, Score>;

const BONK = Object.fromEntries(sample.indicators.map((i) => [i.id, i.score as Score])) as Vals;
const BEST = Object.fromEntries(RUBRIC.map((r) => [r.id, 100 as Score])) as Vals;
// A typical token a few days after launch: thin pools, no history, mint still open.
const FRESH: Vals = { D1a: 0, D1b: 50, D1c: 0, D2a: 0, D2b: 100, D2c: 0, D2d: 50, D3a: 100, D3b: 50, D3c: 0 };

const CLASS_COLOR: Record<string, string> = { Healthy: "var(--accent)", Caution: "var(--amber)", Risky: "var(--neg)" };

export function Simulator() {
  const { t } = useApp();
  const [vals, setVals] = useState<Vals>(BONK);
  const [bump, setBump] = useState(0);
  const prevClass = useRef<string>("");

  const scores = RUBRIC.map((r) => vals[r.id]);
  const score = computeSaw(scores);
  const knockout = RUBRIC.some((r) => r.knockout && vals[r.id] === 0);
  const rating = classify(score, knockout);
  const changed = prevClass.current !== "" && prevClass.current !== rating;
  prevClass.current = rating;

  const set = (id: IndicatorId, v: Score) => {
    setVals((p) => ({ ...p, [id]: v }));
    setBump((b) => b + 1);
  };
  const load = (v: Vals) => {
    setVals(v);
    setBump((b) => b + 1);
  };

  // Gauge: 180° arc, needle angle maps 0..100 to -90..90 degrees.
  const angle = -90 + (score / 100) * 180;
  const groups = useMemo(() => {
    const g: { dim: string; items: typeof RUBRIC }[] = [];
    for (const r of RUBRIC) {
      const last = g[g.length - 1];
      if (last && last.dim === r.dimension) last.items.push(r);
      else g.push({ dim: r.dimension, items: [r] });
    }
    return g;
  }, []);

  return (
    <section id="rubric" className="wrap mt-28 md:mt-36 scroll-mt-24">
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="kicker">{t("sim_kicker")}</p>
          <h2 className="display text-3xl md:text-[2.6rem] leading-[1.1] mt-3">{t("sim_title")}</h2>
          <p className="muted mt-5 text-[1.02rem] max-w-md">{t("sim_sub")}</p>

          <div className="panel mt-8 p-6 lg:sticky lg:top-24">
            <svg viewBox="0 0 200 118" className="w-full max-w-[19rem] mx-auto block" aria-hidden>
              <defs>
                <linearGradient id="gauge-g" x1="0" x2="1">
                  <stop offset="0" stopColor="var(--neg)" />
                  <stop offset="0.4" stopColor="var(--neg)" />
                  <stop offset="0.41" stopColor="var(--amber)" />
                  <stop offset="0.69" stopColor="var(--amber)" />
                  <stop offset="0.7" stopColor="var(--accent)" />
                  <stop offset="1" stopColor="var(--accent)" />
                </linearGradient>
              </defs>
              <path d="M16 100 A84 84 0 0 1 184 100" fill="none" stroke="url(#gauge-g)" strokeWidth="12" strokeLinecap="round" opacity=".9" />
              {[0, 40, 70, 100].map((v) => {
                const a = ((-90 + (v / 100) * 180) * Math.PI) / 180;
                return (
                  <text key={v} x={100 + Math.sin(a) * 66} y={104 - Math.cos(a) * 66} textAnchor="middle" style={{ fontSize: 8, fill: "var(--muted)" }} className="num">
                    {v}
                  </text>
                );
              })}
              <g className="gauge-needle" style={{ transform: `rotate(${angle}deg)` }}>
                <path d="M100 100 L97 98 L100 26 L103 98 Z" fill="var(--amber)" />
              </g>
              <circle cx="100" cy="100" r="7" fill="var(--ink)" />
            </svg>
            <div className="text-center mt-1">
              <p className="num display text-5xl" aria-live="polite">
                {score}
              </p>
              <p key={`${rating}-${changed ? bump : 0}`} className={`mt-1 text-lg font-semibold ${changed ? "rating-swap" : ""}`} style={{ color: CLASS_COLOR[rating] }}>
                {t("sim_rating")}: {t(`cls_${rating}` as DictKey)}
              </p>
              <p className={`text-sm mt-1 min-h-[1.25rem] ${knockout ? "neg" : "muted"}`}>{knockout ? t("sim_stop") : ""}</p>
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button type="button" className="btn-ghost" onClick={() => load(BONK)}>
                {t("sim_reset")}
              </button>
              <button type="button" className="btn-ghost" onClick={() => load(BEST)}>
                {t("sim_best")}
              </button>
              <button type="button" className="btn-ghost" onClick={() => load(FRESH)}>
                {t("sim_rug")}
              </button>
            </div>
            <p className="text-xs muted mt-5 text-center">{t("sim_note")}</p>
          </div>
        </Reveal>

        <div className="lg:col-span-7 space-y-6">
          {groups.map((g, gi) => (
            <Reveal key={g.dim} delay={(Math.min(gi, 3) as 0 | 1 | 2 | 3)} className="panel-flat p-5 md:p-6">
              <p className="kicker plain">{g.dim}</p>
              <ul className="mt-3 divide-y" style={{ borderColor: "var(--rule)" }}>
                {g.items.map((r) => {
                  const v = vals[r.id];
                  const stop = r.knockout && v === 0;
                  return (
                    <li key={r.id} className={`py-3 flex flex-col sm:flex-row sm:items-center gap-3 justify-between ${stop ? "shake" : ""}`} style={{ borderColor: "var(--rule)" }}>
                      <div className="min-w-0">
                        <p className="font-medium">
                          <span className="mono text-xs muted me-2">{r.id}</span>
                          {t(`ind_${r.id}` as DictKey)}
                          {r.knockout && <span className="tag ms-2 align-middle">knockout</span>}
                        </p>
                        <p className="text-xs muted mt-1">{r.thresholds.en}</p>
                      </div>
                      <div className="seg shrink-0" role="group" aria-label={r.name}>
                        {([0, 50, 100] as Score[]).map((s) => (
                          <button key={s} type="button" className={`v${s}`} aria-pressed={v === s} onClick={() => set(r.id, s)}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
