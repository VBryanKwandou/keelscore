// Runs every test file. Plain tsx, no framework. Live API calls are never made here.
import { cases } from "./harness";
import "./rubric.test";
import "./gate.test";
import "./hash.test";
import "./pipeline.test";
import "./models.test";

(async () => {
  process.env.COINGECKO_API_KEY = process.env.COINGECKO_API_KEY || "test";
  let pass = 0;
  const fails: string[] = [];
  for (const c of cases) {
    try {
      await c.fn();
      pass += 1;
      console.log(`ok   ${c.name}`);
    } catch (e) {
      fails.push(c.name);
      console.log(`FAIL ${c.name}: ${(e as Error).message}`);
    }
  }
  console.log(`\n${pass} passed, ${fails.length} failed`);
  process.exit(fails.length ? 1 : 0);
})();
