export const editionPdf = (year: number) => `/reports/impact-horizon-${year}-digital-edition.pdf`;

// Estimated from the edited text of the digital editions.
export const annualReadingMinutes: Record<string, number> = {
  "annual-outlook-2025": 5,
  "impact-horizon-2026": 5,
};

export const reportPhotographs: Record<string, string> = {
  "annual-outlook-2025": "/images/annual/2025.jpg",
  "ai-accountability": "/images/research/photo-2.jpg",
  "credible-climate": "/images/research/photo-3.jpg",
  "retail-workforce-signal": "/images/research/photo-4.jpg",
  "impact-horizon-2026": "/images/annual/2026.jpg",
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
  "impact-horizon-2026": "Late sunlight reflects off the glass office towers of Manhattan",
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
