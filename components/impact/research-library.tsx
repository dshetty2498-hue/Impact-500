"use client";
import { ReadingCard } from "@/components/reports/reading-card";
import css from "@/components/reports/publication.module.css";
import styles from "@/app/annual-reports/annual.module.css";

import { useDeferredValue, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { publications } from "@/lib/data";
import { newestFirst } from "@/lib/publication-metadata";

export function ResearchLibrary() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [year, setYear] = useState("All");
  const deferred = useDeferredValue(query.toLowerCase());
  const categories = ["All", ...new Set(publications.map((article) => article.category))];
  const years = ["All", ...new Set(publications.map((article) => article.publishedAt.slice(0, 4)))];
  const results = useMemo(
    () =>
      newestFirst(publications).filter(
        (article) =>
          (category === "All" || article.category === category) &&
          (year === "All" || article.publishedAt.startsWith(year)) &&
          `${article.title} ${article.excerpt} ${article.author} ${article.tags.join(" ")}`
            .toLowerCase()
            .includes(deferred),
      ),
    [category, deferred, year],
  );
  return (
    <div className={css.library}>
      <div className="flex flex-col gap-3 border-y py-4 sm:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <span className="sr-only">Search publications</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="form-control w-full py-3 pl-12 pr-3"
            placeholder="Search titles, authors, tags, and topics"
          />
        </label>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
          className="form-control"
        >
          {categories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          value={year}
          onChange={(event) => setYear(event.target.value)}
          aria-label="Filter by publication year"
          className="form-control"
        >
          {years.map((item) => (
            <option key={item}>{item === "All" ? "All years" : item}</option>
          ))}
        </select>
      </div>
      <p className="mt-5 text-sm text-zinc-500" aria-live="polite">
        {results.length} publication{results.length === 1 ? "" : "s"}
      </p>
      <div className={styles.related}>
        {results.map((item) => (
          <ReadingCard key={item.slug} item={item} library />
        ))}
      </div>
      {!results.length && (
        <div className="mt-5 rounded-2xl border p-12 text-center">
          <p className="font-medium">No publications found</p>
          <button
            onClick={() => {
              setQuery("");
              setCategory("All");
              setYear("All");
            }}
            className="mt-3 text-sm text-cyan"
          >
            Reset search
          </button>
        </div>
      )}
    </div>
  );
}
