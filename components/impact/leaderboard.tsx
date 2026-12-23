"use client";

import { useEffect, useMemo, useState } from "react";
import { median } from "@/lib/industry-data";
import { CompanyTable } from "@/components/impact/company-table";
import type { LeaderboardPillarSort } from "@/lib/pillar-presentation";
import { PILLAR_PRESENTATION } from "@/lib/pillar-presentation";
import { PillarAverages } from "@/components/impact/pillar-averages";
import { average } from "@/lib/industry-data";
import { compareCompanyScores } from "@/lib/scoring-engine.mjs";
import { SectionTitle } from "@/components/ui/primitives";
import { currentResearchCycle, previousPublishedResearchCycle } from "@/data/research-cycles";
import { companies } from "@/lib/data";

export function Leaderboard() {
  const leaderboardAverage = average(companies.map((company) => company.score)) ?? 0;
  const industries = new Set(companies.map((company) => company.industry)).size;
  const [sortRequest, setSortRequest] = useState<
    { mode: LeaderboardPillarSort; revision: number } | undefined
  >();
  const pillarAverages = useMemo(
    () =>
      PILLAR_PRESENTATION.map((pillar) => {
        const scores = companies
          .map((company) => company.pillars[pillar.key])
          .filter((score) => Number.isFinite(score));
        const value = average(scores);
        const leader = [...companies]
          .filter((company) => Number.isFinite(company.pillars[pillar.key]))
          .sort(
            (a, b) => b.pillars[pillar.key] - a.pillars[pillar.key] || compareCompanyScores(a, b),
          )[0];
        return value === null || !leader
          ? null
          : {
              ...pillar,
              value,
              difference: value - leaderboardAverage,
              leader,
              count: scores.length,
            };
      }).filter((item): item is NonNullable<typeof item> => item !== null),
    [leaderboardAverage],
  );

  useEffect(() => {
    if (!sortRequest) return;
    requestAnimationFrame(() =>
      document.getElementById("company-directory")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      }),
    );
  }, [sortRequest]);

  const selectPillar = (mode: LeaderboardPillarSort) =>
    setSortRequest((current) => ({ mode, revision: (current?.revision ?? 0) + 1 }));

  return (
    <section className="page-shell">
      <p className="mb-5 border-l-2 border-cyan pl-4 text-sm leading-7 text-zinc-400">
        Methodology update (v5.0) · Published scores use a uniform recalibration of the July–August
        baseline. Changes reflect grading rules rather than newly measured company performance.
      </p>
      <SectionTitle
        eyebrow="Impact500 leaderboard"
        title="Explore the leaderboard."
        text="Compare company responsibility performance, updated with each published research cycle."
      />
      <p className="mt-6 border-l-2 border-cyan pl-4 text-sm leading-6 text-slate-400">
        {currentResearchCycle.dateLabel} is {currentResearchCycle.status}. Rankings shown below are
        the last published results from {previousPublishedResearchCycle.dateLabel}; working-cycle
        values are withheld until validation is complete.
      </p>
      <div className="mt-10 grid grid-cols-2 border-y lg:grid-cols-4">
        {[
          [companies.length.toLocaleString(), "Company profiles"],
          [industries, "Industries"],
          [leaderboardAverage.toFixed(1), "Leaderboard average"],
          [median(companies.map((c) => c.score))?.toFixed(1) ?? "Data unavailable", "Median score"],
        ].map(([value, label]) => (
          <div
            className="border-b px-1 py-5 last:border-b-0 lg:border-b-0 lg:border-r lg:px-5 lg:first:pl-0 lg:last:border-r-0"
            key={label}
          >
            <strong className="display block text-3xl text-cyan md:text-4xl">{value}</strong>
            <span className="mt-2 block text-xs uppercase tracking-wider text-slate-500">
              {label}
            </span>
          </div>
        ))}
      </div>
      <PillarAverages
        items={pillarAverages}
        cycleLabel={previousPublishedResearchCycle.dateLabel}
        onSelect={selectPillar}
      />
      <div id="company-directory" className="mt-12 scroll-mt-28">
        <div className="mb-6 grid gap-4 border-t pt-6 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="text-xs uppercase tracking-[.18em] text-cyan">Full company directory</p>
            <h2 className="display mt-3 text-3xl md:text-4xl">View all companies.</h2>
          </div>
          <p className="max-w-2xl leading-7 text-slate-400">
            Search the complete company leaderboard, sort by CSR score or Fortune rank, and filter
            by industry, state, grade, company size, revenue, evidence coverage, or individual CSR
            pillars. Select any row to open its full research profile.
          </p>
        </div>
        <CompanyTable sortRequest={sortRequest} />
      </div>
    </section>
  );
}
