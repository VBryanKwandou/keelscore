"use client";

import { useEffect, useRef } from "react";
import type { Evidence } from "@/lib/types";
import { useApp } from "./Providers";

export function EvidenceDrawer({
  id,
  evidence,
  onClose,
}: {
  id: string | null;
  evidence: Evidence[];
  onClose: () => void;
}) {
  const { t } = useApp();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!id) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [id, onClose]);
  if (!id) return null;
  const ev = evidence.find((e) => e.id === id);
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`${t("evidence_title")} ${id}`}>
      <button type="button" className="absolute inset-0 bg-black/40" aria-label={t("close")} onClick={onClose} />
      <aside className="relative h-full w-full max-w-2xl overflow-y-auto surface border-l rule p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="kicker">{t("evidence_title")}</p>
            <h2 className="mono mt-1 text-2xl">{id}</h2>
          </div>
          <button ref={closeRef} type="button" className="btn-ghost" onClick={onClose}>
            {t("close")}
          </button>
        </div>
        {ev ? (
          <>
            <dl className="mt-5 grid grid-cols-[7rem_1fr] gap-y-1 text-sm">
              <dt className="muted">source</dt>
              <dd className="mono">{ev.source}</dd>
              <dt className="muted">endpoint</dt>
              <dd className="mono break-all">{ev.endpoint}</dd>
              <dt className="muted">fetchedAt</dt>
              <dd className="mono num">{ev.fetchedAt}</dd>
            </dl>
            {ev.source === "coingecko" && (
              <p className="mt-3 text-sm">
                <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener noreferrer" className="underline-link">
                  Powered by CoinGecko API
                </a>
              </p>
            )}
            <pre className="json mono mt-5 border-t rule pt-4">{JSON.stringify(ev.data, null, 2)}</pre>
          </>
        ) : (
          <p className="mt-6 muted">{t("evidence_missing")}</p>
        )}
      </aside>
    </div>
  );
}
