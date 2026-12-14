import { test, eq, ok } from "./harness";
import { checkText, citedIds, extractNumbers } from "../lib/engine/gate";
import { tidyNumbers } from "../lib/engine/format";
import type { Evidence } from "../lib/types";

const ev: Evidence[] = [
  { id: "E1", source: "coingecko", endpoint: "/coins/x", fetchedAt: "", data: { market_cap: 1_240_000_000, vol: "12345.678", ratio: 0.4567, top10: "45.23" } },
  { id: "E2", source: "coingecko", endpoint: "/y", fetchedAt: "", data: { r: -12.345 } },
  { id: "E-calc", source: "computed", endpoint: "computed:indicators", fetchedAt: "", data: { liquidity_usd: 3_456_789 } },
];

test("extracts $, %, K/M/B suffixes and commas", () => {
  const n = extractNumbers("Cap $1.24B, volume 12,345.68 and 45.2% share, pools $3.46M, 2.5K users");
  eq(n.map((x) => [x.value, x.mult, x.percent]), [[1.24, 1e9, false], [12345.68, 1, false], [45.2, 1, true], [3.46, 1e6, false], [2.5, 1e3, false]]);
});

test("ignores evidence ids and indicator ids", () => {
  eq(extractNumbers("see E12 and D1a (E-calc)").length, 0);
  eq(citedIds("text (E3, E-calc) and E10"), ["E3", "E-calc", "E10"]);
});

test("accepts numbers present in cited evidence at shown precision", () => {
  ok(checkText("Market cap is $1.24B (E1).", ["E1"], ev).ok);
  ok(checkText("Market cap is $1.2B (E1).", ["E1"], ev).ok);
  ok(checkText("Volume 12,345.68 (E1).", ["E1"], ev).ok);
  ok(checkText("Top 10 hold 45.2% (E1).", ["E1"], ev).ok);
  ok(checkText("Ratio 0.46 equals 45.67% (E1).", ["E1"], ev).ok);
  ok(checkText("Fell 12.3% (E2).", ["E2"], ev).ok, "negative value shown without sign");
});

test("E-calc values always count", () => {
  ok(checkText("Pools hold $3.46M.", ["E1"], ev).ok);
});

test("rejects numbers not in cited evidence", () => {
  const g = checkText("Market cap is $1.30B (E1).", ["E1"], ev);
  eq(g.ok, false); eq(g.unmatched, ["$1.30B"]);
  eq(checkText("Fell 12.3%", ["E1"], ev).ok, false, "value lives only in uncited E2");
});

test("small counts and rubric constants are free", () => {
  ok(checkText("Compared with 20 peers over 30 days; threshold $1,000,000 and 365 days.", [], ev).ok);
});

test("tidyNumbers rounds raw agent numbers for reading and leaves ids, years and suffixed values alone", () => {
  eq(tidyNumbers("Liquidity of $130447.1444 and 71.0232% held by the top 10."), "Liquidity of $130,447 and 71.02% held by the top 10.");
  eq(tidyNumbers("Peer median market cap $1322793112.5 (E4)."), "Peer median market cap $1.32B (E4).");
  eq(tidyNumbers("Reserves 76412.18809999998 USD, turnover 15.9263."), "Reserves 76,412 USD, turnover 15.93.");
  eq(tidyNumbers("Price 0.000012345 in 2026, see D1a and E12, cap $115.07K, 1,234,567 users."), "Price 0.0000123 in 2026, see D1a and E12, cap $115.07K, 1,234,567 users.");
  eq(tidyNumbers("Mint Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk stays as is, score 35, ratio 1.00."), "Mint Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk stays as is, score 35, ratio 1.00.");
});

test("accepts verbatim high-precision floats (>12 decimals) from evidence", () => {
  const hpEv: Evidence[] = [
    {
      id: "E-calc",
      source: "computed",
      endpoint: "computed:indicators",
      fetchedAt: "",
      data: { ratio: 0.07044586538572047, top10: 54.29142207792208 },
    },
  ];
  ok(checkText("Turnover is 0.07044586538572047 with 54.29142207792208% top-10 share.", ["E-calc"], hpEv).ok);
  eq(checkText("Turnover is 0.07044586539999999.", ["E-calc"], hpEv).ok, false);
});
