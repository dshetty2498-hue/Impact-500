# Methodology v5.0 candidate rescore

Calculated all 500 companies using the central company API and existing cycle assessment records. This snapshot is not published. 0/500 assessments pass the candidate publication flag. Existing assessment records lack criterion evidence; unverified Ethics and Philanthropy criteria receive the configured 0 points. Retrieved source documents have not been converted into reviewed criterion scores. Candidate positions are mathematical outputs, not validated assessments of current corporate performance.

Environmental and Financial Responsibility are preserved exactly from the current dataset. Equal pillar weights, grade thresholds, sequential ranks and Fortune-rank tie-breaking are applied consistently. No individual score was edited.

## Averages

- Environmental: 75.264
- Financial responsibility: 76.274
- Philanthropy: 0.000
- Ethics: 0.000
- overall: 37.909

Requested calibration targets: Philanthropy 82.1; Ethics 63.7. Evidence gaps prevent defensible calibration to these targets. Mean reconciliation difference: 0.0245 (tolerance 0.1).

## Grade distribution

Before: {"A":2,"B":90,"C":333,"D":75,"F":0}

Candidate: {"A":0,"B":0,"C":0,"D":0,"F":500}

## 20 largest upward position changes

| Company | Previous | Candidate | Movement |
|---|---:|---:|---:|
| Estee Lauder | 363 | 49 | +314 |
| Cleveland-Cliffs | 370 | 58 | +312 |
| Uber Technologies | 367 | 56 | +311 |
| UnitedHealth Group | 446 | 140 | +306 |
| American Tower | 452 | 152 | +300 |
| AbbVie | 429 | 130 | +299 |
| Expedia Group | 421 | 133 | +288 |
| GXO Logistics | 423 | 136 | +287 |
| Public Service Enterprise Group | 383 | 98 | +285 |
| Avery Dennison | 356 | 77 | +279 |
| Booz Allen Hamilton Holding | 443 | 175 | +268 |
| Aflac | 341 | 82 | +259 |
| Nucor | 368 | 116 | +252 |
| Ingram Micro Holding | 266 | 21 | +245 |
| Nasdaq | 380 | 139 | +241 |
| Halliburton | 277 | 47 | +230 |
| Packaging Corp. of America | 329 | 100 | +229 |
| Xylem | 389 | 161 | +228 |
| J.B. Hunt Transport Services | 228 | 13 | +215 |
| Wells Fargo | 318 | 103 | +215 |

## 20 largest downward position changes

| Company | Previous | Candidate | Movement |
|---|---:|---:|---:|
| Caterpillar | 71 | 389 | -318 |
| BlackRock | 89 | 406 | -317 |
| GE HealthCare Technologies | 103 | 413 | -310 |
| Wayfair | 104 | 386 | -282 |
| Molson Coors Beverage | 194 | 476 | -282 |
| Chipotle Mexican Grill | 150 | 422 | -272 |
| Land O’Lakes | 134 | 392 | -258 |
| New York Life Insurance | 108 | 363 | -255 |
| Chevron | 93 | 347 | -254 |
| Ingersoll Rand | 119 | 373 | -254 |
| US Foods Holding | 187 | 441 | -254 |
| EchoStar | 31 | 277 | -246 |
| Marriott International | 214 | 460 | -246 |
| Casey’s General Stores | 148 | 381 | -233 |
| ManpowerGroup | 235 | 461 | -226 |
| Philip Morris International | 65 | 289 | -224 |
| Palo Alto Networks | 138 | 362 | -224 |
| Alcoa | 220 | 443 | -223 |
| Lowe’s | 121 | 340 | -219 |
| Ally Financial | 165 | 384 | -219 |

## Rubric thresholds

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

The rubric is uncalibrated. All differences are labeled Methodology update (v5.0). Baseline SHA-256: cfbc4b4bbd8b6c239c521836015c1e86ef35b08ec74f3017589543bf680539b5. Publication remains blocked until evidence and source validation pass.
