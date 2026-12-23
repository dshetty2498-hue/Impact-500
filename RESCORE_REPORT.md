# Methodology v5.0 evidence audit

Status: publication blocked; v4.2 remains the published score cycle.

Assessed 500 existing cycle records; 0 are publishable. All 500 templates lack reviewed criterion evidence. Under the candidate rubric, missing Ethics and Philanthropy evidence earns 0 verified points; this is an evidence-coverage result, not a conclusion about company conduct or investment. The candidate means are therefore Ethics 0.0 and Philanthropy 0.0, versus requested calibration targets 63.7 and 82.1.

Environmental and Financial Responsibility are unchanged in production. Their validated baseline has not been joined into this audit. Overall averages, 20 biggest rank movements in each direction, grade distributions and the mean reconciliation cannot be reported until a complete evidence-backed rescore is available. No new ranks or cycle-completion claims were published.

## Candidate thresholds

```json
{
  "version": "5.0",
  "unverified": 0,
  "ethicsWeights": {
    "Commitment": 0.05,
    "Governance": 0.1,
    "Implementation": 0.35,
    "Outcome": 0.3,
    "Verification": 0.2
  },
  "selfReportedCap": 70,
  "policyOnlyCap": 20,
  "deductions": {
    "low": 5,
    "moderate": 10,
    "material": 20,
    "severe": 35
  },
  "recency": {
    "current": 1,
    "prior": 0.5
  },
  "philanthropyWeights": {
    "breadth": 0.3,
    "relativeGiving": 0.4,
    "outcomes": 0.2,
    "verification": 0.1
  },
  "givingRevenueFullCredit": 0.01,
  "givingPretaxProfitFullCredit": 0.05,
  "communityChannels": [
    "cash",
    "inKind",
    "matching",
    "volunteering",
    "foundation",
    "communityInvestment",
    "educationWorkforce"
  ]
}
```

These thresholds are uncalibrated. Current-period documented conduct issues use the full severity deduction; prior-period issues use half. Only sourced issues with an explicit severity and recency enter deductions. Policy-only Ethics credit is capped at 20; self-reported observations are capped at 70. Community giving reaches full relative-giving credit at 1% of revenue or 5% of pre-tax profit. Criterion and source verification must precede publication.

## Primary-source collection pass

Processed 500 companies. Retrieved 499 source documents across 438 companies; 62 have no retrieved document and need alternate-source discovery or retrieval fixes. All discovery excerpts remain unreviewed. These counts describe retrieval, not validated criterion assessments. Source records, hashes, access dates and errors are retained under research/evidence/v5. Two initial company review notes are recorded separately.

## Profile verification

Build, lint and TypeScript checks passed for the profile changes. A browser pass loaded 10 profiles at 390, 768, 1280 and 1600 pixels (40 loads), with no page exceptions or horizontal overflow. One H1, pillar section and peer table were present on every load. Compare preselection was added subsequently and passed lint/TypeScript; the full requested cross-site interaction and numerical consistency suite remains outstanding.
