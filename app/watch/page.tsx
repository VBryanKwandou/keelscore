// Watcher page: shows what the scheduled watcher did, read straight from the files it commits.
// Source of truth is the repo (watch/runs.jsonl, watch/latest-brief.md), so nothing here is typed by hand.

export const revalidate = 300;

const RAW = "https://raw.githubusercontent.com/VBryanKwandou/keelscore/main/watch";

type Result = {
  query: string;
  status: string;
  outlook?: string;
  score?: number;
  knockout?: boolean;
  noData?: string[];
  rejected?: number;
  mode?: string;
  agentsRun?: string[];
  fallback?: string;
  error?: string;
};
type Run = { runAt: string; agents?: string; briefs: number; delivered: string[]; results: Result[] };

async function getText(path: string): Promise<string | null> {
  try {
    const res = await fetch(`${RAW}/${path}`, { next: { revalidate: 300 } });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

export default async function WatchPage() {
  const [runsText, brief] = await Promise.all([getText("runs.jsonl"), getText("latest-brief.md")]);
  const runs: Run[] = (runsText || "")
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l) as Run;
      } catch {
        return null;
      }
    })
    .filter((x): x is Run => x !== null)
    .reverse();
  const last = runs[0];
  // Older log lines have no "agents" field, so this counts the coins instead.
  const agentic = (r: Run) => r.results.filter((x) => x.mode === "agentic").length;
  const scored = (r: Run) => r.results.filter((x) => x.mode).length;
  const agentText = (r: Run) => (agentic(r) === scored(r) ? "agents on" : agentic(r) === 0 ? "agents off, code only" : `agents on for ${agentic(r)} of ${scored(r)}`);

  return (
    <div className="wrap py-12 md:py-16">
      <p className="kicker">Watcher</p>
      <h1 className="serif text-4xl md:text-5xl mt-3 tracking-tight max-w-3xl">Checks that run with nobody watching.</h1>
      <p className="mt-4 max-w-2xl">
        Every 6 hours a GitHub Actions job sends each coin on the watch list through the same three agents, the same code
        scoring and the same number gate as the analyze page. It writes a brief only when a rating changes or a mint or
        freeze knockout appears, or when the agents themselves stop or come back. Quiet runs are still logged below.
      </p>
      <p className="mt-2 text-sm muted max-w-2xl">
        Schedule: <span className="mono">.github/workflows/watch.yml</span> · script{" "}
        <span className="mono">scripts/watch.mjs</span> · log{" "}
        <a className="underline-link" href="https://github.com/VBryanKwandou/keelscore/tree/main/watch">watch/</a>
      </p>

      <section className="border-t rule pt-6 mt-12">
        <h2 className="kicker mb-4">Last run</h2>
        {!last ? (
          <p className="muted">No run has been logged yet.</p>
        ) : (
          <>
            <p className="text-sm mb-4">
              <span className="num">{last.runAt.replace("T", " ").slice(0, 16)} UTC</span> · briefs written:{" "}
              <span className="num">{last.briefs}</span> · runs logged: <span className="num">{runs.length}</span>
            </p>
            {agentic(last) < scored(last) && (
              <p className="mb-4 max-w-2xl">
                In this run {agentic(last) === 0 ? "no coin" : "not every coin"} went through the language model agents. The scores
                still hold, because code computes them from CoinGecko and Solana data. The agent sentences are missing.
                {last.results.find((x) => x.fallback) && <span className="mono text-xs block mt-1 muted">{last.results.find((x) => x.fallback)!.fallback}</span>}
              </p>
            )}
            <div className="scrollx">
              <table className="data min-w-[44rem]">
                <thead>
                  <tr>
                    <th>Coin</th>
                    <th>Status</th>
                    <th>Rating</th>
                    <th className="text-right">Score</th>
                    <th>Agents</th>
                    <th>No data</th>
                    <th className="text-right">Rejected sentences</th>
                  </tr>
                </thead>
                <tbody>
                  {last.results.map((r) => (
                    <tr key={r.query}>
                      <td className="mono">{r.query}</td>
                      <td className={r.status === "error" ? "neg" : ""}>{r.status === "error" ? `error: ${r.error}` : r.status}</td>
                      <td className={r.knockout ? "neg" : ""}>
                        {r.outlook ?? "-"}
                        {r.knockout ? " (knockout)" : ""}
                      </td>
                      <td className="num text-right">{r.score ?? "-"}</td>
                      <td className="mono text-xs">{r.agentsRun?.length ? r.agentsRun.join(" ") : r.mode ? "off" : "-"}</td>
                      <td className="mono text-xs">{r.noData && r.noData.length ? r.noData.join(" ") : "-"}</td>
                      <td className="num text-right">{r.rejected ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="border-t rule pt-6 mt-12">
        <h2 className="kicker mb-4">Latest brief</h2>
        {brief ? (
          <pre className="json mono text-xs whitespace-pre-wrap max-w-4xl">{brief}</pre>
        ) : (
          <p className="muted max-w-2xl">
            No brief yet. That means no rating on the list has changed and no knockout has appeared since the first run.
          </p>
        )}
      </section>

      <section className="border-t rule pt-6 mt-12">
        <h2 className="kicker mb-4">Run history</h2>
        <ul className="text-sm space-y-1">
          {runs.slice(0, 20).map((r) => (
            <li key={r.runAt} className="num">
              {r.runAt.replace("T", " ").slice(0, 16)} UTC · {r.results.filter((x) => x.status !== "error").length}/
              {r.results.length} checked · {agentText(r)} · briefs {r.briefs}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
