import backtest from "@/data/backtest-latest.json";
import { Landing, type ProofPoint } from "@/components/landing/Landing";

interface Row {
  formationDate: string;
  n: number;
  rubricSubScore: { spearman: { rho: number; pValue: number } };
}

// Server component: only these four numbers reach the browser, not the 180 KB backtest file.
const proof: ProofPoint[] = (backtest.robustness.results as Row[]).map((r) => ({
  date: r.formationDate,
  n: r.n,
  rho: r.rubricSubScore.spearman.rho,
  p: r.rubricSubScore.spearman.pValue,
}));

export default function Home() {
  return <Landing proof={proof} />;
}
