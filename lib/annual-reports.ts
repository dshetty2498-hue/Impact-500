import { annual2025 } from "@/data/annual-2025";
import { annual2026 } from "@/data/annual-2026";
import { companies, publications, team } from "@/lib/data";
import { calculateAllIndustryStats } from "@/lib/industry-data";
import { coverDescriptions, editionPdf, newestFirst } from "@/lib/publication-metadata";
import { PILLARS, PILLAR_WEIGHTS } from "@/lib/scoring-engine.mjs";

type Chapter = {
  label: string;
  title: string;
  paragraphs: string[];
};

export type Edition = {
  year: number;
  slug: string;
  headline: string;
  emphasis: string;
  tagline: string;
  credit: { name: string; place: string; href: string };
  opening: Chapter;
  quote: { text: string; attribution: string; href: string };
  analysis: Chapter & { takeaway: string };
  fieldwork: {
    label: string;
    title: string;
    intro: string;
    photo: string;
    caption: string;
    cases: {
      title: string;
      figure?: string;
      unit?: string;
      body: string[];
      link: string;
      href: string;
    }[];
    takeaway?: string;
  };
  review: {
    label: string;
    title: string;
    intro: string;
    milestones: { date: string; title: string; detail: string; href: string }[];
  };
  close: Chapter;
  sources: { title: string; note: string; href: string }[];
  related: string[];
};

export function publicationFor(slug: string) {
  const publication = publications.find((item) => item.slug === slug);
  if (!publication) throw new Error(`Unknown publication in annual report: ${slug}`);
  return publication;
}

function publishedIn(year: number) {
  return publications.filter((item) => item.publishedAt.startsWith(`${year}-`));
}

const questions = {
  Environmental: "How much energy does the facility use per shipment?",
  "Financial responsibility": "What spending supports the improvements management promised?",
  Philanthropy: "Which local needs does the grant address and who benefits?",
  Ethics: "Can workers report a safety concern and see how the company responds?",
};

export const framework = PILLARS.map((label) => ({
  label,
  value: PILLAR_WEIGHTS[label] * 100,
  question: questions[label],
}));

// Only membership is relevant here. Some historical CSR scores in the
// repository are modeled and should not be presented as research outcomes.
const groups = calculateAllIndustryStats(companies.filter((c) => c.fortuneRankYear === 2026));
export const industryGroups = [
  { label: "1–3 companies", min: 1, max: 3 },
  { label: "4–6 companies", min: 4, max: 6 },
  { label: "7–9 companies", min: 7, max: 9 },
  { label: "10+ companies", min: 10, max: Infinity },
].map(({ label, min, max }) => {
  const members = groups.filter(({ companyCount }) => companyCount >= min && companyCount <= max);
  return {
    label,
    value: members.length,
    companies: members.reduce((sum, group) => sum + group.companyCount, 0),
  };
});

export const coverage = {
  profiles: industryGroups.reduce((sum, { companies }) => sum + companies, 0),
  industries: groups.length,
  small: industryGroups[0].value,
  largest: [...groups].sort((a, b) => b.companyCount - a.companyCount)[0],
};

export const founder = team.find((member) => member.slug === "daksh-shetty");
const editions: Edition[] = [annual2025, annual2026];

function prepare(edition: Edition) {
  const entry = publicationFor(edition.slug);
  const count = publishedIn(edition.year).length;
  const prior = publishedIn(edition.year - 1).length;
  const stats = [
    ...(edition.year === 2025
      ? [
          { value: framework.length, label: "Responsibility pillars" },
          { value: edition.fieldwork.cases.length, label: "Issues examined" },
        ]
      : [
          { value: coverage.profiles, label: "Company profiles" },
          { value: coverage.industries, label: "Industries covered" },
        ]),
    ...(count ? [{ value: count, label: `Library entries in ${edition.year}` }] : []),
  ];
  const comparison = editions.some((item) => item.year === edition.year - 1)
    ? {
        rows: [
          { label: String(edition.year - 1), value: prior },
          { label: String(edition.year), value: count },
        ],
        percent: prior ? Math.round(((count - prior) / prior) * 100) : null,
      }
    : null;

  return {
    ...edition,
    type: `${edition.year} Annual Report`,
    prefix: `${edition.year} Annual Report`,
    titleAccent: edition.emphasis,
    dek: edition.tagline,
    heroImage: entry.cover,
    topic: edition.year,
    backLabel: "Annual reports",
    backHref: "/annual-reports",
    updated: edition.year === 2026 ? "December 20, 2026" : undefined,
    credit: { ...edition.credit, name: edition.credit.name + " / Unsplash" },
    publishedAt: entry.publishedAt,
    date: entry.date,
    title: entry.title,
    author: entry.author,
    cover: entry.cover,
    alt: coverDescriptions[entry.slug],
    read: entry.read,
    href: `/annual-reports/${edition.year}`,
    pdf: editionPdf(edition.year),
    stats,
    comparison,
    contents: [
      { id: "opening", label: "Overview" },
      { id: "analysis", label: edition.analysis.label },
      { id: "fieldwork", label: edition.fieldwork.label },
      { id: "publications", label: edition.review.label },
      { id: "outlook", label: edition.close.label },
      { id: "sources", label: "Sources" },
    ],
  };
}

export const annualReports = newestFirst(editions.map(prepare));
export type AnnualEdition = (typeof annualReports)[number];
export const reportFor = (year: string) =>
  annualReports.find((report) => String(report.year) === year);
