import { publicationRecords } from "@/lib/publications";
import { compareCompanyScores } from "@/lib/scoring-engine.mjs";
import {
  companyRecords,
  industryRecords,
  methodologyRecords,
  newsRecords,
  reportRecords,
  researcherRecords,
} from "@/data/platform";
import type { Company } from "@/lib/domain/types";

export type CompanyQuery = {
  query?: string;
  industry?: string;
  grade?: string;
  minScore?: number;
  maxScore?: number;
  minRevenue?: number;
  maxRevenue?: number;
  minEmployees?: number;
  minFounded?: number;
  maxFounded?: number;
  headquarters?: string;
  researchAvailable?: boolean;
  sort?:
    | "score-desc"
    | "score-asc"
    | "alphabetical"
    | "newest"
    | "improved"
    | "fortune"
    | "founded-oldest"
    | "founded-newest";
};

const normalize = (value: string) => value.trim().toLowerCase();

export function queryCompanies(filters: CompanyQuery = {}): Company[] {
  const query = normalize(filters.query ?? "");
  const rows = companyRecords.filter((company) => {
    const haystack =
      `${company.name} ${company.ticker} ${company.executive?.name ?? ""} ${company.executive?.title ?? ""} ${company.industry} ${company.headquarters} ${company.grade} ${Object.entries(
        company.pillars,
      )
        .map(([pillar, score]) => `${pillar} ${score}`)
        .join(
          " ",
        )} ${company.founded ? `founded ${company.founded}` : "founding date unavailable"} ${company.fortuneRank ? `fortune ${company.fortuneRank}` : "not ranked private"}`.toLowerCase();
    return (
      (!query || haystack.includes(query)) &&
      (!filters.industry || company.industrySlug === filters.industry) &&
      (!filters.grade || company.grade === filters.grade) &&
      (filters.minScore === undefined || company.score >= filters.minScore) &&
      (filters.maxScore === undefined || company.score <= filters.maxScore) &&
      (filters.minRevenue === undefined || company.revenueBillions >= filters.minRevenue) &&
      (filters.maxRevenue === undefined || company.revenueBillions <= filters.maxRevenue) &&
      (filters.minEmployees === undefined || company.employees >= filters.minEmployees) &&
      (filters.minFounded === undefined ||
        (company.founded !== null && company.founded >= filters.minFounded)) &&
      (filters.maxFounded === undefined ||
        (company.founded !== null && company.founded <= filters.maxFounded)) &&
      (!filters.headquarters ||
        normalize(company.headquarters).includes(normalize(filters.headquarters))) &&
      (!filters.researchAvailable || company.evidenceCoverage === "In-depth review")
    );
  });
  return rows.sort((a, b) => {
    switch (filters.sort) {
      case "score-asc":
        return a.score - b.score || compareCompanyScores(a, b);
      case "alphabetical":
        return a.name.localeCompare(b.name);
      case "newest":
        return b.lastReviewed.localeCompare(a.lastReviewed);
      case "improved":
        return b.change - a.change;
      case "fortune":
        return (a.fortuneRank ?? 9999) - (b.fortuneRank ?? 9999);
      case "founded-oldest":
        return (a.founded ?? 9999) - (b.founded ?? 9999);
      case "founded-newest":
        return (b.founded ?? 0) - (a.founded ?? 0);
      default:
        return compareCompanyScores(a, b);
    }
  });
}

export const platformRepository = {
  companies: queryCompanies,
  company: (slug: string) => companyRecords.find((item) => item.slug === slug),
  industries: () => industryRecords,
  industry: (slug: string) => industryRecords.find((item) => item.slug === slug),
  research: () => publicationRecords,
  article: (slug: string) => publicationRecords.find((item) => item.slug === slug),
  reports: () => reportRecords,
  report: (slug: string) => reportRecords.find((item) => item.slug === slug),
  news: () => newsRecords,
  researchers: () => researcherRecords,
  methodology: () => methodologyRecords,
};
