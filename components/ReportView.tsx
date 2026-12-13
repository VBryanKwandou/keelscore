"use client";

import { useState, type ReactNode } from "react";
import type { Outlook, Report } from "@/lib/types";
import type { DictKey } from "@/lib/i18n";
import { useApp } from "./Providers";
import { Attribution } from "./Header";
import { EvidenceDrawer } from "./EvidenceDrawer";
import { RecordPanel } from "./RecordPanel";

// Neutral styling per class: no "buy" green. Only Risky gets the warning color.
export function outlookClass(o: Outlook | string | null): string {
  return o === "Risky" ? "neg" : o === "Caution" ? "neu" : o ? "" : "muted";
}

function fmtUsd(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "n/a";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (n >= 1) return `$${n.toFixed(2)}`;
  return `$${n.toPrecision(3)}`;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t rule pt-6 mt-12">
      <h2 className="kicker mb-4">{title}</h2>
      {children}
    </section>
  );
}

export function ReportView({ report }: { report: Report }) {
  const { t } = useApp();
  const [ev, setEv] = useState<string | null>(null);
  const r = report;
  const classLabel = (o: string) =>
    o === "Healthy" || o === "Caution" || o === "Risky" ? t(`cls_${o}` as DictKey) : o;

  const refs = (ids: string[]) =>
    ids.length === 0 ? (
      <span className="muted">-</span>
    ) : (
      <span className="inline-flex flex-wrap gap-x-2">
        {ids.map((id) => (
          <button key={id} type="button" className="mono underline-link accent" onClick={() => setEv(id)}>
            {id}
          </button>
        ))}
      </span>
    );

  const download = () => {
    const blob = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `keelscore-${r.coin.coinId ?? r.coin.mint ?? "report"}-${r.asOf.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {r.knockout && (
        <div role="alert" className="knockout-bar mb-8">
          <strong>{t("knockout_reason")}:</strong>{" "}
          {r.indicators
            .filter((i) => i.knockout)
            .map((i) => `${i.id} ${i.name}: ${i.display}`)
            .join("; ")}
          . {t("knockout_note")}{" "}
          <span className="text-sm">{refs(r.indicators.filter((i) => i.knockout).flatMap((i) => i.evidenceIds))}</span>
        </div>
      )}
      {/* Header block */}
      <div className="grid gap-8 md:grid-cols-12 items-end">
        <div className="md:col-span-7">
          <p className="kicker">{r.coin.symbol ? r.coin.symbol.toUpperCase() : ""}</p>
          <h1 className="serif text-4xl md:text-5xl mt-2 tracking-tight">{r.coin.name}</h1>
          {(r.coin.coinId || r.coin.mint) && (
            <p className="mono text-xs muted mt-2 break-all">
              {r.coin.coinId ? `coingecko id ${r.coin.coinId}` : ""}
              {r.coin.coinId && r.coin.mint ? " · " : ""}
              {r.coin.mint ? `mint ${r.coin.mint}` : ""}
            </p>
          )}
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div>
              <dt className="muted">Price</dt>
              <dd className="num">{fmtUsd(r.coin.priceUsd)}</dd>
            </div>
            <div>
              <dt className="muted">Market cap</dt>
              <dd className="num">{fmtUsd(r.coin.marketCapUsd)}</dd>
            </div>
            <div>
              <dt className="muted">{t("mode")}</dt>
              <dd>{r.mode === "deterministic" ? t("mode_deterministic") : `${t("mode_agentic")} · ${(r.agentsRun || []).join(" ")}`}</dd>
            </div>
            <div>
              <dt className="muted">{t("as_of")}</dt>
              <dd className="num">{new Date(r.asOf).toISOString().replace("T", " ").slice(0, 16)} UTC</dd>
            </div>
          </dl>
          {r.mode === "deterministic" && <p className="text-sm muted mt-2">{t("mode_det_note")}</p>}
        </div>
        <div className="md:col-span-5 md:text-right">
          {r.outOfScope ? (
            <>
              <p className="kicker">{t("out_of_scope")}</p>
              <p className="mt-2 text-lg">{r.outOfScope.reason}</p>
            </>
          ) : (
            <>
              <p className="kicker">{t("outlook")}</p>
              <p className={`serif text-5xl md:text-6xl mt-1 ${outlookClass(r.outlook)}`}>{r.outlook ? classLabel(r.outlook) : "n/a"}</p>
              <p className="mt-2 text-lg">
                {t("score")} <span className="num text-2xl font-medium">{r.score === null ? "n/a" : r.score.toFixed(1)}</span>{" "}
                <span className="muted">{t("of100")}</span>
              </p>
            </>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y rule py-3 text-sm">
        <span>{t("not_advice")}</span>
        <Attribution />
      </div>


      {!r.outOfScope && r.indicators.length > 0 && (
        <Section title={t("indicators")}>
          {(() => {
            const missing = r.indicators.filter((i) => !i.available);
            if (missing.length === 0) return null;
            const have = r.indicators.filter((i) => i.available);
            const m = have.length ? (have.reduce((a, i) => a + i.score, 0) / have.length).toFixed(1) : "n/a";
            return (
              <p className="text-sm mb-4 max-w-3xl">
                {t("no_data_note").replace("{n}", String(missing.length)).replace("{m}", String(have.length)).replace("{x}", m)}
              </p>
            );
          })()}
          <div className="scrollx">
            <table className="data min-w-[44rem]">
              <thead>
                <tr>
                  <th className="w-12">ID</th>
                  <th>{t("col_indicator")}</th>
                  <th>{t("col_value")}</th>
                  <th>{t("col_rule")}</th>
                  <th className="text-right">{t("col_score")}</th>
                  <th>{t("col_evidence")}</th>
                </tr>
              </thead>
              <tbody>
                {r.indicators.map((i) => (
                  <tr key={i.id}>
                    <td className="mono">{i.id}</td>
                    <td>
                      <div>{i.name}</div>
                      <div className="text-xs muted">{i.dimension}</div>
                    </td>
                    <td className="num">{i.available ? i.display : <span className="nodata">{t("no_data")}</span>}</td>
                    <td className="text-xs muted max-w-[18rem]">{i.rule}</td>
                    <td className={`num text-right font-medium ${i.available && i.score === 0 ? "neg" : ""}`}>
                      {i.available ? (
                        i.score
                      ) : (
                        <span className="nodata">
                          {t("no_data")}
                          <span className="block text-xs muted">{t("no_data_score")}</span>
                        </span>
                      )}
                      {i.knockout ? <span className="block text-xs">knockout</span> : null}
                    </td>
                    <td>{refs(i.evidenceIds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      {r.findings.length > 0 && (
        <Section title={t("findings")}>
          <ol className="space-y-3 max-w-3xl list-decimal pl-5">
            {r.findings.map((f, k) => (
              <li key={k}>
                {f.text} <span className="text-sm">{refs(f.evidenceIds)}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {r.indicators.some((i) => i.reason) && (
        <Section title={t("reasons")}>
          <dl className="grid gap-x-6 gap-y-3 md:grid-cols-[4rem_1fr] max-w-4xl">
            {r.indicators
              .filter((i) => i.reason)
              .map((i) => (
                <div key={i.id} className="contents">
                  <dt className="mono">{i.id}</dt>
                  <dd className="mb-2 md:mb-0">{i.reason}</dd>
                </div>
              ))}
          </dl>
        </Section>
      )}

      {r.counterArgument && (
        <Section title={t("counter")}>
          <p className="max-w-3xl serif text-lg leading-relaxed">{r.counterArgument}</p>
        </Section>
      )}

      {r.selfChecks.length > 0 && (
        <Section title={t("selfchecks")}>
          <ul className="space-y-2 max-w-3xl list-disc pl-5">
            {r.selfChecks.map((c, k) => (
              <li key={k}>{c}</li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={t("crosschecks")}>
        {r.crossChecks.length === 0 ? (
          <p className="muted">{t("none")}</p>
        ) : (
          <table className="data max-w-4xl">
            <tbody>
              {r.crossChecks.map((c, k) => (
                <tr key={k}>
                  <td className={`w-16 font-medium ${c.ok ? "pos" : "neg"}`}>{c.ok ? "OK" : "FAIL"}</td>
                  <td>{c.name}</td>
                  <td className="text-sm muted">{c.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>

      <Section title={t("rejected")}>
        {r.rejected.length === 0 ? (
          <p className="muted">{t("none")}</p>
        ) : (
          <ol className="max-w-3xl space-y-4">
            {r.rejected.map((x, k) => (
              <li key={k} className="border-l-2 rule pl-4">
                <p className="text-xs muted">
                  <span className="mono">{x.agent}</span> · {t("rejected_why")}: {x.why}
                </p>
                <p className="mt-1 break-words">{x.text}</p>
              </li>
            ))}
          </ol>
        )}
      </Section>

      <Section title={t("trace")}>
        <details>
          <summary className="text-sm underline-link">
            {t("trace_show")} ({r.trace.length})
          </summary>
          <div className="scrollx mt-4">
            <table className="data min-w-[40rem] text-xs">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Agent</th>
                  <th>Kind</th>
                  <th>Name</th>
                  <th>Detail</th>
                  <th>{t("col_evidence")}</th>
                  <th className="text-right">ms</th>
                </tr>
              </thead>
              <tbody>
                {r.trace.map((s, k) => (
                  <tr key={k}>
                    <td className="num muted">{k + 1}</td>
                    <td className="mono">{s.agent}</td>
                    <td className={s.ok ? "" : "neg"}>{s.kind}</td>
                    <td className="mono">{s.name}</td>
                    <td className="break-all">{s.detail}</td>
                    <td>{s.evidenceId ? refs([s.evidenceId]) : ""}</td>
                    <td className="num text-right">{s.ms ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Section>

      <Section title={t("hash")}>
        <p className="text-sm max-w-3xl mb-3">{t("hash_pending")}</p>
        <p className="mono text-xs break-all">{r.hash}</p>
        <div className="mt-6 flex flex-wrap items-start gap-4">
          <button type="button" className="btn-ghost" onClick={download}>
            {t("download")}
          </button>
          {!r.outOfScope && <RecordPanel report={r} />}
        </div>
      </Section>

      <EvidenceDrawer id={ev} evidence={r.evidence} onClose={() => setEv(null)} />
    </div>
  );
}
