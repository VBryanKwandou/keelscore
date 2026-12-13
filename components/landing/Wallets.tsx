"use client";

import { useEffect, useState } from "react";
import { connectWallet, detectWallets, UserRejected, type InjectedProvider, type WalletName } from "@/lib/record";
import { useApp } from "../Providers";
import { useInView } from "./Reveal";

// Official icons from the @solana/wallet-adapter packages (Apache-2.0), see public/wallets/NOTICE.md.
const CATALOG: { name: WalletName | "Ledger"; icon: string; site: string; tile?: string }[] = [
  { name: "Phantom", icon: "/wallets/phantom.svg", site: "https://phantom.com" },
  { name: "Solflare", icon: "/wallets/solflare.svg", site: "https://solflare.com" },
  { name: "Backpack", icon: "/wallets/backpack.png", site: "https://backpack.app" },
  { name: "Coinbase Wallet", icon: "/wallets/coinbase.svg", site: "https://www.coinbase.com/wallet" },
  { name: "Trust Wallet", icon: "/wallets/trust.svg", site: "https://trustwallet.com", tile: "tile-light" },
  { name: "Ledger", icon: "/wallets/ledger.svg", site: "https://www.ledger.com", tile: "tile-dark" },
];

type Phase = "idle" | "connecting" | "connected" | "rejected" | "error";

function short(a: string) {
  return `${a.slice(0, 4)}…${a.slice(-4)}`;
}

export function Wallets() {
  const { t } = useApp();
  const { ref, inView } = useInView<HTMLDivElement>(0.25);
  const [found, setFound] = useState<{ name: WalletName; provider: InjectedProvider }[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [addr, setAddr] = useState("");

  // Wallet extensions inject late; look again shortly after load.
  useEffect(() => {
    const scan = () => setFound(detectWallets());
    scan();
    const id = window.setTimeout(scan, 900);
    return () => window.clearTimeout(id);
  }, []);

  const extra = found.filter((f) => !CATALOG.some((c) => c.name === f.name));
  const rows = [
    ...CATALOG.map((c) => ({ ...c, hit: found.find((f) => f.name === c.name) })),
    ...extra.map((f) => ({ name: f.name, icon: "/logo-mark.svg", site: "", tile: undefined, hit: f })),
  ];

  const onConnect = async (name: string, provider: InjectedProvider) => {
    setActive(name);
    setPhase("connecting");
    setAddr("");
    try {
      const a = await connectWallet(provider);
      setAddr(a);
      setPhase("connected");
    } catch (e) {
      setPhase(e instanceof UserRejected ? "rejected" : "error");
    }
  };

  const onDisconnect = async (provider: InjectedProvider) => {
    try {
      await provider.disconnect?.();
    } catch {
      // Some wallets do not support disconnect; the page state is reset either way.
    }
    setActive(null);
    setPhase("idle");
    setAddr("");
  };

  return (
    <div ref={ref} className="panel p-3 sm:p-4">
      <ul className="grid gap-2.5">
        {rows.map((w, i) => {
          const isActive = active === w.name;
          const busy = isActive && phase === "connecting";
          const ok = isActive && phase === "connected";
          const bad = isActive && (phase === "rejected" || phase === "error");
          return (
            <li
              key={w.name}
              className={`wallet-row ${inView ? "wallet-in" : "wallet-pre"} ${bad ? "shake" : ""}`}
              style={{ animationDelay: inView ? `${i * 70}ms` : undefined }}
            >
              <span className={`wallet-logo ${w.tile ?? ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.icon} alt="" width={44} height={44} />
                {busy && <span className="orbit" aria-hidden />}
                {ok && <span className="ok" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium leading-tight">{w.name}</span>
                <span className="block text-xs muted mt-0.5" aria-live="polite">
                  {ok ? (
                    <span key={addr} className="addr-in mono">
                      {t("w_connected")} · {short(addr)}
                    </span>
                  ) : busy ? (
                    t("w_connecting")
                  ) : bad ? (
                    <span className="neg">{phase === "rejected" ? t("w_rejected") : t("w_missing")}</span>
                  ) : w.hit ? (
                    t("w_detected")
                  ) : (
                    t("w_missing")
                  )}
                </span>
              </span>
              {w.hit ? (
                ok ? (
                  <button type="button" className="btn-ghost btn-sm" onClick={() => onDisconnect(w.hit!.provider)}>
                    {t("w_disconnect")}
                  </button>
                ) : (
                  <button type="button" className="btn btn-sm" disabled={busy} onClick={() => onConnect(w.name, w.hit!.provider)}>
                    {busy ? <span className="spinner" aria-hidden /> : null}
                    {t("w_connect")}
                  </button>
                )
              ) : w.site ? (
                <a className="btn-ghost btn-sm" href={w.site} target="_blank" rel="noopener noreferrer">
                  {t("w_get")}
                </a>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 px-1 text-xs muted">{t("w_note")}</p>
    </div>
  );
}
