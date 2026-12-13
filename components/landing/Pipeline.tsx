"use client";

import { useEffect, useState } from "react";
import type { DictKey } from "@/lib/i18n";
import { useApp } from "../Providers";
import { useInView } from "./Reveal";

const STEPS: { id: string; by: "agent" | "code"; t: DictKey; d: DictKey }[] = [
  { id: "A1", by: "agent", t: "pipe_a1_t", d: "pipe_a1_d" },
  { id: "G1", by: "code", t: "pipe_gate_t", d: "pipe_gate_d" },
  { id: "S", by: "code", t: "pipe_score_t", d: "pipe_score_d" },
  { id: "A2", by: "agent", t: "pipe_a2_t", d: "pipe_a2_d" },
  { id: "A3", by: "agent", t: "pipe_a3_t", d: "pipe_a3_d" },
  { id: "G2", by: "code", t: "pipe_num_t", d: "pipe_num_d" },
  { id: "H", by: "code", t: "pipe_hash_t", d: "pipe_hash_d" },
];

/** Seven steps of one analysis. Steps light up in order while the section is on screen; any step can be picked. */
export function Pipeline() {
  const { t } = useApp();
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (!inView || hold) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % STEPS.length), 2200);
    return () => window.clearInterval(id);
  }, [inView, hold]);

  const step = STEPS[active];
  const frac = active / (STEPS.length - 1);

  return (
    <div ref={ref}>
      <div className="scrollx -mx-1 px-1 pb-2">
        <ol className="pipe-rail" style={{ ["--pipe-frac" as string]: String(frac) }}>
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => {
                  setActive(i);
                  setHold(true);
                }}
                aria-pressed={i === active}
                className={`pipe-node ${i <= active ? "is-lit" : ""} ${i === active ? "is-now" : ""} ${s.by === "code" ? "is-code" : ""}`}
              >
                <span className="idx">{s.by === "code" ? `CODE · ${s.id}` : s.id}</span>
                <span className="block mt-1 text-sm font-medium leading-snug">{t(s.t)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="panel mt-5 p-6 md:p-8 grid gap-4 md:grid-cols-12 items-start">
        <div className="md:col-span-3">
          <p className={`kicker ${step.by === "code" ? "amber" : ""}`}>{step.by === "code" ? t("pipe_by_code") : t("pipe_by_agent")}</p>
          <p className="mono text-xs muted mt-2">
            {active + 1} / {STEPS.length}
          </p>
        </div>
        <div key={step.id} className="md:col-span-9 addr-in">
          <h3 className="display text-2xl md:text-3xl">{t(step.t)}</h3>
          <p className="mt-3 text-lg muted max-w-2xl">{t(step.d)}</p>
        </div>
      </div>
    </div>
  );
}
