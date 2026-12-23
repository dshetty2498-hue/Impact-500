import { ProfileEvidence } from "@/components/impact/profile-evidence";
import { PILLAR_PRESENTATION } from "@/lib/pillar-presentation";
import { ProfileSectionNav } from "@/components/impact/profile-section-nav";
import { ProfilePeerTable } from "@/components/impact/profile-peer-table";
import { companyCount } from "@/lib/counts";
import { publicationPath } from "@/lib/publication-metadata";
import { compareCompanyScores } from "@/lib/scoring-engine.mjs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ExecutiveAvatar, EvidenceBadge } from "@/components/impact/executive";
import { companies, companyDetails, research } from "@/lib/data";
import { Badge } from "@/components/ui/primitives";
import { InteractiveLineChart, MultiRadarChart } from "@/components/impact/charts";
import { pageMetadata, serializeJsonLd, siteUrl } from "@/lib/metadata";
import { ProfileActions } from "@/components/impact/profile-actions";
import { ArrowUpRight, CheckCircle2, CircleAlert, ExternalLink, FileText } from "lucide-react";
import { ActivityTracker } from "@/components/member/activity-tracker";
import { ReadingProgress } from "@/components/impact/research-tools";
import { CompanyLogo } from "@/components/impact/company-logo";
import { average, calculateIndustryStats } from "@/lib/industry-data";
import { analystObservations, companyRiskAnalysis } from "@/lib/company-intelligence";
import { CompanyRiskAnalysis } from "@/components/impact/company-risk-analysis";
import { currentResearchCycle, researchCycles } from "@/data/research-cycles";
import { rankCompanies } from "@/lib/scoring";

// The expanded index contains 500+ detailed reports. Render profiles on demand
// instead of materializing every chart-heavy page during each deployment.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = companies.find((c) => c.slug === slug);
  return company
    ? pageMetadata(`${company.name} CSR Profile`, company.summary, `/companies/${company.slug}`)
    : pageMetadata(
        "Company profile",
        "Impact500 corporate responsibility profile.",
        `/companies/${slug}`,
      );
}
export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = companies.find((c) => c.slug === slug);
  if (!company) notFound();
  const details = companyDetails[company.slug];
  const publishedCycle =
    researchCycles.find((cycle) => cycle.id === company.publishedCycleId) ?? currentResearchCycle;
  const previousSnapshot = company.cycleHistory?.at(-2);
  const currentSnapshot = company.cycleHistory?.at(-1);
  const rankMovement =
    previousSnapshot && currentSnapshot ? previousSnapshot.rank - currentSnapshot.rank : null;
  const industryPeers = companies.filter(
    (item) => item.industry === company.industry && item.slug !== company.slug,
  );
  const industryStats = calculateIndustryStats(companies, company.industry);
  const industryAverage = industryStats.averageScore ?? company.score;
  const industryRank =
    [...companies]
      .filter((item) => item.industry === company.industry)
      .sort(compareCompanyScores)
      .findIndex((item) => item.slug === company.slug) + 1;
  const impactRank = rankCompanies(companies).find(
    (item) => item.company.slug === company.slug,
  )!.rank;
  const industryMembers = companies.filter((item) => item.industry === company.industry);
  const pillarBenchmarks = Object.keys(company.pillars).map((pillar) => ({
    pillar,
    company: company.pillars[pillar as keyof typeof company.pillars],
    industry:
      average(industryMembers.map((item) => item.pillars[pillar as keyof typeof item.pillars])) ??
      company.pillars[pillar as keyof typeof company.pillars],
  }));
  const riskAnalysis = companyRiskAnalysis(company, companies);
  const observations = analystObservations(company, companies);
  const scoreHistory = company.cycleHistory?.length
    ? company.cycleHistory.map((snapshot) => ({
        key: snapshot.cycleId,
        label: snapshot.cycleId,
        score: snapshot.score,
      }))
    : company.historicalScores.map((point) => ({
        key: String(point.year),
        label: String(point.year),
        score: point.score,
      }));
  const relatedArticles = research
    .filter((article) =>
      article.tags.some(
        (tag) =>
          tag.toLowerCase() === company.industry.toLowerCase() ||
          company.industry.toLowerCase().includes(tag.toLowerCase()),
      ),
    )
    .concat(research)
    .filter(
      (article, index, list) => list.findIndex((item) => item.slug === article.slug) === index,
    )
    .slice(0, 3);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${company.name} Corporate Responsibility Profile`,
    description: company.summary,
    url: `${siteUrl}/companies/${company.slug}`,
    dateModified: company.lastReviewed,
    creator: { "@id": `${siteUrl}/#organization` },
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: {
      "@type": "Organization",
      name: company.name,
      tickerSymbol: company.exchange ? company.ticker : undefined,
      url: company.website,
    },
    variableMeasured: [
      "Corporate responsibility score",
      "Environmental score",
      "Ethics score",
      "Philanthropy score",
      "Financial responsibility score",
    ],
  };
  return (
    <section className="page-shell tabular-nums">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <ReadingProgress />
      <ActivityTracker
        activity={{
          type: "view",
          slug: company.slug,
          title: company.name,
          href: `/companies/${company.slug}`,
        }}
      />
      <Link className="text-sm text-cyan" href="/leaderboard">
        ← Leaderboard
      </Link>
      <div className="mt-6 border-l-2 border-cyan bg-cyan/[.04] px-4 py-3 text-sm text-slate-300">
        <strong className="text-white">
          Research Cycle: {currentResearchCycle.dateLabel} ·{" "}
          {currentResearchCycle.status === "complete" ? "Complete" : "Updating"}
        </strong>
        <span className="mt-1 block text-xs leading-5 text-slate-500">
          {currentResearchCycle.status === "complete"
            ? `Methodology update (v5.0) — ${publishedCycle.dateLabel}. Uniform recalibration of existing scores; company source-review dates are retained.`
            : `Current score published in ${publishedCycle.dateLabel}. This profile remains under evidence review and will not receive a new score until validation is complete.`}
        </span>
      </div>
      <div className="mt-8 rounded-2xl border bg-panel p-6 md:p-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex min-w-0 items-start gap-4 md:gap-6">
            <CompanyLogo
              name={company.name}
              website={company.website}
              logo={company.logo}
              size="xl"
              priority
              className="shadow-xl shadow-black/20 max-sm:!size-16 max-sm:!p-2"
            />
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <Link
                href={`/industries/${company.industrySlug}`}
                className="focus-ring inline-flex"
                aria-label={`View ${company.industry} industry research`}
              >
                <Badge>{company.industry}</Badge>
              </Link>
              <h1 className="display mt-4 text-4xl md:text-5xl">{company.name}</h1>
              <p className="mt-3 text-zinc-400">
                Fortune #{company.fortuneRank ?? "—"} · {company.exchange} {company.ticker} ·{" "}
                {company.headquarters}
              </p>
              <Link href="/methodology#coverage">
                <EvidenceBadge company={company} />
              </Link>
              <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-zinc-500">CEO</dt>
                  <dd className="mt-1 flex items-center gap-2 font-medium text-white">
                    <ExecutiveAvatar company={company} />
                    {company.executive?.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-zinc-500">Founded</dt>
                  <dd className="mt-1 font-medium text-white">{company.founded}</dd>
                  {company.founding?.modernEstablished && (
                    <dd className="mt-1 text-xs text-zinc-500">
                      Modern company established: {company.founding.modernEstablished}
                    </dd>
                  )}
                </div>
              </dl>
            </div>
          </div>
          <div className="border-l-2 border-cyan pl-6">
            <p className="text-xs uppercase tracking-wider text-zinc-400">CSR score</p>
            <div
              className="mt-3 flex size-32 flex-col items-center justify-center rounded-full border-4 border-cyan/60 bg-cyan/5"
              aria-label={`Score ${company.score} out of 100, grade ${company.grade}`}
            >
              <span className="display text-4xl">{company.score.toFixed(1)}</span>
              <span className="text-sm text-cyan">Grade {company.grade}</span>
            </div>
            <p className="mt-3 font-semibold">
              #{impactRank} of {companies.length}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Top {Math.max(0.1, (impactRank / companies.length) * 100).toFixed(1)}% · Industry #
              {industryRank} of {industryMembers.length}
            </p>
          </div>
        </div>
        <p className="mt-10 text-xs uppercase tracking-[.18em] text-cyan">Executive summary</p>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-zinc-300 md:text-xl">
          {company.executiveSummary ?? company.summary}
        </p>
      </div>
      <dl className="mt-4 flex gap-8 overflow-x-auto rounded-xl border bg-panel p-5 text-sm tabular-nums">
        {[
          ["Score", company.score.toFixed(1)],
          ["Rank", `#${impactRank}`],
          ["Industry rank", `#${industryRank}`],
          ["Revenue", company.revenueBillions > 0 ? `$${company.revenueBillions.toFixed(1)}B` : ""],
          ["Employees", company.employees > 0 ? company.employees.toLocaleString("en-US") : ""],
          ["Last reviewed", company.lastReviewed],
        ]
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="shrink-0">
              <dt className="text-xs text-zinc-500">{label}</dt>
              <dd className="mt-2 font-semibold">{value}</dd>
            </div>
          ))}
      </dl>
      <div className="mt-7">
        <ProfileActions name={company.name} slug={company.slug} />
      </div>
      <ProfileSectionNav />
      <section id="overview" className="mt-14 grid scroll-mt-40 gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <article className="surface-card">
          <p className="text-xs uppercase tracking-[.18em] text-cyan">Company overview</p>
          <h2 className="display mt-3 text-3xl">Business context and responsibility.</h2>
          <p className="mt-6 leading-8 text-zinc-300">{company.overview ?? company.summary}</p>
        </article>
        <article id="leadership" className="surface-card scroll-mt-40">
          <p className="text-xs uppercase tracking-[.18em] text-cyan">Executive leadership</p>
          <div className="mt-6 flex items-start gap-4">
            <ExecutiveAvatar company={company} large />
            <div>
              <h2 className="text-xl font-semibold">{company.executive?.name}</h2>
              <p className="mt-1 text-sm text-cyan">{company.executive?.title}</p>
              {company.executive?.appointedYear && (
                <p className="mt-1 text-xs text-zinc-400">
                  Appointed {company.executive.appointedYear}
                </p>
              )}
            </div>
          </div>
          {company.executive?.photo && (
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              <a className="underline" href={company.executive.photo.url}>
                Photo · {company.executive.photo.credit}
              </a>{" "}
              ·{" "}
              {company.executive.photo.licenseUrl ? (
                <a className="underline" href={company.executive.photo.licenseUrl}>
                  {company.executive.photo.license}
                </a>
              ) : (
                company.executive.photo.license
              )}{" "}
              · Square crop
            </p>
          )}
          {company.executive?.biography && (
            <p className="mt-5 text-sm leading-7 text-zinc-400">{company.executive.biography}</p>
          )}
          <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4 text-xs">
            <span
              className={
                company.executive?.status === "verified" ? "text-emerald-400" : "text-amber-400"
              }
            >
              {company.executive?.status === "verified"
                ? "Source verified"
                : "Verification in progress"}
            </span>
            <a
              href={company.executive?.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="focus-ring inline-flex items-center gap-1.5 text-cyan hover:text-white"
            >
              Leadership source <ExternalLink className="size-3" />
            </a>
          </div>
        </article>
      </section>
      <div
        id="performance"
        className="mt-14 grid scroll-mt-40 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]"
      >
        <div className="surface-card">
          <InteractiveLineChart
            area
            title="Historical score"
            description="Impact500 score across published research cycles."
            data={scoreHistory}
            series={[{ key: "score", label: "Score" }]}
          />
        </div>
        <div className="surface-card">
          <MultiRadarChart
            title="Pillar performance"
            description="Company, industry and published index averages."
            data={pillarBenchmarks.map((item) => ({
              subject: item.pillar,
              company: item.company,
              industry: item.industry,
              index:
                average(
                  companies.map((peer) => peer.pillars[item.pillar as keyof typeof peer.pillars]),
                ) ?? 0,
            }))}
            series={[
              { key: "company", label: company.name, color: "#6fb6c4" },
              { key: "industry", label: "Industry", color: "#86efac" },
              { key: "index", label: "Index", color: "#fbbf24" },
            ]}
          />
        </div>
      </div>
      <section id="pillars" aria-labelledby="pillar-heading" className="mt-5 scroll-mt-40">
        <h2 id="pillar-heading" className="sr-only">
          CSR pillar scores
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(company.pillars).map(([pillar, value]) => (
            <article
              key={pillar}
              className="surface-card p-6"
              style={{
                borderTopColor: PILLAR_PRESENTATION.find((item) => item.key === pillar)?.color,
                borderTopWidth: 2,
              }}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-sm font-semibold text-slate-300">{pillar}</h3>
                <strong className="text-2xl text-cyan">{value}</strong>
              </div>
              <div
                role="meter"
                aria-label={`${pillar} score`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={value}
                className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10"
              >
                <span
                  className="score-fill block h-full rounded-full bg-gradient-to-r from-accent to-cyan"
                  style={{ width: `${value}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-zinc-400">
                {(
                  value -
                  (pillarBenchmarks.find((item) => item.pillar === pillar)?.industry ?? value)
                ).toFixed(1)}{" "}
                vs. industry average
              </p>
              <p className="mt-2 text-xs text-zinc-500">
                Industry rank #
                {[...industryMembers]
                  .sort(
                    (a, b) =>
                      b.pillars[pillar as keyof typeof b.pillars] -
                        a.pillars[pillar as keyof typeof a.pillars] ||
                      (a.fortuneRank ?? Infinity) - (b.fortuneRank ?? Infinity),
                  )
                  .findIndex((item) => item.slug === company.slug) + 1}{" "}
                · Percentile{" "}
                {Math.round(
                  (companies.filter(
                    (item) => item.pillars[pillar as keyof typeof item.pillars] < value,
                  ).length /
                    companies.length) *
                    100,
                )}
              </p>
            </article>
          ))}
        </div>
      </section>
      <dl className="mt-5 grid gap-4 rounded-2xl border bg-panel p-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <Stat
          label={company.exchange ? "Ticker" : "Ownership"}
          value={[company.exchange, company.ticker].filter(Boolean).join(" · ")}
        />
        <Stat label="CEO" value={company.executive!.name} />
        {company.founded && (
          <Stat
            label="Founded"
            value={String(company.founded)}
            href={company.founding?.sourceUrl}
          />
        )}
        {company.employees > 0 && (
          <Stat label="Employees" value={company.employees.toLocaleString()} />
        )}
        <Stat label="Revenue" value={`$${company.revenueBillions}B`} />
        {!!company.marketCapBillions && (
          <Stat
            label="Market cap · Fortune snapshot"
            value={"$" + company.marketCapBillions + "B"}
          />
        )}
        <Stat label="Industry rank" value={`#${industryRank}`} />
        <Stat label="Impact500 rank" value={`#${impactRank}`} />
        <Stat
          label={`Fortune ${company.fortuneRankYear}`}
          value={company.fortuneRank ? `#${company.fortuneRank}` : "Not ranked"}
        />
        <Stat
          label="State"
          value={company.headquarters.split(", ").at(-1) ?? company.headquarters}
        />
        <Stat
          label="Website"
          value={new URL(company.website).hostname.replace("www.", "")}
          href={company.website}
        />
      </dl>
      <p className="mt-3 text-xs text-zinc-500">
        Workforce, revenue and market data reflect the Fortune {company.fortuneRankYear} snapshot.
        Leadership and listing information was checked on {company.executive?.verifiedAt}. Scores
        include modeled baseline values.
      </p>
      <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <article className="surface-card">
          <p className="text-xs uppercase tracking-wider text-cyan">Industry overview</p>
          <h2 className="mt-5 text-2xl font-semibold">
            <Link href={`/industries/${company.industrySlug}`} className="hover:text-cyan">
              {company.industry} responsibility context
            </Link>
          </h2>
          <p className="mt-4 leading-7 text-zinc-400">
            The published {company.industry.toLowerCase()} cohort contains{" "}
            {companyCount(industryMembers.length)} with an average CSR score of{" "}
            {industryAverage.toFixed(1)}. Comparisons emphasize disclosure quality, verified
            outcomes, and sector-specific operating risks.
          </p>
        </article>
        <article className="surface-card">
          <p className="text-xs uppercase tracking-wider text-cyan">Competitive position</p>
          <h2 className="mt-5 text-2xl font-semibold">
            Ranked #{industryRank} in its published peer group.
          </h2>
          <p className="mt-4 leading-7 text-zinc-400">
            {company.name} scores {Math.abs(company.score - industryAverage).toFixed(1)} points{" "}
            {company.score >= industryAverage ? "above" : "below"} its industry average.{" "}
            {rankMovement === null
              ? "Score and rank movement remain unavailable until a second validated cycle snapshot is published."
              : `Methodology update (v5.0): its score moved ${company.change >= 0 ? "+" : ""}${company.change.toFixed(1)} points and its index rank moved ${rankMovement >= 0 ? "+" : ""}${rankMovement} places from the prior cycle.`}
          </p>
        </article>
      </section>
      <section className="mt-16">
        <p className="text-xs uppercase tracking-[.18em] text-cyan">Industry benchmarks</p>
        <h2 className="display mt-3 text-4xl">Performance against published peers.</h2>
        <div className="mt-7 overflow-hidden rounded-[1.5rem] border bg-panel">
          {pillarBenchmarks.map((item) => (
            <div
              key={item.pillar}
              className="grid gap-3 border-b p-5 last:border-0 sm:grid-cols-[1fr_2fr_auto] sm:items-center"
            >
              <strong>{item.pillar}</strong>
              <div className="relative h-2 overflow-visible rounded-full bg-white/10">
                <span
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-cyan"
                  style={{ width: `${item.company}%` }}
                />
                <span
                  className="absolute inset-y-[-3px] w-px bg-white"
                  style={{ left: `${item.industry}%` }}
                />
              </div>
              <span className="text-sm text-zinc-400">
                {item.company} <small>vs {item.industry.toFixed(1)}</small>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          White markers show the published industry average.
        </p>
      </section>
      <section className="mt-16">
        <p className="text-xs uppercase tracking-[.18em] text-cyan">
          Opportunities for improvement
        </p>
        <h2 className="display mt-3 text-4xl">Forward-looking priorities.</h2>
        <p className="mt-4 max-w-3xl leading-7 text-zinc-400">
          These recommendations reflect sector best practices and research priorities. They are
          constructive opportunities, not claims that a program is absent or that current
          performance is deficient.
        </p>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {company.opportunities?.map((item, index) => (
            <article key={item} className="surface-card flex gap-4">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-cyan/30 bg-cyan/10 text-xs font-semibold text-cyan">
                {index + 1}
              </span>
              <p className="leading-7 text-zinc-300">{item}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border p-6">
          <h2 className="font-semibold">Strengths</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            {company.strengths.filter(Boolean).slice(0, 2).join(" ")}
          </p>
        </article>
        <article className="rounded-2xl border p-6">
          <h2 className="font-semibold">Watch areas</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            {company.weaknesses.filter(Boolean).slice(0, 2).join(" ")}
          </p>
        </article>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <article className="rounded-2xl border bg-panel p-6">
          <p className="text-xs uppercase tracking-wider text-cyan">Industry context</p>
          <strong className="display mt-5 block text-4xl">{industryAverage.toFixed(1)}</strong>
          <p className="mt-2 text-sm text-zinc-500">{company.industry} average</p>
          <p
            className={`mt-5 text-sm ${company.score >= industryAverage ? "text-emerald-400" : "text-amber-400"}`}
          >
            {company.score >= industryAverage ? "Above" : "Below"} sector average by{" "}
            {Math.abs(company.score - industryAverage).toFixed(1)} points
          </p>
        </article>
        <article className="rounded-2xl border bg-panel p-6">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-emerald-400">
            <CheckCircle2 className="size-4" />
            Key strengths
          </p>
          <ul className="mt-5 space-y-3">
            {details.strengths.map((item) => (
              <li key={item} className="text-sm leading-6 text-zinc-300">
                {item}
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border bg-panel p-6">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-amber-400">
            <CircleAlert className="size-4" />
            Watch areas
          </p>
          <ul className="mt-5 space-y-3">
            {details.weaknesses.map((item) => (
              <li key={item} className="text-sm leading-6 text-zinc-300">
                {item}
              </li>
            ))}
          </ul>
        </article>
      </div>
      <section className="mt-16">
        <p className="text-xs uppercase tracking-[.18em] text-cyan">Historical timeline</p>
        <h2 className="display mt-3 text-4xl">Score history and CSR milestones.</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scoreHistory.map((point, index) => {
            const previous = scoreHistory[index - 1];
            const delta = previous ? point.score - previous.score : null;
            const milestoneIndex = index - (scoreHistory.length - company.initiatives.length);
            const milestone = milestoneIndex >= 0 ? company.initiatives[milestoneIndex] : undefined;
            return (
              <li key={point.key} className="surface-card">
                <span className="text-xs text-cyan">{point.label}</span>
                <strong className="display mt-4 block text-4xl">{point.score.toFixed(1)}</strong>
                <p className="mt-3 text-sm text-zinc-400">
                  {delta === null
                    ? "Baseline research cycle established."
                    : `${delta >= 0 ? "+" : ""}${delta.toFixed(1)} points from prior cycle.`}
                </p>
                {milestone && (
                  <p className="mt-5 border-t pt-4 text-xs leading-5 text-zinc-500">
                    Milestone: {milestone.title}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </section>
      {!!company.cycleHistory?.length && (
        <section className="mt-12 overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm tabular-nums">
            <caption className="p-5 text-left font-semibold">Published cycle history</caption>
            <thead>
              <tr>
                {["Cycle", "Methodology", "Score", "Rank", "Grade"].map((label) => (
                  <th scope="col" key={label} className="p-4">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {company.cycleHistory.map((snapshot) => (
                <tr key={snapshot.cycleId} className="border-t">
                  <th scope="row" className="p-4">
                    {researchCycles.find((cycle) => cycle.id === snapshot.cycleId)?.dateLabel ??
                      snapshot.cycleId}
                  </th>
                  <td className="p-4">
                    {researchCycles.find((cycle) => cycle.id === snapshot.cycleId)
                      ?.methodologyVersion ?? "—"}
                  </td>
                  <td className="p-4">{snapshot.score.toFixed(1)}</td>
                  <td className="p-4">#{snapshot.rank}</td>
                  <td className="p-4">{snapshot.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <ProfilePeerTable rows={industryMembers} selected={company.slug} />
      <section id="initiatives" className="mt-16 scroll-mt-40">
        <p className="text-xs uppercase tracking-[.18em] text-cyan">CSR initiatives</p>
        <h2 className="display mt-3 text-4xl">Programs under review.</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {details.initiatives.map((initiative, index) => (
            <article className="rounded-2xl border bg-panel p-6" key={initiative.title}>
              <span className="text-xs text-zinc-600">0{index + 1}</span>
              <h3 className="mt-6 text-xl font-semibold">{initiative.title}</h3>
              <p className="mt-3 leading-7 text-zinc-400">{initiative.detail}</p>
            </article>
          ))}
          {!details.initiatives.length && (
            <p className="rounded-2xl border bg-panel p-6 text-zinc-400">
              Review the{" "}
              <a className="text-cyan underline" href="#sources">
                source documents
              </a>{" "}
              for company-reported programs and commitments.
            </p>
          )}
        </div>
      </section>
      <ProfileEvidence company={company} />
      <CompanyRiskAnalysis
        companyName={company.name}
        profile={riskAnalysis.profile}
        risks={riskAnalysis.risks}
      />
      <section className="mt-16" aria-labelledby="analyst-observations-title">
        <p className="text-xs uppercase tracking-[.18em] text-cyan">Analyst observation</p>
        <h2 id="analyst-observations-title" className="display mt-3 text-4xl">
          Analyst Observations
        </h2>
        <p className="mt-4 max-w-3xl leading-7 text-zinc-400">
          Research-based interpretation of the current Impact500 dataset. These observations are
          analytical judgments, not company-reported facts.
        </p>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {observations.map((observation, index) => (
            <article className="rounded-2xl border bg-panel p-6" key={observation.label}>
              <span className="text-xs text-zinc-600">AO-{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 font-semibold text-cyan">{observation.label}</h3>
              <p className="mt-3 leading-7 text-zinc-300">{observation.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="news" className="mt-20 scroll-mt-40">
        <p className="text-xs uppercase tracking-[.18em] text-cyan">Recent intelligence</p>
        <h2 className="display mt-3 text-4xl md:text-5xl">News and platform updates.</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {company.recentNews.map((item) => (
            <article key={item.headline} className="premium-card group">
              <span className="text-xs uppercase tracking-wider text-cyan">
                {item.publication ?? "Company update"} · {item.publishedAt}
              </span>
              <h3 className="mt-5 text-xl font-semibold leading-snug transition group-hover:text-cyan">
                {item.headline}
              </h3>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{item.summary}</p>
              {item.url && (
                <a
                  href={item.url}
                  target={item.url.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="focus-ring mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan hover:text-white"
                >
                  {item.status === "sample" ? "Research methodology" : "Original source"}
                  <ExternalLink className="size-3.5" />
                </a>
              )}
            </article>
          ))}
          {!company.recentNews.length && (
            <p className="rounded-2xl border bg-panel p-6 text-zinc-400">
              See the{" "}
              <a className="text-cyan underline" href="#sources">
                company disclosures
              </a>{" "}
              and relevant research below.
            </p>
          )}
        </div>
        <div className="mt-12 border-t pt-8">
          <p className="text-xs uppercase tracking-[.18em] text-cyan">Related research articles</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {relatedArticles.map((article) => (
              <Link
                key={article.slug}
                href={publicationPath(article.slug)}
                className="premium-card group"
              >
                <span className="text-xs uppercase tracking-wider text-cyan">
                  {article.category} · {article.read}
                </span>
                <h3 className="mt-5 text-xl font-semibold leading-snug group-hover:text-cyan">
                  {article.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">{article.excerpt}</p>
                <span className="mt-5 inline-flex text-sm font-semibold text-cyan">
                  Read more →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section
        id="sources"
        className="mt-20 grid scroll-mt-40 gap-8 border-t pt-12 lg:grid-cols-[1.2fr_.8fr]"
      >
        <div>
          <p className="text-xs uppercase tracking-[.18em] text-cyan">Source citations</p>
          <h2 className="display mt-3 text-4xl">Research sources.</h2>
          <ol className="mt-7 divide-y overflow-hidden rounded-2xl border bg-panel">
            {[
              ...details.sources,
              ...(company.founding
                ? [
                    {
                      title: company.founding.sourceTitle,
                      publisher: "Open company-history reference",
                      year: company.founding.year,
                      url: company.founding.sourceUrl,
                      accessed: company.founding.verifiedAt,
                    },
                  ]
                : []),
            ].map((source, index) => (
              <li className="flex gap-4 p-5" key={source.title}>
                <FileText className="mt-1 size-4 shrink-0 text-cyan" />
                <span>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring block text-sm font-semibold hover:text-cyan"
                  >
                    {source.title}
                  </a>
                  <span className="mt-1 block text-xs text-zinc-500">
                    {source.publisher} · {source.year} · Accessed {source.accessed} · Source{" "}
                    {index + 1}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-10">
          <div>
            <p className="text-xs uppercase tracking-[.18em] text-cyan">Key documents</p>
            <div className="mt-7 space-y-3">
              {company.keyDocuments?.map((document) => (
                <a
                  key={document.title}
                  href={document.url}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring flex items-center justify-between rounded-xl border bg-panel p-4 hover:border-cyan/30"
                >
                  <span>
                    <strong className="block text-sm">{document.title}</strong>
                    <small className="text-zinc-500">
                      {document.publisher} ·{" "}
                      {document.status === "verified"
                        ? "Verified destination"
                        : "Document discovery link"}
                    </small>
                  </span>
                  <ExternalLink className="size-4 text-cyan" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[.18em] text-cyan">Related companies</p>
            <div className="mt-7 space-y-3">
              {(industryPeers.length
                ? industryPeers
                : companies.filter((item) => item.slug !== company.slug)
              )
                .slice(0, 3)
                .map((peer) => (
                  <Link
                    key={peer.slug}
                    href={`/companies/${peer.slug}`}
                    className="focus-ring flex items-center justify-between rounded-xl border bg-panel p-4 hover:border-cyan/30"
                  >
                    <span className="flex items-center gap-3">
                      <CompanyLogo name={peer.name} website={peer.website} logo={peer.logo} />
                      <span>
                        <strong className="block">{peer.name}</strong>
                        <small className="text-zinc-500">{peer.industry}</small>
                      </span>
                    </span>
                    <ArrowUpRight className="size-4 text-cyan" />
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}

function Stat({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div>
      <dt className="text-xs text-zinc-600">{label}</dt>
      <dd className="mt-2 truncate font-semibold">
        {href ? (
          <a href={href} target="_blank" rel="noreferrer" className="text-cyan hover:underline">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
