import { calculateOverallScore, gradeForScore } from "./scoring-engine.mjs";

// Versioned separately so archived v4.2 calculations remain reproducible.
export const V5_RUBRIC = Object.freeze({
  version: "5.0",
  unverified: 0,
  ethicsWeights: {
    Commitment: 0.05,
    Governance: 0.1,
    Implementation: 0.35,
    Outcome: 0.3,
    Verification: 0.2,
  },
  selfReportedCap: 70,
  policyOnlyCap: 20,
  deductions: { low: 5, moderate: 10, material: 20, severe: 35 },
  recency: { current: 1, prior: 0.5 },
  philanthropyWeights: { breadth: 0.3, relativeGiving: 0.4, outcomes: 0.2, verification: 0.1 },
  givingRevenueFullCredit: 0.01,
  givingPretaxProfitFullCredit: 0.05,
  communityChannels: [
    "cash",
    "inKind",
    "matching",
    "volunteering",
    "foundation",
    "communityInvestment",
    "educationWorkforce",
  ],
});
const round = (value) => Number(value.toFixed(1));
const bounded = (value) => Math.max(0, Math.min(100, value));
const sourced = (entry, sources) =>
  Boolean(
    entry?.evidence?.trim() &&
    entry.sourceIds?.length &&
    entry.sourceIds.every((id) => sources.has(id)),
  );
export function calculateV5Assessment(assessment, baseline) {
  const sources = new Set((assessment.sources ?? []).map((s) => s.id));
  const ethics = assessment.pillars?.Ethics ?? {};
  const indicators = Object.entries(V5_RUBRIC.ethicsWeights).map(([name, weight]) => {
    const observation = ethics[name];
    const present = sourced(observation, sources) && Number.isFinite(observation.score);
    const verified = present && observation.verification === "independent";
    const score = present
      ? bounded(Math.min(observation.score, verified ? 100 : V5_RUBRIC.selfReportedCap))
      : V5_RUBRIC.unverified;
    return {
      name,
      score,
      weight,
      status: present ? (verified ? "Verified" : "Self-reported") : "Unverified",
      sourceIds: present ? observation.sourceIds : [],
    };
  });
  let ethicsScore = indicators.reduce((sum, row) => sum + row.score * row.weight, 0);
  if (!sourced(ethics.Implementation, sources) || !sourced(ethics.Outcome, sources))
    ethicsScore = Math.min(ethicsScore, V5_RUBRIC.policyOnlyCap);
  const deductions = (assessment.conductIssues ?? [])
    .filter(
      (issue) =>
        sourced(issue, sources) &&
        Object.hasOwn(V5_RUBRIC.deductions, issue.severity) &&
        Object.hasOwn(V5_RUBRIC.recency, issue.recency),
    )
    .map((issue) => ({
      ...issue,
      points: V5_RUBRIC.deductions[issue.severity] * V5_RUBRIC.recency[issue.recency],
    }));
  ethicsScore = round(
    bounded(ethicsScore - deductions.reduce((sum, issue) => sum + issue.points, 0)),
  );
  const community = assessment.communityInvestment ?? {};
  const channels = (community.channels ?? []).filter(
    (c) => V5_RUBRIC.communityChannels.includes(c.type) && sourced(c, sources),
  );
  const ratios = [];
  for (const [field, threshold] of [
    ["givingShareRevenue", V5_RUBRIC.givingRevenueFullCredit],
    ["givingSharePretaxProfit", V5_RUBRIC.givingPretaxProfitFullCredit],
  ]) {
    const item = community[field];
    if (sourced(item, sources) && Number.isFinite(item.value) && item.value >= 0)
      ratios.push(bounded((item.value / threshold) * 100));
  }
  const philanthropyComponents = {
    breadth: bounded(
      (new Set(channels.map((c) => c.type)).size / V5_RUBRIC.communityChannels.length) * 100,
    ),
    relativeGiving: ratios.length ? Math.max(...ratios) : V5_RUBRIC.unverified,
    outcomes:
      sourced(community.outcomes, sources) && Number.isFinite(community.outcomes.score)
        ? bounded(community.outcomes.score)
        : V5_RUBRIC.unverified,
    verification:
      sourced(community.verification, sources) &&
      community.verification.verification === "independent"
        ? 100
        : V5_RUBRIC.unverified,
  };
  const philanthropy = round(
    Object.entries(V5_RUBRIC.philanthropyWeights).reduce(
      (sum, [key, weight]) => sum + philanthropyComponents[key] * weight,
      0,
    ),
  );
  const pillars = {
    Environmental: baseline.Environmental,
    "Financial responsibility": baseline["Financial responsibility"],
    Philanthropy: philanthropy,
    Ethics: ethicsScore,
  };
  const valid = Object.values(pillars).every(
    (value) => Number.isFinite(value) && value >= 0 && value <= 100,
  );
  const score = valid ? calculateOverallScore(pillars) : null;
  return {
    pillars,
    score,
    grade: score === null ? null : gradeForScore(score),
    indicators,
    deductions,
    philanthropyComponents,
    publishable:
      valid && Boolean(assessment.reviewer?.trim() && assessment.reviewedOn && sources.size),
  };
}
