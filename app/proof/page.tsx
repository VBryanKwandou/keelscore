"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/Providers";
import { Attribution } from "@/components/Header";

interface Tercile {
  n: number;
  scoreRange: [number, number];
  meanForwardReturn: number;
  medianForwardReturn: number;
  shareWithPositiveForwardReturn: number;
}
interface Block {
  spearman: { rho: number; pValue: number };
  terciles: Record<"low" | "mid" | "high", Tercile>;
}
interface ResultRow {
  formationDate: string;
  label: string;
  forwardEndDate: string;
  n: number;
  rubricSubScore: Block;
  benchmarkMomentum30d?: Block;
  allCoinsMeanForwardReturn?: number;
  allCoinsMedianForwardReturn?: number;
}
interface Backtest {
  generatedAt?: string;
  method?: string;
  universe?: { definition?: string; listed?: number; outOfScope?: number; inUniverse?: number };
  thresholdsSource?: string;
  results?: ResultRow[];
  limitations?: string[];
  robustness?: { note?: string; results?: ResultRow[] };
  exploratory?: {
    label?: string;
    question?: string;
    definitions?: Record<string, string>;
    results?: ExplRow[];
  };
}
interface DdTercile {
  n: number;
  meanMaxDrawdown90d: number;
  medianMaxDrawdown90d: number;
  collapseRate70: number;
}
interface DdBlock {
  spearmanVsMaxDrawdown?: { rho: number; pValue: number };
  terciles?: Record<"low" | "mid" | "high", DdTercile>;
}
interface ExplRow {
  formationDate: string;
  label: string;
  n: number;
  allCoinsCollapseRate70?: number;
  rubricSubScore?: DdBlock;
  benchmarkMomentum30d?: DdBlock;
}

type St = { s: "loading" } | { s: "missing" } | { s: "error"; msg: string } | { s: "ok"; data: Backtest };

const pct = (x: number | undefined) => (typeof x === "number" ? `${(x * 100).toFixed(1)}%` : "n/a");
const fx = (x: number | undefined, d = 4) => (typeof x === "number" ? x.toFixed(d) : "n/a");

function TercileTable({ b, rangeAsPct }: { b: Block; rangeAsPct?: boolean }) {
  const rows: ["low" | "mid" | "high", string][] = [
    ["low", "Low"],
    ["mid", "Mid"],
    ["high", "High"],
  ];
  return (
    <div className="scrollx">
      <table className="data min-w-[34rem] num">
        <thead>
          <tr>
            <th>Tercile</th>
            <th className="text-right">N</th>
            <th>Range</th>
            <th className="text-right">Mean fwd</th>
            <th className="text-right">Median fwd</th>
            <th className="text-right">Hit rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, label]) => {
            const r = b.terciles?.[k];
            if (!r) return null;
            const range = rangeAsPct
              ? `${pct(r.scoreRange[0])} to ${pct(r.scoreRange[1])}`
              : `${r.scoreRange[0]} to ${r.scoreRange[1]}`;
            return (
              <tr key={k}>
                <td>{label}</td>
                <td className="text-right">{r.n}</td>
                <td>{range}</td>
                <td className="text-right">{pct(r.meanForwardReturn)}</td>
                <td className="text-right">{pct(r.medianForwardReturn)}</td>
                <td className="text-right">{pct(r.shareWithPositiveForwardReturn)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// The limits stand next to the numbers, not only in the README.
function KeyFacts({ d }: { d: Backtest }) {
  const rows = d.results || [];
  if (!rows.length) return null;
  return (
    <div className="mt-6 border-l-4 rule pl-4 max-w-3xl space-y-3 text-sm">
      <p>
        Only 3 of the 10 checks (D1b, D3a, D3c) can be computed from past CoinGecko data. The other 7 (D1a, D1c, D2a, D2b,
        D2c, D2d, D3b) cannot be tested on the past, so the backtest covers a sub-score, not the full rating.
      </p>
      {rows.map((r) => {
        const dist = (r.rubricSubScore as Block & { scoreDistribution?: Record<string, number> }).scoreDistribution || {};
        const top = Object.entries(dist).sort((a, b) => b[1] - a[1])[0];
        const tr = r.rubricSubScore.terciles;
        return (
          <p key={r.formationDate} className="num">
            {r.formationDate}: n {r.n}, Spearman rho {r.rubricSubScore.spearman.rho.toFixed(2)}, p{" "}
            {r.rubricSubScore.spearman.pValue.toFixed(3)}. Tercile score ranges: low {tr.low.scoreRange.join("–")}, mid{" "}
            {tr.mid.scoreRange.join("–")}, high {tr.high.scoreRange.join("–")}.
            {top ? ` ${top[1]} of ${r.n} coins share the sub-score ${top[0]}, so the sub-score barely separates coins.` : ""}
          </p>
        );
      })}
    </div>
  );
}

export default function ProofPage() {
  const { t } = useApp();
  const [st, setSt] = useState<St>({ s: "loading" });

  useEffect(() => {
    fetch("/api/backtest")
      .then(async (r) => {
        if (r.status === 404) return setSt({ s: "missing" });
        if (!r.ok) return setSt({ s: "error", msg: `HTTP ${r.status}` });
        setSt({ s: "ok", data: (await r.json()) as Backtest });
      })
      .catch((e: unknown) => setSt({ s: "error", msg: e instanceof Error ? e.message : String(e) }));
  }, []);

  return (
    <div className="wrap py-12 md:py-16">
      <p className="kicker">{t("nav_proof")}</p>
      <h1 className="serif text-4xl md:text-5xl mt-3 tracking-tight max-w-3xl">{t("proof_first")}</h1>
      <p className="mt-3 text-lg">{t("proof_title")}</p>
      {st.s === "ok" && <KeyFacts d={st.data} />}
      <p className="mt-4 max-w-2xl muted">{t("proof_sub")}</p>
      <div className="mt-4">
        <Attribution />
      </div>

      {st.s === "loading" && <p className="mt-10 muted">...</p>}
      {st.s === "missing" && <p className="mt-10">{t("proof_missing")}</p>}
      {st.s === "error" && <p className="mt-10 neg mono text-sm">{st.msg}</p>}
      {st.s === "ok" && <Body d={st.data} />}
    </div>
  );
}

function Body({ d }: { d: Backtest }) {
  const { t } = useApp();
  return (
    <div>
      {d.generatedAt && (
        <p className="mt-6 text-sm muted num">
          {d.generatedAt.replace("T", " ").slice(0, 16)} UTC
        </p>
      )}

      <section className="border-t rule pt-6 mt-10">
        <h2 className="kicker mb-4">{t("proof_headline")}</h2>
        <p className="max-w-3xl text-lg">{t("proof_negative")}</p>
        <div className="scrollx mt-6">
          <table className="data min-w-[30rem] num max-w-2xl">
            <thead>
              <tr>
                <th>Date</th>
                <th>T</th>
                <th className="text-right">N</th>
                <th className="text-right">Spearman rho</th>
                <th className="text-right">p</th>
              </tr>
            </thead>
            <tbody>
              {(d.results ?? []).map((r) => (
                <tr key={r.label}>
                  <td>{r.label}</td>
                  <td>{r.formationDate}</td>
                  <td className="text-right">{r.n}</td>
                  <td className="text-right font-medium">{fx(r.rubricSubScore?.spearman?.rho)}</td>
                  <td className="text-right">{fx(r.rubricSubScore?.spearman?.pValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {d.robustness?.results && d.robustness.results.length > 0 && (
        <section className="border-t rule pt-6 mt-12">
          <h2 className="kicker mb-4">{t("proof_robust")}</h2>
          {d.robustness.note && <p className="max-w-3xl text-sm muted mb-4">{d.robustness.note}</p>}
          <div className="scrollx">
            <table className="data min-w-[40rem] num">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>T</th>
                  <th className="text-right">N</th>
                  <th className="text-right">Rubric rho</th>
                  <th className="text-right">p</th>
                  <th className="text-right">Momentum rho</th>
                  <th className="text-right">p</th>
                  <th className="text-right">Median fwd (all)</th>
                </tr>
              </thead>
              <tbody>
                {d.robustness.results.map((r) => (
                  <tr key={r.label}>
                    <td>{r.label}</td>
                    <td>{r.formationDate}</td>
                    <td className="text-right">{r.n}</td>
                    <td className="text-right font-medium">{fx(r.rubricSubScore?.spearman?.rho)}</td>
                    <td className="text-right">{fx(r.rubricSubScore?.spearman?.pValue)}</td>
                    <td className="text-right">{fx(r.benchmarkMomentum30d?.spearman?.rho)}</td>
                    <td className="text-right">{fx(r.benchmarkMomentum30d?.spearman?.pValue)}</td>
                    <td className="text-right">{pct(r.allCoinsMedianForwardReturn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {d.exploratory && (
        <section className="border-t rule pt-6 mt-12">
          <h2 className="kicker mb-2">{t("proof_expl")}</h2>
          {d.exploratory.label && <p className="font-medium max-w-3xl neu">{d.exploratory.label}</p>}
          {d.exploratory.question && (
            <p className="mt-3 max-w-3xl">
              <span className="muted">{t("proof_expl_q")}: </span>
              {d.exploratory.question}
            </p>
          )}
          {d.exploratory.definitions && (
            <dl className="mt-4 grid gap-y-2 gap-x-6 text-sm md:grid-cols-[12rem_1fr] max-w-4xl">
              {Object.entries(d.exploratory.definitions).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="mono muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="scrollx mt-6">
            <table className="data min-w-[44rem] num">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>T</th>
                  <th className="text-right">N</th>
                  <th className="text-right">Rubric rho vs drawdown</th>
                  <th className="text-right">p</th>
                  <th className="text-right">Momentum rho</th>
                  <th className="text-right">p</th>
                  <th className="text-right">Collapse rate (all)</th>
                </tr>
              </thead>
              <tbody>
                {(d.exploratory.results ?? []).map((r) => (
                  <tr key={r.label}>
                    <td>{r.label}</td>
                    <td>{r.formationDate}</td>
                    <td className="text-right">{r.n}</td>
                    <td className="text-right font-medium">{fx(r.rubricSubScore?.spearmanVsMaxDrawdown?.rho)}</td>
                    <td className="text-right">{fx(r.rubricSubScore?.spearmanVsMaxDrawdown?.pValue)}</td>
                    <td className="text-right">{fx(r.benchmarkMomentum30d?.spearmanVsMaxDrawdown?.rho)}</td>
                    <td className="text-right">{fx(r.benchmarkMomentum30d?.spearmanVsMaxDrawdown?.pValue)}</td>
                    <td className="text-right">{pct(r.allCoinsCollapseRate70)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="border-t rule pt-6 mt-12">
        <h2 className="kicker mb-4">{t("proof_results")}</h2>
        <div className="grid gap-12">
          {(d.results ?? []).map((r) => (
            <article key={r.label}>
              <h3 className="serif text-2xl">
                {r.label} <span className="muted text-base num">({r.formationDate} to {r.forwardEndDate})</span>
              </h3>
              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 num">
                <div>
                  <dt className="text-xs muted">N</dt>
                  <dd className="text-2xl">{r.n}</dd>
                </div>
                <div>
                  <dt className="text-xs muted">Spearman rho</dt>
                  <dd className="text-2xl">{fx(r.rubricSubScore?.spearman?.rho)}</dd>
                </div>
                <div>
                  <dt className="text-xs muted">p (permutation)</dt>
                  <dd className="text-2xl">{fx(r.rubricSubScore?.spearman?.pValue)}</dd>
                </div>
                <div>
                  <dt className="text-xs muted">All coins median fwd</dt>
                  <dd className="text-2xl">{pct(r.allCoinsMedianForwardReturn)}</dd>
                </div>
              </dl>
              <h4 className="mt-6 mb-2 text-sm muted">{t("proof_terciles")}: rubric sub-score</h4>
              {r.rubricSubScore && <TercileTable b={r.rubricSubScore} />}
              {r.benchmarkMomentum30d && (
                <>
                  <h4 className="mt-6 mb-2 text-sm muted">
                    Benchmark: 30-day momentum alone (rho {fx(r.benchmarkMomentum30d.spearman?.rho)}, p{" "}
                    {fx(r.benchmarkMomentum30d.spearman?.pValue)})
                  </h4>
                  <TercileTable b={r.benchmarkMomentum30d} rangeAsPct />
                </>
              )}
            </article>
          ))}
        </div>
      </section>

      {d.universe && (
        <section className="border-t rule pt-6 mt-12">
          <h2 className="kicker mb-4">{t("proof_universe")}</h2>
          <p className="max-w-3xl">{d.universe.definition}</p>
          <p className="mt-2 text-sm muted num">
            listed {d.universe.listed ?? "n/a"} · out of scope {d.universe.outOfScope ?? "n/a"} · in universe{" "}
            {d.universe.inUniverse ?? "n/a"}
          </p>
        </section>
      )}

      {d.method && (
        <section className="border-t rule pt-6 mt-12">
          <h2 className="kicker mb-4">{t("proof_method")}</h2>
          <p className="max-w-3xl text-[0.95rem] leading-relaxed">{d.method}</p>
          {d.thresholdsSource && <p className="mt-3 text-sm muted max-w-3xl">{d.thresholdsSource}</p>}
        </section>
      )}

      {d.limitations && d.limitations.length > 0 && (
        <section className="border-t rule pt-6 mt-12">
          <h2 className="kicker mb-4">{t("proof_limits")}</h2>
          <ul className="list-disc pl-5 space-y-2 max-w-3xl">
            {d.limitations.map((l, k) => (
              <li key={k}>{l}</li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-12 text-sm">
        <a className="underline-link" href="/api/backtest" target="_blank" rel="noopener noreferrer">
          {t("proof_raw")}
        </a>
      </p>
    </div>
  );
}
