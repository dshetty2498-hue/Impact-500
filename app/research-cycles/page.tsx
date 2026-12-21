import { companyCount } from "@/lib/counts";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Clock3 } from "lucide-react";
import { researchCycles, currentResearchCycle } from "@/data/research-cycles";
import { companies } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Research cycles",
  "Version history and publication status for Impact500 company research.",
  "/research-cycles",
);

export default function ResearchCyclesPage() {
  return (
    <section className="page-shell research-document">
      <p className="editorial-kicker">Versioned research</p>
      <h1 className="display mt-5 max-w-4xl text-5xl">Research-cycle status and history</h1>
      <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-400">
        Impact500 preserves completed publications and opens a new version before source review
        begins. An updating cycle never overwrites the last published score.
      </p>

      <section className="mt-12 border-y bg-[#0d151e] p-6 md:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-cyan">
              Current cycle
            </p>
            <h2 className="display mt-3 text-3xl">{currentResearchCycle.name}</h2>
            <p className="mt-3 max-w-3xl leading-7 text-slate-400">{currentResearchCycle.note}</p>
          </div>
          <span
            className={`inline-flex w-fit items-center gap-2 border px-3 py-2 text-sm font-semibold ${
              currentResearchCycle.status === "complete"
                ? "border-emerald-400/30 text-emerald-400"
                : "border-amber-300/30 text-amber-300"
            }`}
          >
            {currentResearchCycle.status === "complete" ? (
              <CheckCircle2 className="size-4" />
            ) : (
              <Clock3 className="size-4" />
            )}
            {currentResearchCycle.status === "complete" ? "Complete" : "Updating"}
          </span>
        </div>
        <dl className="mt-8 grid gap-5 border-t pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <CycleMetric label="Review period" value={currentResearchCycle.dateLabel} />
          <CycleMetric label="Universe" value={`${companyCount(companies.length)}`} />
          <CycleMetric
            label="Evidence reviews completed"
            value={`${currentResearchCycle.companiesReviewed}`}
          />
          <CycleMetric
            label="Validated score updates"
            value={`${currentResearchCycle.companiesWithUpdatedScores}`}
          />
        </dl>
      </section>

      <section className="mt-16 border-t pt-8" aria-labelledby="cycle-reports">
        <h2 id="cycle-reports" className="display text-3xl">
          September–October disclosures
        </h2>
        <p className="mt-3 text-sm text-slate-400">
          Analysis published <time dateTime="2026-12-19">December 19, 2026</time> in the
          November–December review.
        </p>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <article id="packaging-design-and-recycling" className="space-y-4 border-t pt-5">
            <Image
              src="/images/research/photo-17.jpg"
              alt=""
              width={1200}
              height={800}
              className="aspect-video w-full object-cover"
            />
            <h3 className="text-xl font-semibold">Packaging design and actual recycling</h3>
            <p className="text-sm text-slate-400">Disclosure · October 28, 2026</p>
            <p className="leading-7 text-slate-400">
              Estée Lauder reported that 67% of its packaging was designed to be recyclable. Amcor
              reported that recyclable and recycle-ready packaging accounted for 78% of its
              production by weight in FY2026. These figures describe different product populations
              and definitions, so they cannot be used to rank the companies.
            </p>
            <p className="leading-7 text-slate-400">
              To assess actual recovery, look for collection and processing data in the markets
              where the packaging is sold. Track recycled content separately as a measure of what
              goes into the packaging.
            </p>
            <p className="text-sm text-cyan">
              <a
                className="underline"
                href="https://www.elcompanies.com/en/news-and-media/newsroom/press-releases/2026/10-28-2026"
              >
                Estée Lauder FY2026 disclosure
              </a>
              {" · "}
              <a
                className="underline"
                href="https://www.amcor.com/sustainability/sustainability-report"
              >
                Amcor FY2026 report
              </a>
            </p>
          </article>
          <article id="apparel-sourcing-evidence" className="space-y-4 border-t pt-5">
            <Image
              src="/images/research/photo-18.jpg"
              alt=""
              width={1200}
              height={800}
              className="aspect-video w-full object-cover"
            />
            <h3 className="text-xl font-semibold">Tracking apparel sourcing outcomes</h3>
            <p className="text-sm text-slate-400">Disclosure · September 15, 2026</p>
            <p className="leading-7 text-slate-400">
              Ralph Lauren’s September progress update describes support for cotton growers adopting
              regenerative practices. Its March strategy announcement identified cotton stewardship
              as a priority and described plans to expand regenerative and recycled cotton.
            </p>
            <p className="leading-7 text-slate-400">
              Later disclosures can establish whether the program is expanding by reporting grower
              participation and the share of cotton purchased through the program. Soil and water
              outcomes call for measurements against a documented baseline over multiple seasons.
            </p>
            <p className="text-sm text-cyan">
              <a className="underline" href="https://investor.ralphlauren.com/node/22646/pdf">
                September progress release
              </a>
              {" · "}
              <a
                className="underline"
                href="https://investor.ralphlauren.com/news-releases/news-release-details/ralph-lauren-announces-next-phase-its-global-citizenship"
              >
                March strategy announcement
              </a>
            </p>
          </article>
        </div>
      </section>

      <section className="mt-16 border-t pt-8" aria-labelledby="september-october-findings">
        <h2 id="september-october-findings" className="display text-3xl">
          September–October 2026 findings
        </h2>
        <p className="mt-4 max-w-3xl leading-7 text-slate-400">
          These company disclosures provide evidence for individual topics. The September–October
          cycle has no published scores or rankings.
        </p>
        <ul className="mt-6 list-disc space-y-4 pl-5 text-slate-300">
          <li>
            Estée Lauder reported a 55% reduction in water withdrawals at direct manufacturing sites
            from FY2019. The reported boundary is direct manufacturing.{" "}
            <a
              className="text-cyan underline"
              href="https://www.elcompanies.com/en/news-and-media/newsroom/press-releases/2026/10-28-2026"
            >
              Company disclosure
            </a>
          </li>
          <li>
            Amcor reported FY2026 Scope 1, 2 and 3 emissions of about 20 million metric tons of
            CO₂e, down 3% from the previous fiscal year.{" "}
            <a
              className="text-cyan underline"
              href="https://www.amcor.com/sustainability/sustainability-report"
            >
              Company report
            </a>
          </li>
          <li>
            Estée Lauder released its fiscal 2026 social impact and sustainability report on October
            28. It covers July 2025 through June 2026 and discusses progress on its 2030 goals
            across operations and the value chain.{" "}
            <a
              className="text-cyan underline"
              href="https://www.elcompanies.com/en/news-and-media/newsroom/press-releases/2026/10-28-2026"
            >
              Company announcement
            </a>
          </li>
          <li>
            Ralph Lauren reported its first year of progress against its Timeless by Design 2030
            citizenship and sustainability strategy on September 15.{" "}
            <a
              className="text-cyan underline"
              href="https://investor.ralphlauren.com/node/22646/pdf"
            >
              Investor relations release
            </a>
          </li>
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="display text-3xl">Publication history</h2>
        <div className="mt-7 divide-y border-y">
          {[...researchCycles].reverse().map((cycle) => (
            <article
              key={cycle.id}
              className="grid gap-4 py-6 md:grid-cols-[1fr_auto] md:items-center"
            >
              <div>
                <div className="flex items-center gap-3">
                  {cycle.status === "complete" ? (
                    <CheckCircle2 className="size-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Clock3 className="size-4 text-amber-300" aria-hidden="true" />
                  )}
                  <h3 className="font-semibold">{cycle.name}</h3>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-500">{cycle.note}</p>
              </div>
              <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs md:text-right">
                <div>
                  <dt className="text-slate-500">Status</dt>
                  <dd className="mt-1 text-white">
                    {cycle.status === "complete"
                      ? "Complete"
                      : cycle.status === "archived"
                        ? "Archived"
                        : "Updating"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Methodology</dt>
                  <dd className="mt-1 text-white">v{cycle.methodologyVersion}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 border-t pt-8">
        <h2 className="display text-3xl">Publication gate</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            [
              "01",
              "Evidence review",
              "Material observations require a traceable source, reporting period, and verification status.",
            ],
            [
              "02",
              "Scoring and ranking",
              "The shared engine applies the four equal pillar weights, grading thresholds, and deterministic ranking order.",
            ],
            [
              "03",
              "Integrity validation",
              "The cycle closes only after company, score, ranking, route, and cross-site consistency checks pass.",
            ],
          ].map(([number, title, body]) => (
            <li key={number} className="border-t-2 border-cyan pt-5">
              <span className="text-xs text-cyan">{number}</span>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{body}</p>
            </li>
          ))}
        </ol>
        <Link
          href="/methodology"
          className="mt-8 inline-flex text-sm font-semibold text-cyan hover:text-white"
        >
          Read the complete methodology →
        </Link>
      </section>
    </section>
  );
}

function CycleMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-2 text-xl font-semibold text-white">{value}</dd>
    </div>
  );
}
