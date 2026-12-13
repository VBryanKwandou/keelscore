"use client";

import { useState, type FormEvent } from "react";
import type { Report } from "@/lib/types";
import { reportHash } from "@/lib/hash";
import { useApp } from "@/components/Providers";

interface Result {
  memo: string | null;
  allMemos: string[];
  slot: number;
  blockTime: number | null;
  signer: string | null;
  recomputed: string;
  claimed: string;
  memoParts: { id: string; score: string; outlook: string; hash: string } | null;
  report: Report;
}

type St = { s: "idle" } | { s: "busy" } | { s: "error"; msg: string } | { s: "done"; r: Result };

function parseMemo(m: string) {
  const p = m.split(":");
  if (p.length < 6 || p[0] !== "keelscore") return null;
  // id may itself contain ":" in theory; take score/outlook/hash from the end.
  const hash = p[p.length - 1];
  const outlook = p[p.length - 2];
  const score = p[p.length - 3];
  const id = p.slice(2, p.length - 3).join(":");
  return { id, score, outlook, hash };
}

export default function VerifyPage() {
  const { t } = useApp();
  const [sig, setSig] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [st, setSt] = useState<St>({ s: "idle" });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!sig.trim() || !file) return;
    setSt({ s: "busy" });
    let report: Report;
    try {
      report = JSON.parse(await file.text()) as Report;
      if (!report || !report.coin || !Array.isArray(report.indicators) || typeof report.asOf !== "string") throw new Error();
    } catch {
      setSt({ s: "error", msg: t("verify_badjson") });
      return;
    }
    try {
      const { readDevnetMemo } = await import("@/lib/record");
      const tx = await readDevnetMemo(sig.trim());
      if (!tx) {
        setSt({ s: "error", msg: t("verify_notfound") });
        return;
      }
      const memo = tx.memos.find((m) => m.startsWith("keelscore:")) ?? null;
      const recomputed = await reportHash(report);
      setSt({
        s: "done",
        r: {
          memo,
          allMemos: tx.memos,
          slot: tx.slot,
          blockTime: tx.blockTime,
          signer: tx.signer,
          recomputed,
          claimed: report.hash,
          memoParts: memo ? parseMemo(memo) : null,
          report,
        },
      });
    } catch (err) {
      setSt({ s: "error", msg: err instanceof Error ? err.message : String(err) });
    }
  };

  return (
    <div className="wrap py-12 md:py-16">
      <p className="kicker">{t("nav_verify")}</p>
      <h1 className="serif text-4xl md:text-5xl mt-3 tracking-tight">{t("verify_title")}</h1>
      <p className="mt-4 max-w-2xl">This hash is recorded only after you sign the Memo on devnet. Before that transaction, the report can still change. / Hash ini baru tercatat setelah Anda menandatangani Memo di devnet. Sebelum transaksi itu, laporan bisa diubah.</p>
      <p className="mt-4 max-w-2xl muted">{t("verify_sub")}</p>

      <form onSubmit={onSubmit} className="mt-10 grid gap-5 max-w-2xl">
        <label className="grid gap-2">
          <span className="text-sm muted">{t("verify_sig")}</span>
          <input className="field mono text-sm" value={sig} onChange={(e) => setSig(e.target.value)} spellCheck={false} autoComplete="off" />
        </label>
        <label className="grid gap-2">
          <span className="text-sm muted">{t("verify_file")}</span>
          <input
            type="file"
            accept="application/json,.json"
            className="text-sm"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <div>
          <button type="submit" className="btn" disabled={!sig.trim() || !file || st.s === "busy"}>
            {st.s === "busy" ? t("verify_working") : t("verify_btn")}
          </button>
        </div>
      </form>

      {st.s === "error" && <p className="mt-8 neg">{st.msg}</p>}
      {st.s === "done" && <ResultView r={st.r} sig={sig.trim()} />}
    </div>
  );
}

function ResultView({ r, sig }: { r: Result; sig: string }) {
  const { t } = useApp();
  const mp = r.memoParts;
  const match = !!mp && mp.hash === r.recomputed;
  const id = r.report.coin.coinId ?? r.report.coin.mint ?? "unknown";
  const rows: [string, string, string][] = mp
    ? [
        ["coin", mp.id, id],
        ["score", mp.score, String(r.report.score ?? "na")],
        ["outlook", mp.outlook, String(r.report.outlook ?? "na")],
        ["hash", mp.hash, r.recomputed],
      ]
    : [];
  return (
    <section className="mt-12 border-t rule pt-6 max-w-4xl">
      {mp ? (
        <p className={`serif text-2xl md:text-3xl ${match ? "pos" : "neg"}`}>{match ? t("verify_match") : t("verify_nomatch")}</p>
      ) : (
        <p className="serif text-2xl neg">{t("verify_nomemo")}</p>
      )}

      <dl className="mt-6 grid gap-y-2 gap-x-6 text-sm md:grid-cols-[14rem_1fr]">
        <dt className="muted">{t("verify_memo")}</dt>
        <dd className="mono break-all">{r.memo ?? (r.allMemos.join(" | ") || "-")}</dd>
        <dt className="muted">{t("verify_onchain")}</dt>
        <dd className="mono break-all">{mp?.hash ?? "-"}</dd>
        <dt className="muted">{t("verify_recomputed")}</dt>
        <dd className="mono break-all">{r.recomputed}</dd>
        <dt className="muted">{t("hash")} (JSON)</dt>
        <dd className="mono break-all">{r.claimed}</dd>
        <dt className="muted">{t("verify_slot")}</dt>
        <dd className="num">{r.slot}</dd>
        <dt className="muted">{t("verify_time")}</dt>
        <dd className="num">{r.blockTime ? new Date(r.blockTime * 1000).toISOString().replace("T", " ").slice(0, 19) + " UTC" : "-"}</dd>
        <dt className="muted">{t("verify_signer")}</dt>
        <dd className="mono break-all">{r.signer ?? "-"}</dd>
      </dl>

      {rows.length > 0 && (
        <>
          <h2 className="kicker mt-10 mb-3">{t("verify_fields")}</h2>
          <div className="scrollx">
            <table className="data min-w-[36rem]">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Memo</th>
                  <th>JSON</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map(([f, a, b]) => (
                  <tr key={f}>
                    <td className="mono">{f}</td>
                    <td className="mono break-all text-xs">{a}</td>
                    <td className="mono break-all text-xs">{b}</td>
                    <td className={a === b ? "pos" : "neg"}>{a === b ? "OK" : "differs"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="mt-6 text-sm">
        <a className="underline-link" href={`https://explorer.solana.com/tx/${sig}?cluster=devnet`} target="_blank" rel="noopener noreferrer">
          {t("rec_view")}
        </a>
      </p>
    </section>
  );
}
