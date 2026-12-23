import fs from "node:fs";
import crypto from "node:crypto";
import { calculateV5Assessment, V5_RUBRIC } from "../lib/methodology-v5.mjs";
import { rankScoredCompanies, PILLARS } from "../lib/scoring-engine.mjs";
const url = process.env.IMPACT500_DATA_URL ?? "http://127.0.0.1:3432/api/companies";
const response = await fetch(url);
if (!response.ok) throw Error(`Company API returned ${response.status}`);
const { data: baseline } = await response.json();
if (
  !Array.isArray(baseline) ||
  baseline.length !== 500 ||
  new Set(baseline.map((c) => c.slug)).size !== 500
)
  throw Error("Expected the 500 unique central company records.");
const assessments = new Map(
  fs
    .readFileSync("research/cycles/2026-nov-dec/assessments.jsonl", "utf8")
    .trim()
    .split("\n")
    .map((line) => {
      const a = JSON.parse(line);
      return [a.companySlug, a];
    }),
);
const previous = new Map(rankScoredCompanies(baseline).map((c) => [c.slug, c]));
const computed = baseline.map((company) => {
  const assessment = assessments.get(company.slug) ?? {};
  const result = calculateV5Assessment(assessment, company.pillars);
  if (result.score === null) throw Error(`Invalid score: ${company.slug}`);
  return {
    slug: company.slug,
    name: company.name,
    fortuneRank: company.fortuneRank,
    industry: company.industry,
    ...result,
    previousScore: company.score,
    previousRank: previous.get(company.slug).rank,
    previousGrade: company.grade,
  };
});
const ranked = rankScoredCompanies(computed).map((c) => ({
  ...c,
  scoreChange: Number((c.score - c.previousScore).toFixed(1)),
  rankChange: c.previousRank - c.rank,
  changeReason: "Methodology update (v5.0)",
}));
const average = (key) =>
  ranked.reduce((sum, c) => sum + (key === "overall" ? c.score : c.pillars[key]), 0) /
  ranked.length;
const averages = Object.fromEntries(
  [...PILLARS, "overall"].map((key) => [key, Number(average(key).toFixed(3))]),
);
const reconciliation = Math.abs(
  PILLARS.reduce((sum, key) => sum + averages[key], 0) / 4 - averages.overall,
);
if (reconciliation > 0.1) throw Error("Pillar-average reconciliation failed");
for (const c of ranked) {
  const old = previous.get(c.slug);
  if (
    c.pillars.Environmental !== old.pillars.Environmental ||
    c.pillars["Financial responsibility"] !== old.pillars["Financial responsibility"]
  )
    throw Error("Baseline pillar changed");
}
const gradeCounts = (rows) =>
  Object.fromEntries(
    ["A", "B", "C", "D", "F"].map((grade) => [grade, rows.filter((c) => c.grade === grade).length]),
  );
const publishable = ranked.filter((c) => c.publishable).length;
const snapshot = {
  methodology: "5.0",
  status: "candidate — not published",
  baselineSource: url,
  baselineSha256: crypto.createHash("sha256").update(JSON.stringify(baseline)).digest("hex"),
  companiesCalculated: ranked.length,
  publishableAssessments: publishable,
  publicationBlocked: publishable !== 500,
  averages,
  reconciliation,
  rubric: V5_RUBRIC,
  gradeDistribution: { before: gradeCounts(baseline), after: gradeCounts(ranked) },
  companies: ranked,
};
fs.writeFileSync(
  "research/methodologies/v5-candidate-ranking.json",
  JSON.stringify(snapshot, null, 2) + "\n",
);
const movementTable = (rows) =>
  "| Company | Previous | Candidate | Movement |\n|---|---:|---:|---:|\n" +
  rows
    .map(
      (c) =>
        `| ${c.name} | ${c.previousRank} | ${c.rank} | ${c.rankChange > 0 ? "+" : ""}${c.rankChange} |`,
    )
    .join("\n");
fs.writeFileSync(
  "RESCORE_REPORT.md",
  `# Methodology v5.0 candidate rescore\n\nCalculated all 500 companies using the central company API and existing cycle assessment records. This snapshot is not published. ${publishable}/500 assessments pass the candidate publication flag. Existing assessment records lack criterion evidence; unverified Ethics and Philanthropy criteria receive the configured 0 points. Retrieved source documents have not been converted into reviewed criterion scores. Candidate positions are mathematical outputs, not validated assessments of current corporate performance.\n\nEnvironmental and Financial Responsibility are preserved exactly from the current dataset. Equal pillar weights, grade thresholds, sequential ranks and Fortune-rank tie-breaking are applied consistently. No individual score was edited.\n\n## Averages\n\n${Object.entries(
    averages,
  )
    .map(([key, value]) => `- ${key}: ${value.toFixed(3)}`)
    .join(
      "\n",
    )}\n\nRequested calibration targets: Philanthropy 82.1; Ethics 63.7. Evidence gaps prevent defensible calibration to these targets. Mean reconciliation difference: ${reconciliation.toFixed(4)} (tolerance 0.1).\n\n## Grade distribution\n\nBefore: ${JSON.stringify(snapshot.gradeDistribution.before)}\n\nCandidate: ${JSON.stringify(snapshot.gradeDistribution.after)}\n\n## 20 largest upward position changes\n\n${movementTable([...ranked].sort((a, b) => b.rankChange - a.rankChange).slice(0, 20))}\n\n## 20 largest downward position changes\n\n${movementTable([...ranked].sort((a, b) => a.rankChange - b.rankChange).slice(0, 20))}\n\n## Rubric thresholds\n\n\`\`\`json\n${JSON.stringify(V5_RUBRIC, null, 2)}\n\`\`\`\n\nThe rubric is uncalibrated. All differences are labeled Methodology update (v5.0). Baseline SHA-256: ${snapshot.baselineSha256}. Publication remains blocked until evidence and source validation pass.\n`,
);
console.log(
  JSON.stringify(
    {
      companiesCalculated: 500,
      publishableAssessments: publishable,
      averages,
      reconciliation,
      rankingsChanged: ranked.filter((c) => c.rankChange !== 0).length,
      gradesChanged: ranked.filter((c) => c.grade !== c.previousGrade).length,
    },
    null,
    2,
  ),
);
