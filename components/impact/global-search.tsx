"use client";
import { publicationPath } from "@/lib/publication-metadata";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock3, LoaderCircle, Search, TrendingUp, X } from "lucide-react";
import { companies, industries, methodologySections, news, publications, team } from "@/lib/data";
import { SectionTitle } from "@/components/ui/primitives";
import { CompanyLogo } from "@/components/impact/company-logo";

const instituteIndex = [
  [
    "Building Impact500",
    "Project history design evolution development roadmap",
    "/building-impact500",
  ],
  ["Research Team", "Founder researchers contributors team", "/team"],
  ["Impact500", "Company profiles industries publications team members", "/impact"],
  [
    "Technical Architecture",
    "Frontend backend database search hosting deployment",
    "/architecture",
  ],
  [
    "Editorial Standards",
    "Citation fact checking corrections transparency",
    "/editorial-standards",
  ],
  ["Press and Media", "Media kit brand assets press contact", "/media"],
  ["Partnerships", "Academic business research volunteer guest researchers", "/partnerships"],
].map(([title, search, href]) => ({ title, search, meta: "Institute", href }));

import stateNames from "@/data/state-names.json";
import { rankCompanies } from "@/lib/scoring";
const ranks = new Map(rankCompanies(companies).map(({ company, rank }) => [company.slug, rank]));
const index = [
  ...companies.map((c) => ({
    title: c.name,
    search: `${c.name} ${c.ticker} ${c.industry} ${c.location} ${stateNames[c.location.slice(-2) as keyof typeof stateNames]} rank ${ranks.get(c.slug)} grade ${c.grade} CSR ${c.score.toFixed(1)} ${c.ceo ?? c.executive?.name ?? ""} ${c.grade} ${c.score} ${Object.entries(
      c.pillars,
    )
      .map(([pillar, score]) => `${pillar} ${score}`)
      .join(
        " ",
      )} ${c.founded ? `founded established ${c.founded}` : "founding date unavailable"} ${c.fortuneRank ? `Fortune rank ${c.fortuneRank} Fortune ${c.fortuneRankYear}` : "private company not Fortune ranked"}`,
    meta: `Company · #${ranks.get(c.slug)} · ${c.industry} · ${c.headquarters} · Grade ${c.grade} · Fortune #${c.fortuneRank} · Founded ${c.founded ?? "unavailable"} · CSR ${c.score.toFixed(1)}`,
    href: `/companies/${c.slug}`,
    ceoName: c.executive?.name ?? "",
    companyName: c.name,
    industryName: c.industry,
    fortuneRank: c.fortuneRank,
    csrScore: c.score,
    founded: c.founded,
    logoName: c.name,
    logoWebsite: c.website,
    logoUrl: c.logo,
  })),
  ...publications.map((a) => ({
    title: a.title,
    search: `${a.title} ${a.type} ${a.category} ${a.excerpt} ${a.tags.join(" ")}`,
    meta: `${a.category} · ${a.date}`,
    href: publicationPath(a.slug),
    description: a.excerpt,
    relatedIndustry: industries.find((industry) => a.industrySlugs.includes(industry.slug))?.name,
    action: "Read Article",
  })),
  ...team.map((m) => ({
    title: m.name,
    search: `${m.name} ${m.role} ${m.bio}`,
    meta: `Team · ${m.role}`,
    href: `/team#${m.slug}`,
  })),
  ...methodologySections.map((m) => ({
    title: m.title,
    search: `${m.title} ${m.summary} methodology`,
    meta: "Methodology",
    href: `/methodology#${m.slug}`,
  })),
  ...industries.map((industry) => ({
    title: industry.name,
    search: `${industry.name} ${industry.description} ${industry.keyIssues.join(" ")}`,
    meta: "Industry research",
    href: `/industries/${industry.slug}`,
  })),
  ...news.map((item) => ({
    title: item.headline,
    search: `${item.headline} ${item.summary} ${item.category}`,
    meta: `News · ${item.category}`,
    href: `/news/${item.slug}`,
  })),
  ...instituteIndex,
];
const popular = ["MSFT", "Technology", "Grade A", "Climate", "Annual report", "Validation"];
function Highlight({ text, query }: { text: string; query: string }) {
  const position = text.toLowerCase().indexOf(query.toLowerCase());
  if (position < 0 || !query) return <>{text}</>;
  return (
    <>
      {text.slice(0, position)}
      <mark className="rounded bg-cyan/15 text-cyan">
        {text.slice(position, position + query.length)}
      </mark>
      {text.slice(position + query.length)}
    </>
  );
}
export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const deferred = useDeferredValue(query.trim().toLowerCase());
  const isFiltering = query.trim().toLowerCase() !== deferred;
  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem("impact-horizon-recent") ?? "[]"));
    } catch {
      setRecent([]);
    }
  }, []);
  const results = useMemo(
    () =>
      deferred.length < 2
        ? []
        : index
            .filter((item) => item.search.toLowerCase().includes(deferred))
            .sort(
              (a, b) =>
                Number(b.title.toLowerCase() === deferred) -
                Number(a.title.toLowerCase() === deferred),
            )
            .slice(0, 20),
    [deferred],
  );
  useEffect(() => setActive(0), [deferred]);
  const remember = (value: string) => {
    const next = [value, ...recent.filter((item) => item !== value)].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem("impact-horizon-recent", JSON.stringify(next));
    } catch {
      /* History stays in memory. */
    }
    window.dispatchEvent(
      new CustomEvent("impact-horizon:search", {
        detail: { query: value, resultCount: results.length, timestamp: Date.now() },
      }),
    );
  };
  return (
    <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 md:py-24">
      <SectionTitle
        eyebrow="Global search"
        title="Find the evidence."
        text="Search companies, industries, reports, articles, researchers, and methodology."
      />
      <div className="relative mt-10">
        {isFiltering ? (
          <LoaderCircle className="absolute left-5 top-1/2 size-5 -translate-y-1/2 animate-spin text-cyan" />
        ) : (
          <Search className="absolute left-5 top-1/2 size-5 -translate-y-1/2 text-cyan" />
        )}
        <input
          role="combobox"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setQuery("");
              return;
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActive((current) => Math.min(current + 1, results.length - 1));
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((current) => Math.max(current - 1, 0));
            }
            if (event.key === "Enter" && results[active]) {
              remember(query);
              window.location.href = results[active].href;
            }
          }}
          aria-label="Search Impact500"
          aria-controls="search-results"
          aria-activedescendant={results[active] ? `result-${active}` : undefined}
          placeholder="Try “Satya Nadella”, “Microsoft”, or “technology”…"
          aria-autocomplete="list"
          aria-expanded={deferred.length >= 2}
          className="focus-ring w-full rounded-2xl border bg-panel py-5 pl-14 pr-14 text-lg shadow-2xl shadow-black/20 hover:border-white/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="focus-ring absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
            aria-label="Clear search"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <div
        id="search-results"
        role="listbox"
        className="mt-5 overflow-hidden rounded-2xl border bg-panel"
        aria-live="polite"
        aria-busy={isFiltering}
      >
        {deferred.length >= 2 ? (
          results.length ? (
            results.map((result, index) => (
              <Link
                id={`result-${index}`}
                role="option"
                aria-selected={index === active}
                onMouseEnter={() => setActive(index)}
                onClick={() => remember(query)}
                href={result.href}
                key={`${result.meta}-${result.href}`}
                className={`focus-ring flex items-center gap-4 border-b p-5 transition duration-200 last:border-0 ${index === active ? "bg-accent/[.09]" : "hover:bg-white/[.035]"}`}
              >
                {"logoName" in result && typeof result.logoName === "string" ? (
                  <CompanyLogo
                    name={result.logoName}
                    website={
                      "logoWebsite" in result && typeof result.logoWebsite === "string"
                        ? result.logoWebsite
                        : undefined
                    }
                    logo={
                      "logoUrl" in result && typeof result.logoUrl === "string"
                        ? result.logoUrl
                        : null
                    }
                  />
                ) : null}
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-lg">
                    <Highlight text={result.title} query={query} />
                  </strong>
                  <span className="mt-1 block text-sm text-zinc-500">{result.meta}</span>
                  {"description" in result && typeof result.description === "string" ? (
                    <span className="mt-2 line-clamp-2 block text-sm text-zinc-300">
                      {result.description}
                    </span>
                  ) : null}
                  {"relatedIndustry" in result && typeof result.relatedIndustry === "string" ? (
                    <span className="mt-1 block text-xs text-zinc-500">
                      Related industry: {result.relatedIndustry} · Read Article
                    </span>
                  ) : null}
                  {"ceoName" in result && typeof result.ceoName === "string" ? (
                    <span className="mt-1 block text-sm text-zinc-300">
                      CEO: <Highlight text={result.ceoName} query={query} /> · View Company Profile
                    </span>
                  ) : null}
                </span>
                <ArrowRight className="size-4 text-zinc-600" />
              </Link>
            ))
          ) : (
            <div className="p-12 text-center">
              <p className="font-semibold text-white">No results for “{query}”.</p>
              <p className="mt-2 text-sm text-zinc-500">
                Try a company ticker, industry, research topic, or methodology term.
              </p>
            </div>
          )
        ) : (
          <div className="grid gap-px bg-white/10 sm:grid-cols-2">
            <div className="bg-panel p-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <TrendingUp className="size-4" />
                Popular searches
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {popular.map((item) => (
                  <button onClick={() => setQuery(item)} key={item} className="chip">
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-panel p-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <Clock3 className="size-4" />
                Recent searches
              </p>
              {recent.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {recent.map((item) => (
                    <button onClick={() => setQuery(item)} key={item} className="chip">
                      {item}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-zinc-600">Your recent searches will appear here.</p>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 text-xs text-zinc-500">
        <span>
          {deferred.length >= 2 ? `${results.length} results` : "Type at least two characters"}
        </span>
        <span>Use ↑ ↓ to navigate · Enter to open · Esc to clear</span>
      </div>
    </section>
  );
}
