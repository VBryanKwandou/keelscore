// Display helpers shared by indicators and templates.

export function fmtUsd(v: number | null | undefined): string {
  if (typeof v !== "number" || !Number.isFinite(v)) return "n/a";
  const a = Math.abs(v);
  if (a >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `$${(v / 1e3).toFixed(2)}K`;
  if (a >= 1) return `$${v.toFixed(2)}`;
  return `$${v.toPrecision(3)}`;
}

export function fmtInt(v: number | null | undefined): string {
  if (typeof v !== "number" || !Number.isFinite(v)) return "n/a";
  return Math.round(v).toLocaleString("en-US");
}

export function fmtNum(v: number | null | undefined, d = 2): string {
  if (typeof v !== "number" || !Number.isFinite(v)) return "n/a";
  return v.toFixed(d);
}

export function fmtPct(v: number | null | undefined, d = 1): string {
  if (typeof v !== "number" || !Number.isFinite(v)) return "n/a";
  return `${v.toFixed(d)}%`;
}

export function num(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
}

export function median(xs: number[]): number | null {
  const a = xs.filter((x) => Number.isFinite(x)).sort((p, q) => p - q);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/**
 * Rounds long raw numbers in agent sentences so they read like prose ("$130447.1444" → "$130,447",
 * "71.0232%" → "71.02%", "$1322793112.5" → "$1.32B"). Runs after the number gate, on accepted text
 * only; the evidence drawer keeps the raw values.
 */
export function tidyNumbers(text: string): string {
  return text.replace(/(\$\s?)?(?<![A-Za-z0-9_.,])(\d+)(?:\.(\d+))?(?![A-Za-z0-9_]|[.,]\d)/g, (all, cur: string | undefined, int: string, dec: string | undefined) => {
    const v = Number(int + (dec ? "." + dec : ""));
    if (!Number.isFinite(v)) return all;
    const pre = cur ? "$" : "";
    if (cur && int.length >= 7) return fmtUsd(v);
    if (int.length >= 5 || (int.length === 4 && dec)) return pre + Math.round(v).toLocaleString("en-US");
    if (dec && dec.length > 2) {
      if (v !== 0 && Math.abs(v) < 1) return Math.abs(v) < 1e-6 ? all : pre + String(Number(v.toPrecision(3)));
      return pre + v.toFixed(2);
    }
    return all;
  });
}
