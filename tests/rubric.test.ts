import { test, eq } from "./harness";
import {
  RUBRIC, classify, computeSaw, scoreAge, scoreAttention, scoreAuthority, scoreExcessReturn, scoreGt,
  scoreLiquidity, scoreMcFdv, scoreTop10, scoreTurnover,
} from "../lib/rubric";

test("rubric has 10 indicators with EN and ID thresholds", () => {
  eq(RUBRIC.length, 10);
  for (const r of RUBRIC) eq(!!(r.thresholds.en && r.thresholds.id && r.basis && r.unit), true, r.id);
});

test("D1a liquidity boundaries", () => {
  eq(scoreLiquidity(1_000_000), 100); eq(scoreLiquidity(999_999.99), 50);
  eq(scoreLiquidity(100_000), 50); eq(scoreLiquidity(99_999.99), 0);
  eq(scoreLiquidity(null), 0); eq(scoreLiquidity(NaN), 0);
});

test("D1b turnover boundaries", () => {
  eq(scoreTurnover(0.01), 100); eq(scoreTurnover(1.0), 100); eq(scoreTurnover(0.5), 100);
  eq(scoreTurnover(0.00999), 50); eq(scoreTurnover(0.002), 50); eq(scoreTurnover(0.00199), 0);
  eq(scoreTurnover(1.0001), 50); eq(scoreTurnover(3.0), 50); eq(scoreTurnover(3.0001), 0);
  eq(scoreTurnover(0), 0); eq(scoreTurnover(null), 0);
});

test("D1c attention boundaries", () => {
  eq(scoreAttention(100_000), 100); eq(scoreAttention(99_999), 50);
  eq(scoreAttention(10_000), 50); eq(scoreAttention(9_999), 0); eq(scoreAttention(null), 0);
});

test("D2a/D2b authority", () => {
  eq(scoreAuthority(null), 100); eq(scoreAuthority("Abc"), 0); eq(scoreAuthority(undefined), 0);
});

test("D2c top-10 boundaries", () => {
  eq(scoreTop10(30), 100); eq(scoreTop10(30.01), 50); eq(scoreTop10(50), 50); eq(scoreTop10(50.01), 0); eq(scoreTop10(null), 0);
});

test("D2d gt_score boundaries", () => {
  eq(scoreGt(70), 100); eq(scoreGt(69.99), 50); eq(scoreGt(40), 50); eq(scoreGt(39.99), 0); eq(scoreGt(null), 0);
});

test("D3a excess return boundaries", () => {
  eq(scoreExcessReturn(0.0001), 100); eq(scoreExcessReturn(0), 50); eq(scoreExcessReturn(-20), 50);
  eq(scoreExcessReturn(-20.0001), 0); eq(scoreExcessReturn(null), 0);
});

test("D3b mc/fdv boundaries", () => {
  eq(scoreMcFdv(0.8), 100); eq(scoreMcFdv(0.7999), 50); eq(scoreMcFdv(0.5), 50); eq(scoreMcFdv(0.4999), 0); eq(scoreMcFdv(null), 0);
});

test("D3c age boundaries", () => {
  eq(scoreAge(365), 100); eq(scoreAge(364), 50); eq(scoreAge(90), 50); eq(scoreAge(89), 0); eq(scoreAge(null), 0);
});

test("SAW mean one decimal", () => {
  eq(computeSaw([100, 50, 0]), 50); eq(computeSaw([100, 100, 50]), 83.3);
  eq(computeSaw([100, 100, 100, 100, 100, 100, 100, 50, 0, 0]), 75); eq(computeSaw([]), 0);
});

test("classify boundaries and knockout", () => {
  eq(classify(70, false), "Healthy"); eq(classify(69.9, false), "Caution");
  eq(classify(40, false), "Caution"); eq(classify(39.9, false), "Risky");
  eq(classify(95, true), "Risky");
});
