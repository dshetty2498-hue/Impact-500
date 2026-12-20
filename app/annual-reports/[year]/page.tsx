import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { annual2025 } from "@/data/annual-2025";
import { annual2026 } from "@/data/annual-2026";
import { companies, industries, publications, research, team } from "@/lib/data";
import { currentResearchCycle } from "@/data/research-cycles";
import { AnnualPrint } from "@/components/impact/annual-print";

export function generateStaticParams() {
  return [{ year: "2025" }, { year: "2026" }];
}
export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const report = (await params).year === "2025" ? annual2025 : annual2026;
  return { title: report.title, description: report.tagline };
}

const sections = [
  "Mission and vision",
  "Year at a glance",
  "Impact metrics",
  "Milestones",
  "Programs and initiatives",
  "Stories and financials",
  "Team and supporters",
  "Looking ahead",
];
const published = (year: number) =>
  publications.filter((item) => item.publishedAt.startsWith(String(year)));

export default async function AnnualEdition({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  if (year !== "2025" && year !== "2026") notFound();
  const latest = year === "2026";
  const report = latest ? annual2026 : annual2025;
  const original = research.find((item) => item.slug === "annual-outlook-2025")!;
  const previousCount = published(2025).length;
  const currentCount = published(2026).length;
  const founder = team.find((member) => member.slug === "daksh-shetty");
  const stats = latest
    ? [
        [currentCount, "Catalog publications"],
        [companies.length, "Company profiles"],
        [industries.length, "Industries"],
      ]
    : [[previousCount, "Catalog publications"]];
  return (
    <article className="annual-edition page-shell">
      <Link href="/annual-reports" className="text-sm text-cyan">
        ← Annual reports
      </Link>
      <header className="mt-8 grid items-center gap-8 border-y py-8 lg:grid-cols-2">
        <div>
          <p className="editorial-kicker">{year} edition</p>
          <h1 className="display mt-4 text-4xl leading-tight sm:text-6xl">{report.title}</h1>
          <p className="mt-5 text-xl text-slate-300">{report.tagline}</p>
          {!latest && (
            <p className="mt-4 text-sm text-slate-400">
              {original.author} · <time dateTime={original.publishedAt}>{original.date}</time>
            </p>
          )}
          <div className="annual-actions mt-6">
            <AnnualPrint />
          </div>
          {latest && (
            <a
              className="annual-actions mt-3 inline-block text-sm text-cyan underline"
              href="/reports/impact-horizon-annual-report-2026.pdf"
              download
            >
              Download original 2026 PDF
            </a>
          )}
        </div>
        <figure>
          <div className="relative aspect-video overflow-hidden">
            <Image
              src={report.cover}
              alt={report.alt}
              fill
              priority
              sizes="(max-width: 1023px) 95vw, 640px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 text-xs text-slate-400">
            Cover photo via{" "}
            <a href="https://unsplash.com/license" className="underline">
              Unsplash
            </a>
            .
          </figcaption>
        </figure>
      </header>
      <nav
        aria-label="Report contents"
        className="annual-actions sticky top-[4.4rem] z-10 flex flex-wrap gap-x-4 gap-y-2 border-b bg-ink py-3 text-sm"
      >
        {sections.map((section, index) => (
          <a className="text-cyan hover:underline" key={section} href={`#annual-${index}`}>
            {section}
          </a>
        ))}
      </nav>
      <div className="mx-auto max-w-4xl">
        <Section title="From the founder">
          {latest ? (
            <>
              <blockquote className="border-l-2 border-cyan pl-5 text-xl">
                “Transparency is not a courtesy — it is a corporate obligation. Impact500 was
                founded on one conviction: that the companies shaping our world must be held to the
                highest standard of accountability.”
              </blockquote>
              <p className="display text-xl">Daksh Shetty · Founder, Impact500</p>
              <p className="text-sm text-slate-400">
                Excerpt from the founder’s letter in the original 2026 PDF.
              </p>
            </>
          ) : (
            <Missing>Signed 2025 founder letter</Missing>
          )}
        </Section>
        <Section id={0} title={sections[0]}>
          <p>
            Make corporate responsibility evidence comparable and accessible. Build a research
            institute that documents its sources and makes the limits of its findings clear.
          </p>
          {!latest &&
            original.sections.map((section) => (
              <div key={section.heading}>
                <h3 className="display text-xl text-white">{section.heading}</h3>
                <p className="mt-2">{section.body}</p>
              </div>
            ))}
        </Section>
        <Section id={1} title={sections[1]}>
          <dl className="grid gap-4 sm:grid-cols-3">
            {stats.map(([value, label]) => (
              <div key={label} className="border-t-2 border-cyan bg-panel p-5">
                <dt>{label}</dt>
                <dd className="display mt-2 text-4xl text-white">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-slate-400">
            Catalog figures use recorded publication dates. Coverage figures use the current shared
            company and industry registries.
          </p>
          <Missing>
            Audience reach, views, volunteer count, research hours
            {!latest && ", and year-end company and industry coverage"}
          </Missing>
        </Section>
        <Section id={2} title={sections[2]}>
          <figure>
            <h3 className="display text-2xl text-white">
              {latest ? "Publications by year" : "2025 catalog coverage"}
            </h3>
            <table className="mt-4 w-full border-y text-left text-sm">
              <caption className="sr-only">Publication counts by recorded publication year</caption>
              <thead>
                <tr>
                  <th scope="col" className="py-3">
                    Year
                  </th>
                  <th scope="col">Publications</th>
                </tr>
              </thead>
              <tbody>
                {(latest
                  ? [
                      [2025, previousCount],
                      [2026, currentCount],
                    ]
                  : [[2025, previousCount]]
                ).map(([label, value]) => (
                  <tr key={label} className="border-t">
                    <th scope="row" className="py-3">
                      {label}
                    </th>
                    <td>
                      <div className="flex items-center gap-3">
                        <div
                          aria-hidden="true"
                          className="h-2 rounded bg-cyan"
                          style={{
                            width: `${(value / Math.max(latest ? currentCount : previousCount, 1)) * 75}%`,
                          }}
                        />
                        {value}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <figcaption className="mt-3 text-sm text-slate-400">
              Source: Impact Horizon publication catalog, grouped by recorded publish date. This
              measures catalog output.
            </figcaption>
          </figure>
          {latest && (
            <p>
              {previousCount
                ? `↑ ${Math.round(((currentCount - previousCount) / previousCount) * 100)}% in catalog publications versus 2025.`
                : "Growth percentage unavailable without a prior-year count."}
            </p>
          )}
          {latest && (
            <p>
              The {currentResearchCycle.dateLabel} scoring review is {currentResearchCycle.status}.{" "}
              {currentResearchCycle.companiesReviewed} completed assessments are recorded for that
              cycle.
            </p>
          )}
        </Section>
        <Section id={3} title={sections[3]}>
          <ol className="divide-y border-y">
            {report.milestones.map((item) => (
              <li className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]" key={item.date}>
                <span className="text-cyan">{item.date}</span>
                <span>{item.title}</span>
              </li>
            ))}
          </ol>
          {!latest && <Missing>Additional dated 2025 milestones</Missing>}
        </Section>
        <Section id={4} title={sections[4]}>
          <div className="surface-card">
            <Link
              href={latest ? "/leaderboard" : "/research"}
              className="text-lg font-semibold text-cyan"
            >
              {latest ? "Impact500 company index" : "Annual outlook"}
            </Link>
            <p className="mt-2">
              {latest
                ? `Browse ${companies.length} company profiles and the evidence linked to each profile.`
                : original.excerpt}
            </p>
          </div>
          <Missing>Program-level outcomes and approved program photography</Missing>
        </Section>
        <Section id={5} title={sections[5]}>
          <Missing>Approved participant or partner testimonials</Missing>
          <Missing>Funding, revenue, and spending figures</Missing>
        </Section>
        <Section id={6} title={sections[6]}>
          {latest ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {team.map((member) => (
                <li className="surface-card flex items-center gap-3" key={member.slug}>
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-sm text-cyan"
                  >
                    {member.name
                      .split(" ")
                      .map((word) => word[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <span>
                    <strong className="block text-white">{member.name}</strong>
                    <span className="text-sm">{member.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Missing>Verified 2025 team roster</Missing>
          )}
          {latest && (
            <p className="text-sm text-slate-400">
              Source: current public team directory. Historical membership dates are unavailable.
            </p>
          )}
          <Missing>Confirmed partners and supporters</Missing>
        </Section>
        <Section id={7} title={sections[7]}>
          <p>{report.priorities}</p>
          <p>
            Thank you for reading and for helping make corporate responsibility research easier to
            examine.
          </p>
          <div className="annual-actions flex flex-wrap gap-3">
            <Link href="/contact" className="button-primary">
              Contact the team
            </Link>
            <Link href="/research" className="button-secondary">
              Explore research
            </Link>
          </div>
        </Section>
      </div>
      {founder && latest && (
        <p className="mx-auto max-w-4xl text-sm text-slate-400">
          Leadership source{" "}
          <Link className="underline" href="/founder">
            {founder.name}, founder profile
          </Link>
          .
        </p>
      )}
    </article>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id?: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id === undefined ? undefined : `annual-${id}`}
      className="scroll-mt-48 space-y-4 border-b py-9 text-lg leading-relaxed text-slate-300"
    >
      <h2 className="display text-3xl text-white">{title}</h2>
      {children}
    </section>
  );
}

function Missing({ children }: { children: React.ReactNode }) {
  return (
    <p className="border-l-2 border-amber-400 bg-panel p-3 text-sm text-amber-200">
      <strong>Data needed:</strong> {children}
    </p>
  );
}
