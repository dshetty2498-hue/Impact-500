import config from "@/data/recalibration-v5.json";
import type { Company } from "@/lib/domain/types";
import {
  calculateOverallScore,
  gradeForScore,
  rankScoredCompanies,
} from "@/lib/scoring-engine.mjs";
const rounded = (n: number) => Number(n.toFixed(1));
const shifted = (value: number, offset: number) =>
  rounded(Math.max(0, Math.min(100, value + offset)));
export function calibrateOffset(values: number[], target: number): number {
  let low = -100,
    high = 100;
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    const average = values.reduce((sum, value) => sum + shifted(value, mid), 0) / values.length;
    if (average < target) low = mid;
    else high = mid;
  }
  const candidates = [low - 1e-8, high + 1e-8];
  const error = (offset: number) =>
    Math.abs(
      values.reduce((sum, value) => sum + shifted(value, offset), 0) / values.length - target,
    );
  return candidates.sort((a, b) => error(a) - error(b) || a - b)[0];
}
export function applyV5Recalibration(companies: Company[]): Company[] {
  const offsets = Object.fromEntries(
    Object.entries(config.targets).map(([pillar, target]) => [
      pillar,
      calibrateOffset(
        companies.map((c) => c.pillars[pillar as keyof typeof c.pillars]),
        target,
      ),
    ]),
  );
  const scored = companies.map((company) => {
    const pillars = {
      ...company.pillars,
      Philanthropy: shifted(company.pillars.Philanthropy, offsets.Philanthropy),
      Ethics: shifted(company.pillars.Ethics, offsets.Ethics),
    };
    const score = calculateOverallScore(pillars);
    return {
      ...company,
      pillars,
      score,
      grade: gradeForScore(score),
      change: rounded(score - company.score),
      publishedCycleId: config.cycleId,
    };
  });
  const ranks = new Map(rankScoredCompanies(scored).map((c) => [c.slug, c.rank]));
  return scored.map((company) => ({
    ...company,
    cycleHistory: [
      ...(company.cycleHistory ?? []),
      {
        cycleId: config.cycleId,
        cycleDate: config.publishedOn,
        score: company.score,
        grade: company.grade,
        rank: ranks.get(company.slug)!,
        pillars: { ...company.pillars },
      },
    ],
  }));
}
