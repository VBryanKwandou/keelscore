// Browser-only: records a report hash on Solana devnet with the user's own injected wallet.
// @solana/web3.js is imported dynamically so this never runs on the server.
// No airdrop or faucet is ever requested; the user pays the fee from their own devnet SOL.

import type { Report } from "./types";

export const MEMO_PROGRAM_ID = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";
export const DEVNET_RPC = process.env.NEXT_PUBLIC_SOLANA_DEVNET_RPC || "https://api.devnet.solana.com";

export type WalletName = "Phantom" | "Solflare" | "Backpack" | "Coinbase Wallet" | "Trust Wallet" | "Solana wallet";

interface PubKeyLike {
  toBase58(): string;
  toBytes?(): Uint8Array;
}
interface InjectedProvider {
  publicKey?: PubKeyLike | null;
  isPhantom?: boolean;
  isSolflare?: boolean;
  isBackpack?: boolean;
  isTrust?: boolean;
  connect(opts?: unknown): Promise<{ publicKey?: PubKeyLike } | void>;
  signAndSendTransaction?(tx: unknown, opts?: unknown): Promise<{ signature: string } | string>;
  signTransaction?(tx: unknown): Promise<{ serialize(): Uint8Array }>;
  disconnect?(): Promise<void>;
}

interface WinWallets {
  phantom?: { solana?: InjectedProvider };
  solflare?: InjectedProvider;
  backpack?: InjectedProvider;
  coinbaseSolana?: InjectedProvider;
  trustwallet?: { solana?: InjectedProvider };
  solana?: InjectedProvider;
}

export function detectWallets(): { name: WalletName; provider: InjectedProvider }[] {
  if (typeof window === "undefined") return [];
  const w = window as unknown as WinWallets;
  const out: { name: WalletName; provider: InjectedProvider }[] = [];
  const seen = new Set<InjectedProvider>();
  const add = (name: WalletName, p?: InjectedProvider) => {
    if (p && typeof p.connect === "function" && !seen.has(p)) {
      seen.add(p);
      out.push({ name, provider: p });
    }
  };
  add("Phantom", w.phantom?.solana);
  add("Solflare", w.solflare);
  add("Backpack", w.backpack);
  add("Coinbase Wallet", w.coinbaseSolana);
  add("Trust Wallet", w.trustwallet?.solana);
  if (w.solana) {
    const s = w.solana;
    add(s.isPhantom ? "Phantom" : s.isSolflare ? "Solflare" : s.isBackpack ? "Backpack" : s.isTrust ? "Trust Wallet" : "Solana wallet", s);
  }
  return out;
}

export function memoText(r: Pick<Report, "coin" | "score" | "outlook" | "hash">): string {
  const id = r.coin.coinId ?? r.coin.mint ?? "unknown";
  return `keelscore:v1:${id}:${r.score ?? "na"}:${r.outlook ?? "na"}:${r.hash}`;
}

export function explorerTx(sig: string): string {
  return `https://explorer.solana.com/tx/${sig}?cluster=devnet`;
}

export class UserRejected extends Error {}

export type { InjectedProvider };

function isRejection(e: unknown): boolean {
  const o = e as { code?: number; message?: string } | null;
  if (!o) return false;
  if (o.code === 4001) return true;
  return /reject|denied|declined|cancel/i.test(o.message ?? "");
}

/** Asks the wallet for the user's public address. Nothing is signed. */
export async function connectWallet(provider: InjectedProvider): Promise<string> {
  try {
    const res = await provider.connect();
    const pk = (res && "publicKey" in res && res.publicKey) || provider.publicKey;
    if (!pk) throw new Error("Wallet did not return a public key.");
    return pk.toBase58();
  } catch (e) {
    if (isRejection(e)) throw new UserRejected("rejected");
    throw e;
  }
}

export async function recordOnDevnet(
  provider: InjectedProvider,
  memo: string,
): Promise<{ signature: string; wallet: string }> {
  const web3 = await import("@solana/web3.js");
  try {
    const res = await provider.connect();
    const pk = (res && "publicKey" in res && res.publicKey) || provider.publicKey;
    if (!pk) throw new Error("Wallet did not return a public key.");
    const payer = new web3.PublicKey(pk.toBase58());
    const conn = new web3.Connection(DEVNET_RPC, "confirmed");
    const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");
    const tx = new web3.Transaction({ feePayer: payer, blockhash, lastValidBlockHeight }).add(
      new web3.TransactionInstruction({
        programId: new web3.PublicKey(MEMO_PROGRAM_ID),
        keys: [{ pubkey: payer, isSigner: true, isWritable: false }],
        data: new TextEncoder().encode(memo) as unknown as Buffer,
      }),
    );
    let signature: string;
    if (provider.signTransaction) {
      // Sign in the wallet, send through our devnet RPC so the cluster is explicit.
      const signed = await provider.signTransaction(tx);
      signature = await conn.sendRawTransaction(signed.serialize());
    } else if (provider.signAndSendTransaction) {
      const out = await provider.signAndSendTransaction(tx);
      signature = typeof out === "string" ? out : out.signature;
    } else {
      throw new Error("This wallet cannot sign transactions.");
    }
    await conn.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, "confirmed");
    return { signature, wallet: payer.toBase58() };
  } catch (e) {
    if (isRejection(e)) throw new UserRejected("rejected");
    throw e;
  }
}

export interface DevnetMemoTx {
  memos: string[];
  slot: number;
  blockTime: number | null;
  signer: string | null;
}

/** Reads a devnet transaction and returns the memo strings it carries. */
export async function readDevnetMemo(signature: string): Promise<DevnetMemoTx | null> {
  const res = await fetch(DEVNET_RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "getTransaction",
      params: [signature, { encoding: "jsonParsed", maxSupportedTransactionVersion: 0, commitment: "confirmed" }],
    }),
  });
  if (!res.ok) throw new Error(`Devnet RPC HTTP ${res.status}`);
  const j = (await res.json()) as {
    result?: {
      slot: number;
      blockTime: number | null;
      transaction: {
        message: {
          accountKeys: ({ pubkey: string; signer?: boolean } | string)[];
          instructions: { programId?: string; program?: string; parsed?: unknown }[];
        };
      };
      meta?: { logMessages?: string[] | null } | null;
    } | null;
    error?: { message: string };
  };
  if (j.error) throw new Error(j.error.message);
  const r = j.result;
  if (!r) return null;
  const memos: string[] = [];
  for (const ix of r.transaction.message.instructions) {
    if (ix.programId === MEMO_PROGRAM_ID || ix.program === "spl-memo") {
      if (typeof ix.parsed === "string") memos.push(ix.parsed);
    }
  }
  if (memos.length === 0) {
    for (const line of r.meta?.logMessages ?? []) {
      const m = line.match(/Memo \(len \d+\): "(.*)"$/);
      if (m) memos.push(m[1]);
    }
  }
  const first = r.transaction.message.accountKeys.find((k) => typeof k !== "string" && k.signer);
  const signer = first && typeof first !== "string" ? first.pubkey : null;
  return { memos, slot: r.slot, blockTime: r.blockTime, signer };
}
