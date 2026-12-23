import fs from "node:fs";
import config from "../data/recalibration-v5.json" with { type: "json" };
import {
  rankScoredCompanies,
  gradeForScore,
  calculateOverallScore,
  PILLARS,
} from "../lib/scoring-engine.mjs";
const response = await fetch(
  process.env.IMPACT500_DATA_URL ?? "http://127.0.0.1:3433/api/companies",
);
const { data: companies } = await response.json();
if (companies.length !== 500) throw Error("Expected 500 companies");
const ranked = rankScoredCompanies(companies);
for (const c of ranked) {
  const baseline = c.cycleHistory[0],
    current = c.cycleHistory.at(-1);
  if (
    c.publishedCycleId !== config.cycleId ||
    current.rank !== c.rank ||
    c.grade !== gradeForScore(c.score) ||
    c.score !== calculateOverallScore(c.pillars)
  )
    throw Error("Score/rank inconsistency " + c.slug);
  for (const p of ["Environmental", "Financial responsibility"])
    if (c.pillars[p] !== baseline.pillars[p]) throw Error("Unchanged pillar modified");
  for (const v of Object.values(c.pillars))
    if (!Number.isFinite(v) || v < 0 || v > 100) throw Error("Invalid pillar");
}
const averages = Object.fromEntries(
  PILLARS.map((p) => [p, companies.reduce((s, c) => s + c.pillars[p], 0) / 500]),
);
const overall = companies.reduce((s, c) => s + c.score, 0) / 500;
const reconciliation = Math.abs(Object.values(averages).reduce((s, v) => s + v, 0) / 4 - overall);
for (const [p, target] of Object.entries(config.targets))
  if (Math.abs(averages[p] - target) > 0.1) throw Error("Calibration target mismatch");
if (reconciliation > 0.1) throw Error("Mean reconciliation failed");
const movements = ranked.map((c) => ({
  name: c.name,
  previous: c.cycleHistory[0].rank,
  current: c.rank,
  change: c.cycleHistory[0].rank - c.rank,
}));
const table = (rows) =>
  "| Company | Previous | Current | Movement |\n|---|---:|---:|---:|\n" +
  rows.map((c) => `| ${c.name} | ${c.previous} | ${c.current} | ${c.change} |`).join("\n");
const grades = (old) =>
  Object.fromEntries(
    ["A", "B", "C", "D", "F"].map((g) => [
      g,
      companies.filter((c) => (old ? c.cycleHistory[0].grade : c.grade) === g).length,
    ]),
  );
const summary = {
  averages,
  overall,
  reconciliation,
  companies: 500,
  rankingsChanged: movements.filter((c) => c.change !== 0).length,
  gradeChanges: companies.filter((c) => c.grade !== c.cycleHistory[0].grade).length,
  gradesBefore: grades(true),
  gradesAfter: grades(false),
};
fs.writeFileSync(
  "research/methodologies/v5-recalibration-validation.json",
  JSON.stringify(summary, null, 2) + "\n",
);
fs.writeFileSync(
  "RESCORE_REPORT.md",
  `# Published v5.0 baseline recalibration\n\nRecalculated all 500 companies from the central dataset. This is a mathematical recalibration of existing scores, not a completed new evidence review.\n\n${Object.entries(
    averages,
  )
    .map(([p, v]) => `- ${p}: ${v.toFixed(3)}`)
    .join(
      "\n",
    )}\n- Overall: ${overall.toFixed(3)}\n- Mean reconciliation difference: ${reconciliation.toFixed(4)} (tolerance 0.1)\n- Rankings changed: ${summary.rankingsChanged}\n- Grades changed: ${summary.gradeChanges}\n\n## Rule and thresholds\n\n${config.method} Targets: Philanthropy ${config.targets.Philanthropy}; Ethics ${config.targets.Ethics}. Each pillar remains 25%. Shared offsets are solved by 80-step bisection over [-100,100]; the same offset applies to every company. Scores are rounded to one decimal. No individual adjustments. Environmental and Financial Responsibility match the archived baseline exactly for all 500.\n\nHistorical baseline snapshots are retained. Movements are labeled Methodology update (v5.0). Earlier unreviewed criterion-based candidates remain internal and are not used for this publication.\n\n## Grade distribution\n\nBefore: ${JSON.stringify(summary.gradesBefore)}\n\nAfter: ${JSON.stringify(summary.gradesAfter)}\n\n## Largest upward movements\n\n${table([...movements].sort((a, b) => b.change - a.change).slice(0, 20))}\n\n## Largest downward movements\n\n${table([...movements].sort((a, b) => a.change - b.change).slice(0, 20))}\n`,
);
console.log(JSON.stringify(summary, null, 2));
