"use client";

import { useEffect, useState } from "react";
import type { Report } from "@/lib/types";
import { useApp } from "./Providers";

type State =
  | { s: "idle" }
  | { s: "busy"; msg: string }
  | { s: "done"; sig: string; memo: string; wallet: string }
  | { s: "rejected" }
  | { s: "error"; msg: string };

export function RecordPanel({ report }: { report: Report }) {
  const { t } = useApp();
  const [wallets, setWallets] = useState<string[] | null>(null);
  const [choice, setChoice] = useState(0);
  const [st, setSt] = useState<State>({ s: "idle" });

  useEffect(() => {
    let alive = true;
    // Extensions inject shortly after load; check now and once more.
    const check = () =>
      import("@/lib/record").then((m) => {
        if (alive) setWallets(m.detectWallets().map((w) => w.name));
      });
    check();
    const id = window.setTimeout(check, 800);
    return () => {
      alive = false;
      window.clearTimeout(id);
    };
  }, []);

  const run = async () => {
    const m = await import("@/lib/record");
    const list = m.detectWallets();
    const w = list[choice] ?? list[0];
    if (!w) return;
    const memo = m.memoText(report);
    setSt({ s: "busy", msg: t("rec_sending") });
    try {
      const { signature, wallet } = await m.recordOnDevnet(w.provider, memo);
      setSt({ s: "done", sig: signature, memo, wallet });
    } catch (e) {
      if (e instanceof m.UserRejected) setSt({ s: "rejected" });
      else setSt({ s: "error", msg: e instanceof Error ? e.message : String(e) });
    }
  };

  if (wallets === null) return null;
  if (wallets.length === 0) return <p className="text-sm muted max-w-xl">{t("rec_nowallet")}</p>;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {wallets.length > 1 && (
          <label className="text-sm muted flex items-center gap-2">
            {t("rec_wallet")}
            <select className="field py-1.5 w-auto" value={choice} onChange={(e) => setChoice(Number(e.target.value))}>
              {wallets.map((n, i) => (
                <option key={`${n}-${i}`} value={i}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="btn" onClick={run} disabled={st.s === "busy"}>
          {st.s === "busy" ? st.msg : t("record")}
        </button>
      </div>
      {st.s === "done" && (
        <div className="text-sm space-y-1 border-l-2 pl-3" style={{ borderColor: "var(--pos)" }}>
          <p>{t("rec_done")}</p>
          <p>
            <a className="underline-link" href={`https://explorer.solana.com/tx/${st.sig}?cluster=devnet`} target="_blank" rel="noopener noreferrer">
              {t("rec_view")}
            </a>
          </p>
          <p className="mono break-all text-xs">
            <span className="muted">{t("rec_memo")}: </span>
            {st.memo}
          </p>
          <p className="mono break-all text-xs muted">tx {st.sig}</p>
        </div>
      )}
      {st.s === "rejected" && <p className="text-sm muted">{t("rec_rejected")}</p>}
      {st.s === "error" && (
        <p className="text-sm neg">
          {t("rec_error")}: {st.msg}
        </p>
      )}
    </div>
  );
}
