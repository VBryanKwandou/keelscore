"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import sample from "@/data/sample-bonk.json";
import type { DictKey } from "@/lib/i18n";
import { useApp } from "../Providers";

const R = 52;
const C = 2 * Math.PI * R;

/** Sample report card with pointer-driven 3D tilt, an animated score ring and staggered indicator bars. */
export function KeelCard() {
  const { t } = useApp();
  const card = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const score = sample.score ?? 0;

  useEffect(() => {
    const id = window.setTimeout(() => setShown(true), 450);
    return () => window.clearTimeout(id);
  }, []);

  // Count the score up in step with the ring.
  useEffect(() => {
    if (!shown) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 1400);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(score * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, score]);

  const onMove = (e: React.PointerEvent) => {
    const el = card.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transform = `rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 12}deg)`;
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = card.current;
    if (el) el.style.transform = "rotateY(-8deg) rotateX(6deg)";
  };

  const date = new Date(sample.asOf).toISOString().slice(0, 10);

  return (
    <div className="tilt-stage w-full max-w-[30rem] mx-auto" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={card} className="tilt-card panel relative p-6 md:p-7" style={{ transform: "rotateY(-8deg) rotateX(6deg)" }}>
        <div className="tilt-glare" />
        <div className="flex items-start justify-between gap-4 layer-1">
          <div className="flex items-center gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sample.coin.image} alt="" width={40} height={40} className="rounded-full shrink-0" />
            <div className="min-w-0">
              <p className="text-xs muted">{t("card_label")}</p>
              <p className="font-semibold truncate">
                {sample.coin.name} <span className="muted font-normal mono text-sm">{sample.coin.symbol}</span>
              </p>
            </div>
          </div>
          <span className="tag num">{date}</span>
        </div>

        <div className="mt-6 flex items-center gap-6 layer-2">
          <svg width="128" height="128" viewBox="0 0 128 128" className="shrink-0" aria-hidden>
            <circle cx="64" cy="64" r={R} className="ring-track" strokeWidth="9" fill="none" />
            <circle
              cx="64"
              cy="64"
              r={R}
              className="ring-value"
              strokeWidth="9"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={shown ? C * (1 - score / 100) : C}
              transform="rotate(-90 64 64)"
            />
            <text x="64" y="62" textAnchor="middle" className="num" style={{ fontSize: 34, fontWeight: 600, fill: "var(--ink)", fontFamily: "var(--font-display)" }}>
              {count}
            </text>
            <text x="64" y="82" textAnchor="middle" style={{ fontSize: 11, fill: "var(--muted)" }}>
              / 100
            </text>
          </svg>
          <div className="min-w-0">
            <p className="text-xs muted">{t("outlook")}</p>
            <p className="display text-3xl mt-0.5">{t(`cls_${sample.outlook}` as DictKey)}</p>
            <ul className="mt-3 space-y-1 text-sm">
              <li className="flex items-center gap-2">
                <Check /> {t("card_mint_off")}
              </li>
              <li className="flex items-center gap-2">
                <Check /> {t("card_freeze_off")}
              </li>
            </ul>
          </div>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-2.5 layer-1">
          {sample.indicators.map((ind, i) => (
            <li key={ind.id}>
              <div className="flex justify-between gap-2 text-[0.72rem]">
                <span className="muted truncate">{t(`ind_${ind.id}` as DictKey)}</span>
                <span className="num mono">{ind.score}</span>
              </div>
              <div className="ibar mt-1">
                <span
                  className={ind.score === 100 ? "" : ind.score === 50 ? "s50" : "s0"}
                  style={{ transform: shown ? `scaleX(${Math.max(0.04, ind.score / 100)})` : undefined, transitionDelay: `${0.25 + i * 0.07}s` }}
                />
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 pt-4 border-t rule flex items-center justify-between gap-3 text-xs layer-1">
          <span className="mono muted truncate" title={sample.hash}>
            sha256 {sample.hash.slice(0, 10)}…{sample.hash.slice(-6)}
          </span>
          <Link href="/analyze?q=bonk" className="underline-link accent whitespace-nowrap">
            {t("card_open")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function Check() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}
