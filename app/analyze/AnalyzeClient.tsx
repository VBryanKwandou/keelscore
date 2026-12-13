"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Report } from "@/lib/types";
import { useApp } from "@/components/Providers";
import { Attribution } from "@/components/Header";
import { ReportView } from "@/components/ReportView";
import { SearchForm } from "@/components/landing/Landing";

type Phase = { p: "running"; start: number } | { p: "done"; report: Report; ms: number } | { p: "error"; msg: string };

export function AnalyzeClient() {
  const { t } = useApp();
  const q = (useSearchParams().get("q") ?? "").trim();
  const [phase, setPhase] = useState<Phase | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const runId = useRef(0);

  const run = useCallback(async () => {
    if (!q) return;
    const id = ++runId.current;
    const start = Date.now();
    setPhase({ p: "running", start });
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const text = await res.text();
      let body: unknown = null;
      try {
        body = JSON.parse(text);
      } catch {
        /* not JSON */
      }
      if (id !== runId.current) return;
      if (!res.ok) {
        const err = (body as { error?: string } | null)?.error;
        setPhase({ p: "error", msg: err ?? `HTTP ${res.status}` });
        return;
      }
      setPhase({ p: "done", report: body as Report, ms: Date.now() - start });
    } catch (e) {
      if (id === runId.current) setPhase({ p: "error", msg: e instanceof Error ? e.message : String(e) });
    }
  }, [q]);

  useEffect(() => {
    run();
  }, [run]);

  useEffect(() => {
    if (phase?.p !== "running") return;
    const h = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(h);
  }, [phase]);

  if (!q) {
    return (
      <div className="wrap py-16 md:py-24">
        <h1 className="serif text-3xl md:text-4xl">{t("no_query")}</h1>
        <p className="mt-3 muted max-w-xl">{t("input_label")}</p>
        <div className="mt-8">
          <SearchForm id="q-empty" autoFocus />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="muted me-1">{t("examples")}:</span>
          <Link href="/analyze?q=bonk" className="btn-ghost btn-sm mono">bonk</Link>
          <Link href="/analyze?q=jupiter-exchange-solana" className="btn-ghost btn-sm mono">jupiter-exchange-solana</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap py-10 md:py-14">
      <p className="mono text-sm muted break-all">{q}</p>
      {(phase === null || phase.p === "running") && (
        <Running elapsed={phase ? Math.max(0, now - phase.start) : 0} />
      )}
      {phase?.p === "error" && (
        <div className="mt-8 max-w-2xl">
          <h1 className="serif text-3xl">{t("failed")}</h1>
          <p className="mt-3 neg mono text-sm break-all">{phase.msg}</p>
          <button type="button" className="btn mt-6" onClick={run}>
            {t("retry")}
          </button>
        </div>
      )}
      {phase?.p === "done" && (
        <div className="mt-6">
          <p className="text-xs muted num mb-6">
            {t("elapsed")} {(phase.ms / 1000).toFixed(1)} s
          </p>
          <ReportView report={phase.report} />
        </div>
      )}
    </div>
  );
}

function Running({ elapsed }: { elapsed: number }) {
  const { t } = useApp();
  // Fixed order A1 -> A2 -> A3. The request is single, so the highlight follows elapsed time
  // only as an indication of order; the note below says so plainly.
  const s = elapsed / 1000;
  const active = s < 12 ? 0 : s < 22 ? 1 : 2;
  const steps = [t("step_a1"), t("step_a2"), t("step_a3")];
  return (
    <div className="mt-8 max-w-2xl" aria-live="polite">
      <h1 className="serif text-3xl">{t("running")}</h1>
      <p className="mt-2 num text-sm muted">
        {t("elapsed")} {s.toFixed(1)} s
      </p>
      <ol className="mt-6 border-t rule">
        {steps.map((label, i) => (
          <li key={i} className="flex gap-4 border-b rule py-3">
            <span className={`mono w-8 ${i === active ? "accent" : "muted"}`}>{`A${i + 1}`}</span>
            <span className={i === active ? "" : "muted"}>
              {label}
              {i === active ? <span className="accent"> ...</span> : null}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm muted">{t("step_note")}</p>
      <div className="mt-6">
        <Attribution />
      </div>
    </div>
  );
}
