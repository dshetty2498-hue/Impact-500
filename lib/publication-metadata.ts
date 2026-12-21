export const editionPdf = (year: number) => `/reports/impact500-${year}-digital-edition.pdf`;

import { annual2025 } from "@/data/annual-2025";
import { annual2026 } from "@/data/annual-2026";

export function readingMinutes(...content: unknown[]): number {
  function words(node: unknown): number {
    if (typeof node === "string")
      return /^https?:|^\//.test(node)
        ? 0
        : (node.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0);
    return node && typeof node === "object"
      ? Object.values(node).reduce<number>((total, v) => total + words(v), 0)
      : 0;
  }
  return Math.max(1, Math.ceil(words(content) / 230));
}
export const annualReadingMinutes: Record<string, number> = Object.fromEntries(
  [annual2025, annual2026].map((edition) => [edition.slug, readingMinutes(edition)]),
);
export const reportPhotographs: Record<string, string> = {
  "annual-outlook-2025": "/images/annual/2025.jpg",
  "ai-accountability": "/images/research/photo-2.jpg",
  "credible-climate": "/images/research/photo-3.jpg",
  "retail-workforce-signal": "/images/research/photo-4.jpg",
  "impact500-2026": "/images/annual/2026.jpg",
  "technology-outlook": "/images/research/photo-6.jpg",
  "healthcare-benchmark": "/images/research/photo-7.jpg",
  "energy-sustainability": "/images/research/photo-8.jpg",
  "retail-index": "/images/research/photo-9.jpg",
  "financial-services-outlook": "/images/research/photo-10.jpg",
  "top-100-leaders": "/images/research/photo-19.jpg",
  "most-improved": "/images/research/photo-12.jpg",
  transparency: "/images/research/photo-13.jpg",
  philanthropy: "/images/research/photo-14.jpg",
  "environmental-leadership": "/images/research/photo-15.jpg",
  "ethics-governance": "/images/research/photo-16.jpg",
};

export function formatPublicationDate(date: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

export function newestFirst<T extends { publishedAt: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export const coverDescriptions: Record<string, string> = {
  "annual-outlook-2025": "Wind turbines on a ridge above vineyards in Mölsheim at sunset",
  "ai-accountability": "Rows of equipment in a data center",
  "credible-climate": "Wind turbines in an open landscape",
  "retail-workforce-signal": "Clothing racks and displays inside a shop",
  "impact500-2026": "Late sunlight reflects off the glass office towers of Manhattan",
  "technology-outlook": "Close-up of electronic circuitry",
  "healthcare-benchmark": "Hospital building",
  "energy-sustainability": "Electricity infrastructure and power lines",
  "retail-index": "Grocery store shelves",
  "financial-services-outlook": "Financial market chart on a screen",
  "top-100-leaders": "Modern workplace interior",
  "most-improved": "Colleagues working together around a table",
  transparency: "Documents and research materials on a desk",
  philanthropy: "Volunteers at a community event",
  "environmental-leadership": "Solar panels in sunlight",
  "ethics-governance": "Colleagues collaborating in a shared workspace",
};

export function publicationPath(slug: string) {
  if (slug === "annual-outlook-2025") return "/annual-reports/2025";
  if (slug === "impact500-2026") return "/annual-reports/2026";
  return "/research/" + slug;
}
