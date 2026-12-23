import fs from "node:fs";
import { V5_RUBRIC, calculateV5Assessment } from "../lib/methodology-v5.mjs";
const records = fs
  .readFileSync("research/cycles/2026-nov-dec/assessments.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const results = records.map((record) => ({
  slug: record.companySlug,
  ...calculateV5Assessment(record, { Environmental: null, "Financial responsibility": null }),
}));
const publishable = results.filter((result) => result.publishable).length;
const report = {
  methodology: "5.0",
  companies: records.length,
  publishable,
  publicationBlocked: publishable !== 500,
  reason:
    "Existing assessment templates lack reviewed indicator evidence. Environmental and Financial inputs must be preserved from the validated baseline before an actual rescore.",
  rubric: V5_RUBRIC,
  ethicsMean: results.reduce((sum, r) => sum + r.pillars.Ethics, 0) / records.length,
  philanthropyMean: results.reduce((sum, r) => sum + r.pillars.Philanthropy, 0) / records.length,
};
fs.writeFileSync("research/methodologies/v5-audit.json", JSON.stringify(report, null, 2) + "\n");
fs.writeFileSync(
  "RESCORE_REPORT.md",
  `# Methodology v5.0 evidence audit\n\nStatus: publication blocked; v4.2 remains the published score cycle.\n\nAssessed ${records.length} existing cycle records; ${publishable} are publishable. All 500 templates lack reviewed criterion evidence. Under the candidate rubric, missing Ethics and Philanthropy evidence earns 0 verified points; this is an evidence-coverage result, not a conclusion about company conduct or investment. The candidate means are therefore Ethics ${report.ethicsMean.toFixed(1)} and Philanthropy ${report.philanthropyMean.toFixed(1)}, versus requested calibration targets 63.7 and 82.1.\n\nEnvironmental and Financial Responsibility are unchanged in production. Their validated baseline has not been joined into this audit. Overall averages, 20 biggest rank movements in each direction, grade distributions and the mean reconciliation cannot be reported until a complete evidence-backed rescore is available. No new ranks or cycle-completion claims were published.\n\n## Candidate thresholds\n\n\`\`\`json\n${JSON.stringify(V5_RUBRIC, null, 2)}\n\`\`\`\n\nThese thresholds are uncalibrated. Current-period documented conduct issues use the full severity deduction; prior-period issues use half. Only sourced issues with an explicit severity and recency enter deductions. Policy-only Ethics credit is capped at 20; self-reported observations are capped at 70. Community giving reaches full relative-giving credit at 1% of revenue or 5% of pre-tax profit. Criterion and source verification must precede publication.\n`,
);
console.log(
  JSON.stringify({
    companies: records.length,
    publishable,
    ethicsMean: report.ethicsMean,
    philanthropyMean: report.philanthropyMean,
  }),
);
