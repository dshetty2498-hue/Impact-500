import test from "node:test";
import assert from "node:assert/strict";
import { calculateV5Assessment } from "./methodology-v5.mjs";
const baseline = { Environmental: 80, "Financial responsibility": 76 };
const observation = (score = 100) => ({
  score,
  evidence: "Reviewed record",
  sourceIds: ["s"],
  verification: "independent",
});
const assessment = () => ({
  sources: [{ id: "s" }],
  reviewer: "Research team",
  reviewedOn: "2026-12-22",
  pillars: {
    Ethics: Object.fromEntries(
      ["Commitment", "Governance", "Implementation", "Outcome", "Verification"].map((k) => [
        k,
        observation(),
      ]),
    ),
  },
});
test("Missing evidence receives unverified credit and blocks publication", () => {
  const r = calculateV5Assessment({}, baseline);
  assert.equal(r.pillars.Ethics, 0);
  assert.equal(r.pillars.Philanthropy, 0);
  assert.equal(r.publishable, false);
  assert.equal(r.pillars.Environmental, 80);
});
test("Policy evidence alone cannot produce full Ethics credit", () => {
  const a = assessment();
  delete a.pillars.Ethics.Implementation;
  delete a.pillars.Ethics.Outcome;
  assert.ok(calculateV5Assessment(a, baseline).pillars.Ethics <= 20);
});
test("Only sourced conduct deductions apply with documented recency", () => {
  const a = assessment();
  a.conductIssues = [
    { ...observation(), severity: "material", recency: "prior" },
    { ...observation(), severity: "severe", recency: "current", sourceIds: ["missing"] },
  ];
  assert.equal(calculateV5Assessment(a, baseline).pillars.Ethics, 90);
});
test("Documented community breadth, normalized giving, outcomes and assurance earn full credit", () => {
  const a = assessment();
  a.communityInvestment = {
    channels: [
      "cash",
      "inKind",
      "matching",
      "volunteering",
      "foundation",
      "communityInvestment",
      "educationWorkforce",
    ].map((type) => ({ ...observation(), type })),
    givingShareRevenue: { ...observation(), value: 0.01 },
    outcomes: observation(),
    verification: observation(),
  };
  const r = calculateV5Assessment(a, baseline);
  assert.equal(r.pillars.Philanthropy, 100);
  assert.equal(r.score, 89);
});
