// Rubric metadata and pure scoring functions. No fetch, no side effects.
// The UI (/method), the engine and the backtest all read the thresholds from here.

import type { IndicatorId, IndicatorResult, Outlook } from "./types";

export type Score = 0 | 50 | 100;

export interface RubricItem {
  id: IndicatorId;
  dimension: IndicatorResult["dimension"];
  name: string;
  nameId: string;
  unit: string;
  thresholds: { en: string; id: string };
  basis: string;
  knockout?: boolean;
}

export const RUBRIC: RubricItem[] = [
  {
    id: "D1a", dimension: "Market", name: "Liquidity depth", nameId: "Kedalaman likuiditas", unit: "USD",
    thresholds: {
      en: "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below",
      id: "100 bila cadangan pool >= $1.000.000; 50 bila >= $100.000; 0 di bawahnya",
    },
    basis: "Amihud (2002), Journal of Financial Markets 5(1)",
  },
  {
    id: "D1b", dimension: "Market", name: "Turnover (24h volume / market cap)", nameId: "Perputaran (volume 24 jam / kapitalisasi)", unit: "ratio",
    thresholds: {
      en: "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading)",
      id: "100 bila 0,01 sampai 1,0; 50 bila 0,002 sampai 0,01 atau 1,0 sampai 3,0; 0 selain itu (mati atau kemungkinan wash trading)",
    },
    basis: "Cong, Li, Tang & Yang (2023), Management Science",
  },
  {
    id: "D1c", dimension: "Market", name: "Investor attention (watchlist users)", nameId: "Perhatian investor (pengguna watchlist)", unit: "users",
    thresholds: {
      en: "100 if >= 100,000; 50 if >= 10,000; 0 below",
      id: "100 bila >= 100.000; 50 bila >= 10.000; 0 di bawahnya",
    },
    basis: "Liu & Tsyvinski (2021), Review of Financial Studies 34(6)",
  },
  {
    id: "D2a", dimension: "Onchain safety", name: "Mint authority revoked", nameId: "Otoritas mint dicabut", unit: "authority",
    thresholds: {
      en: "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)",
      id: "100 bila dicabut (null, atau dipindah ke alamat yang tidak bisa menandatangani); 0 bila masih ada, dan itu knockout (rating Risky)",
    },
    basis: "Solana SPL Token docs; Cernera et al. (2023), USENIX Security",
    knockout: true,
  },
  {
    id: "D2b", dimension: "Onchain safety", name: "Freeze authority revoked", nameId: "Otoritas freeze dicabut", unit: "authority",
    thresholds: {
      en: "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)",
      id: "100 bila dicabut (null, atau dipindah ke alamat yang tidak bisa menandatangani); 0 bila masih ada, dan itu knockout (rating Risky)",
    },
    basis: "Solana SPL Token docs; Cernera et al. (2023), USENIX Security",
    knockout: true,
  },
  {
    id: "D2c", dimension: "Onchain safety", name: "Top-10 holder share", nameId: "Porsi 10 pemegang teratas", unit: "%",
    thresholds: {
      en: "100 if <= 30%; 50 if <= 50%; 0 above 50%",
      id: "100 bila <= 30%; 50 bila <= 50%; 0 di atas 50%",
    },
    basis: "Cernera et al. (2023); Xia et al. (2021), POMACS",
  },
  {
    id: "D2d", dimension: "Onchain safety", name: "GeckoTerminal trust score", nameId: "Skor kepercayaan GeckoTerminal", unit: "score",
    thresholds: {
      en: "100 if >= 70; 50 if >= 40; 0 below",
      id: "100 bila >= 70; 50 bila >= 40; 0 di bawahnya",
    },
    basis: "GeckoTerminal gt_score (composite of pool, transaction, holder and creation signals)",
  },
  {
    id: "D3a", dimension: "Performance", name: "30-day return vs SOL", nameId: "Imbal hasil 30 hari dibanding SOL", unit: "pp",
    thresholds: {
      en: "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp",
      id: "100 bila di atas 0 pp; 50 bila -20 pp sampai 0; 0 di bawah -20 pp",
    },
    basis: "Liu, Tsyvinski & Wu (2022), Journal of Finance 77(2)",
  },
  {
    id: "D3b", dimension: "Tokenomics", name: "Market cap / FDV", nameId: "Kapitalisasi / FDV", unit: "ratio",
    thresholds: {
      en: "100 if >= 0.8; 50 if >= 0.5; 0 below",
      id: "100 bila >= 0,8; 50 bila >= 0,5; 0 di bawahnya",
    },
    basis: "Loughran & Ritter (1995), Journal of Finance 50(1) (analogy)",
  },
  {
    id: "D3c", dimension: "Resilience", name: "Days of price history", nameId: "Lama riwayat harga (hari)", unit: "days",
    thresholds: {
      en: "100 if >= 365 days; 50 if >= 90 days; 0 below",
      id: "100 bila >= 365 hari; 50 bila >= 90 hari; 0 di bawahnya",
    },
    basis: "Cernera et al. (2023); Xia et al. (2021), POMACS",
  },
];

export const RUBRIC_BY_ID: Record<IndicatorId, RubricItem> = Object.fromEntries(
  RUBRIC.map((r) => [r.id, r]),
) as Record<IndicatorId, RubricItem>;

/** Constants that appear in rubric rules; the number gate accepts them as known values. */
export const RUBRIC_CONSTANTS = [1_000_000, 100_000, 10_000, 0.01, 1, 0.002, 3, 30, 50, 70, 40, 0, 20, -20, 0.8, 0.5, 365, 90, 100];

const ok = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

export function scoreLiquidity(usd: number | null): Score {
  if (!ok(usd)) return 0;
  if (usd >= 1_000_000) return 100;
  if (usd >= 100_000) return 50;
  return 0;
}

export function scoreTurnover(t: number | null): Score {
  if (!ok(t)) return 0;
  if (t >= 0.01 && t <= 1.0) return 100;
  if ((t >= 0.002 && t < 0.01) || (t > 1.0 && t <= 3.0)) return 50;
  return 0;
}

export function scoreAttention(users: number | null): Score {
  if (!ok(users)) return 0;
  if (users >= 100_000) return 100;
  if (users >= 10_000) return 50;
  return 0;
}

/**
 * Addresses nobody can sign for. An authority moved to one of these is burned, which has the
 * same effect as revoking it: no one can mint or freeze again.
 */
export const BURN_AUTHORITIES: ReadonlySet<string> = new Set([
  "11111111111111111111111111111111", // System Program id: a program id, it has no private key
  "1nc1nerator11111111111111111111111111111111", // Solana incinerator: no private key
]);

export function isBurnedAuthority(authority: unknown): boolean {
  return typeof authority === "string" && BURN_AUTHORITIES.has(authority);
}

/** authority: null = revoked, burn address = burned (counts as revoked), other string = still set, undefined = unknown. */
export function scoreAuthority(authority: string | null | undefined): Score {
  return authority === null || isBurnedAuthority(authority) ? 100 : 0;
}

export function scoreTop10(pct: number | null): Score {
  if (!ok(pct)) return 0;
  if (pct <= 30) return 100;
  if (pct <= 50) return 50;
  return 0;
}

export function scoreGt(gt: number | null): Score {
  if (!ok(gt)) return 0;
  if (gt >= 70) return 100;
  if (gt >= 40) return 50;
  return 0;
}

export function scoreExcessReturn(pp: number | null): Score {
  if (!ok(pp)) return 0;
  if (pp > 0) return 100;
  if (pp >= -20) return 50;
  return 0;
}

export function scoreMcFdv(r: number | null): Score {
  if (!ok(r)) return 0;
  if (r >= 0.8) return 100;
  if (r >= 0.5) return 50;
  return 0;
}

export function scoreAge(days: number | null): Score {
  if (!ok(days)) return 0;
  if (days >= 365) return 100;
  if (days >= 90) return 50;
  return 0;
}

/** Simple Additive Weighting with equal weights: mean of the scores, one decimal. */
export function computeSaw(scores: number[]): number {
  if (!scores.length) return 0;
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(mean * 10) / 10;
}

export function classify(score: number, knockout: boolean): Outlook {
  if (knockout) return "Risky";
  if (score >= 70) return "Healthy";
  if (score >= 40) return "Caution";
  return "Risky";
}

/** Text of the rule that produced a score, for IndicatorResult.rule. */
export function ruleText(id: IndicatorId, score: Score, available: boolean): string {
  if (!available) return "data not available, scored 0";
  const t = RUBRIC_BY_ID[id].thresholds.en;
  return `${t} (got ${score})`;
}
