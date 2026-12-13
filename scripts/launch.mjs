#!/usr/bin/env node
// Keelscore one-click launcher. No dependencies beyond Node 18+ and npm.
//
//   node scripts/launch.mjs            interactive menu
//   node scripts/launch.mjs install    install packages, create .env.local from .env.example if missing
//   node scripts/launch.mjs start      build if needed, start on http://localhost:3000 and open the browser
//   node scripts/launch.mjs test       type-check and unit tests
//   node scripts/launch.mjs check      run one live analysis of BONK against the running app
//
// On Windows, double-click Keelscore.cmd in the project folder; it calls this file.

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 3000);
const NPM = process.platform === "win32" ? "npm.cmd" : "npm";
const NPX = process.platform === "win32" ? "npx.cmd" : "npx";

const say = (s = "") => process.stdout.write(s + "\n");

function run(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd: ROOT, stdio: "inherit", shell: process.platform === "win32", ...opts });
    child.on("exit", (code) => resolve(code ?? 1));
  });
}

function checkNode() {
  const major = Number(process.versions.node.split(".")[0]);
  if (major < 18) {
    say(`Node ${process.versions.node} is too old. Install Node 18 or newer from https://nodejs.org and run again.`);
    process.exit(1);
  }
}

function envStatus() {
  const f = path.join(ROOT, ".env.local");
  if (!fs.existsSync(f)) return { exists: false, coingecko: false, gemini: false };
  const txt = fs.readFileSync(f, "utf8");
  const has = (k) => new RegExp(`^\\s*${k}\\s*=\\s*\\S+`, "m").test(txt);
  return { exists: true, coingecko: has("COINGECKO_API_KEY"), gemini: has("GEMINI_API_KEY") };
}

async function install() {
  checkNode();
  say("Installing packages (npm ci)…");
  const code = await run(NPM, ["ci", "--no-audit", "--no-fund"]);
  if (code !== 0) return code;
  const env = path.join(ROOT, ".env.local");
  if (!fs.existsSync(env)) {
    fs.copyFileSync(path.join(ROOT, ".env.example"), env);
    say("Created .env.local from .env.example. Put your CoinGecko API key in it (GEMINI_API_KEY is optional).");
  }
  const s = envStatus();
  say(`CoinGecko key: ${s.coingecko ? "set" : "missing (required)"} · Gemini key: ${s.gemini ? "set" : "missing (app runs in deterministic mode)"}`);
  return 0;
}

function openBrowser(url) {
  const cmd = process.platform === "win32" ? "cmd" : process.platform === "darwin" ? "open" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  try {
    spawn(cmd, args, { stdio: "ignore", detached: true }).unref();
  } catch {
    say(`Open ${url} in your browser.`);
  }
}

async function waitFor(url, ms = 60_000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try {
      const r = await fetch(url);
      if (r.ok) return true;
    } catch {
      // server not up yet
    }
    await new Promise((r) => setTimeout(r, 800));
  }
  return false;
}

async function start() {
  checkNode();
  if (!fs.existsSync(path.join(ROOT, "node_modules"))) {
    const c = await install();
    if (c !== 0) return c;
  }
  if (!envStatus().coingecko) say("Warning: COINGECKO_API_KEY is not set in .env.local; analyses will fail until it is.");
  if (!fs.existsSync(path.join(ROOT, ".next", "BUILD_ID"))) {
    say("Building (first start only)…");
    const c = await run(NPM, ["run", "build"]);
    if (c !== 0) return c;
  }
  const url = `http://localhost:${PORT}`;
  say(`Starting Keelscore on ${url} (Ctrl+C to stop)…`);
  const child = spawn(NPX, ["next", "start", "-p", String(PORT)], { cwd: ROOT, stdio: "inherit", shell: process.platform === "win32" });
  if (await waitFor(`${url}/api/version`)) openBrowser(url);
  return new Promise((resolve) => child.on("exit", (code) => resolve(code ?? 0)));
}

async function test() {
  checkNode();
  const a = await run(NPM, ["run", "type-check"]);
  const b = await run(NPM, ["test"]);
  say(a === 0 && b === 0 ? "All checks passed." : "Some checks failed; see the output above.");
  return a || b;
}

async function check() {
  const url = `http://localhost:${PORT}/api/analyze`;
  say(`POST ${url} {"query":"bonk"} (takes up to a minute)…`);
  try {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: "bonk" }) });
    const j = await r.json();
    if (!r.ok) {
      say(`Error ${r.status}: ${j.error ?? JSON.stringify(j).slice(0, 200)}`);
      return 1;
    }
    say(`${j.coin?.name ?? "?"}: ${j.outlook} · score ${j.score} · mode ${j.mode} · hash ${String(j.hash).slice(0, 16)}…`);
    return 0;
  } catch {
    say(`Could not reach ${url}. Start the app first (option 2).`);
    return 1;
  }
}

async function menu() {
  const s = envStatus();
  say("");
  say("  Keelscore launcher");
  say("  ------------------");
  say(`  .env.local: ${s.exists ? "found" : "missing"} · CoinGecko key ${s.coingecko ? "set" : "missing"} · Gemini key ${s.gemini ? "set" : "missing"}`);
  say("");
  say("  1  Install");
  say("  2  Start and open in browser");
  say("  3  Run tests");
  say("  4  Live check (BONK)");
  say("  q  Quit");
  say("");
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise((r) => rl.question("  Choose: ", r));
  rl.close();
  const pick = { 1: install, 2: start, 3: test, 4: check }[String(answer).trim()];
  return pick ? pick() : 0;
}

const cmd = process.argv[2];
const fn = { install, start, test, check }[cmd] ?? (cmd ? null : menu);
if (!fn) {
  say(`Unknown command "${cmd}". Use install, start, test or check.`);
  process.exit(1);
}
process.exit(await fn());
