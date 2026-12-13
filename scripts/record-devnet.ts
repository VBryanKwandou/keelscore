// Records a Keelscore report hash on Solana devnet from the command line, with a keypair file you own.
// It goes through the same code the web app uses (lib/record.ts): the keypair stands in for the
// browser wallet, signs one Memo transaction, and the memo is read back and compared.
//
//   npx tsx scripts/record-devnet.ts --query bonk --keypair ~/.config/solana/devnet.json \
//        [--api http://localhost:3000] [--out report.json]
//
// Devnet only. The keypair must already hold a little devnet SOL (one memo costs 5,000 lamports).
// This script never requests an airdrop and never prints or stores the secret key.
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { Keypair, type Transaction } from "@solana/web3.js";
import { memoText, recordOnDevnet, readDevnetMemo, explorerTx, DEVNET_RPC, type InjectedProvider } from "../lib/record";
import { reportHash } from "../lib/hash";
import type { Report } from "../lib/types";

function arg(name: string, fallback?: string): string {
  const i = process.argv.indexOf(`--${name}`);
  const v = i > -1 ? process.argv[i + 1] : undefined;
  if (v) return v;
  if (fallback !== undefined) return fallback;
  throw new Error(`Missing --${name}`);
}

async function main() {
  const query = arg("query");
  const api = arg("api", "http://localhost:3000").replace(/\/$/, "");
  const keypairPath = arg("keypair").replace(/^~(?=\/|\\)/, homedir());
  const out = arg("out", `report-${query.replace(/[^a-z0-9-]/gi, "_").slice(0, 40)}.json`);

  const secret = Uint8Array.from(JSON.parse(readFileSync(keypairPath, "utf8")) as number[]);
  const kp = Keypair.fromSecretKey(secret);

  console.log(`1/4 analyze  ${api}/api/analyze  query="${query}"`);
  const res = await fetch(`${api}/api/analyze`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(`analyze failed: HTTP ${res.status} ${await res.text()}`);
  const report = (await res.json()) as Report;
  const again = await reportHash(report);
  if (again !== report.hash) throw new Error(`report hash does not recompute (${again} vs ${report.hash})`);
  writeFileSync(out, JSON.stringify(report, null, 2));
  console.log(`    ${report.coin.name}: ${report.outlook} ${report.score}  hash ${report.hash}`);
  console.log(`    saved ${out} (the file the /verify page asks for)`);

  // The keypair plays the part of the browser wallet: connect returns the public key, signTransaction signs.
  const provider: InjectedProvider = {
    publicKey: kp.publicKey,
    async connect() {
      return { publicKey: kp.publicKey };
    },
    async signTransaction(tx: unknown) {
      (tx as Transaction).partialSign(kp);
      return tx as Transaction;
    },
  };

  const memo = memoText(report);
  console.log(`2/4 record   ${DEVNET_RPC}`);
  console.log(`    memo ${memo}`);
  const { signature, wallet } = await recordOnDevnet(provider, memo);
  console.log(`    signature ${signature}`);
  console.log(`    signer    ${wallet}`);

  console.log("3/4 read back");
  let tx = null;
  for (let i = 0; i < 10 && !tx; i++) {
    tx = await readDevnetMemo(signature);
    if (!tx) await new Promise((r) => setTimeout(r, 1500));
  }
  if (!tx) throw new Error("transaction not found on devnet yet; try the explorer link in a minute");
  const ok = tx.memos.includes(memo);
  console.log(`    slot ${tx.slot}  memo on chain ${ok ? "matches" : "DOES NOT match"}`);

  console.log("4/4 explorer");
  console.log(`    ${explorerTx(signature)}`);
  if (!ok) process.exit(1);
}

main().catch((e) => {
  console.error(String(e instanceof Error ? e.message : e));
  process.exit(1);
});
