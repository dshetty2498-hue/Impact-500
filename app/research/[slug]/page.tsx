import { researchCycles } from "@/data/research-cycles";
import { CompanyLogo } from "@/components/impact/company-logo";
import { publicationPath, coverDescriptions } from "@/lib/publication-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { publications, companies, industries } from "@/lib/data";
import { articleMetadata, serializeJsonLd, siteUrl } from "@/lib/metadata";
import { InteractiveBarChart, InteractiveRadarChart } from "@/components/impact/charts";
import { average } from "@/lib/industry-data";
import { ReportContents } from "@/components/impact/annual-print";
import {
  ReportHero,
  ReportSection,
  ThankYouBox,
  PullQuote,
  ReportFigure,
} from "@/components/reports/editorial";
import { ReadingCard } from "@/components/reports/reading-card";
import { BookmarkButton } from "@/components/member/bookmark-button";
import { ActivityTracker } from "@/components/member/activity-tracker";
import styles from "@/app/annual-reports/annual.module.css";
import css from "@/components/reports/publication.module.css";
export function generateStaticParams() {
  return publications.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = publications.find((item) => item.slug === slug);
  return article
    ? articleMetadata(article.title, article.excerpt, publicationPath(article.slug), {
        authors: [article.author],
        image: article.cover,
        publishedTime: article.publishedAt,
      })
    : {};
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "annual-outlook-2025") permanentRedirect("/annual-reports/2025");
  if (slug === "impact500-2026") permanentRedirect("/annual-reports/2026");
  const article = publications.find((item) => item.slug === slug);
  if (!article) notFound();
  return <PublicationReport article={article} />;
}

function PublicationReport({ article }: { article: (typeof publications)[number] }) {
  const slug = article.slug;
  const articleIndex = publications.findIndex((item) => item.slug === slug);
  const previous = publications[(articleIndex - 1 + publications.length) % publications.length];
  const next = publications[(articleIndex + 1) % publications.length];

  const related = article.related
    .map((itemSlug) => publications.find((item) => item.slug === itemSlug))
    .filter((item): item is (typeof publications)[number] => Boolean(item));
  const relatedReports = publications
    .filter((item) => item.isReport && item.slug !== article.slug)
    .slice(0, 2);
  const relatedCompanies = article.companySlugs
    .map((itemSlug) => companies.find((company) => company.slug === itemSlug))
    .filter((company): company is (typeof companies)[number] => Boolean(company));
  const relatedIndustries = article.industrySlugs
    .map((itemSlug) => industries.find((industry) => industry.slug === itemSlug))
    .filter((industry): industry is (typeof industries)[number] => Boolean(industry));
  const publishedCycle = researchCycles.find(
    (cycle) => cycle.id === relatedCompanies[0]?.cycleHistory?.at(-1)?.cycleId,
  );
  const pillarData = ["Environmental", "Financial responsibility", "Philanthropy", "Ethics"].map(
    (pillar) => ({
      subject: pillar === "Financial responsibility" ? "Financial" : pillar,
      value: average(
        relatedCompanies.map((company) => company.pillars[pillar as keyof typeof company.pillars]),
      )!,
    }),
  );
  const sourceCategories = [...new Set(article.sources.map((source) => source.category))];
  const citation = `${article.author}. (${article.publishedAt.slice(0, 4)}). ${article.title}. Impact500.`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": article.isReport ? "Report" : "Article",
    headline: article.title,
    description: article.excerpt,
    image: `${siteUrl}${article.cover}`,
    datePublished: article.publishedAt,
    author: { "@type": "Organization", name: article.author },
    publisher: { "@id": `${siteUrl}/#organization` },
    mainEntityOfPage: `${siteUrl}/research/${article.slug}`,
  };

  const body = (heading: string) => article.sections.find((s) => s.heading === heading)?.body ?? "";
  const prose = (text: string) =>
    text
      .trim()
      .split(/\n\s*\n/)
      .filter(Boolean)
      .map((p, i) => <p key={i}>{p}</p>);
  const chapters = [
    ["summary", "Executive summary"],
    ["design", "Research design"],
    ["methodology", "Methodology"],
    ["evidence", "Data and evidence"],
    ["findings", "Key findings"],
    ["cases", "Case studies"],
    ["analysis", "Analysis and implications"],
    ["recommendations", "Recommendations"],
    ["limitations", "Limitations"],
    ["conclusion", "Conclusion"],
    ["sources", "Notes and references"],
  ].map(([id, label]) => ({ id, label }));
  const suggested = [...new Set([...related, ...relatedReports, previous, next])];
  const more = [
    ...new Set([
      ...suggested,
      ...publications
        .filter((p) => p.slug !== slug && !suggested.includes(p))
        .slice(0, Math.max(0, 3 - suggested.length)),
    ]),
  ].filter((p) => p.slug !== slug);
  const href = publicationPath(slug);
  const chaptersBody: Record<string, React.ReactNode> = {
    summary: (
      <>
        {prose(body("Executive Summary"))}
        <PullQuote text={article.thesis} author={article.author} />
        {prose(body("Research Thesis").replace(article.thesis, ""))}
      </>
    ),
    design: (
      <>
        <dl className={css.design}>
          {[
            ["Research question", article.researchQuestion],
            ["Scope", article.scope],
            ["Data rule", article.methodologyNote],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {prose(body("Research Question and Scope").replace(article.researchQuestion, ""))}
      </>
    ),
    methodology: (
      <>
        {prose(body("Methodology"))}
        <figure className={styles.exhibit}>
          <p className={styles.kicker}>Figure 01</p>
          <h3>Evidence-to-analysis process</h3>
          <ol className={css.steps}>
            {[
              "Primary sources",
              "Structured company data",
              "Comparative calculation",
              "Bounded interpretation",
            ].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
          <figcaption>Impact500 research library · Methodology</figcaption>
        </figure>
      </>
    ),
    evidence: (
      <>
        {prose(body("Data and Evidence"))}
        <ReportFigure number={2} caption="Impact500 Analysis · current research cycle">
          <InteractiveBarChart
            title="Case-study company scores"
            description="Current values from the live company dataset."
            data={relatedCompanies.map((c) => ({ label: c.name, score: c.score }))}
            series={[{ key: "score", label: "CSR score", color: "#146e68" }]}
          />
        </ReportFigure>
        <ReportFigure
          number={3}
          caption="Average of selected case-study records; no missing values imputed."
        >
          <InteractiveRadarChart title="Case-study pillar profile" data={pillarData} />
        </ReportFigure>
      </>
    ),
    findings: (
      <>
        {prose(body("Key Findings"))}
        {article.findings.map((f, i) => (
          <div className={css.finding} key={f.finding}>
            <p className={styles.kicker}>Finding {String(i + 1).padStart(2, "0")}</p>
            <h3>{f.finding}</h3>
            <dl className={styles.questions}>
              {[
                ["Evidence", f.evidence],
                ["Impact500 analysis", f.analysis],
                ["Why it matters", f.whyItMatters],
              ].map(([l, v]) => (
                <div key={l}>
                  <dt>{l}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </>
    ),
    cases: (
      <>
        {prose(body("Company Case Studies"))}
        <div className={styles.cases} data-comparison="true">
          {relatedCompanies.map((c) => (
            <div className={styles.case} key={c.slug}>
              <CompanyLogo name={c.name} website={c.website} logo={c.logo} size="sm" />
              <h3>{c.name}</h3>
              <p className={styles.caseNumber}>
                <strong>{c.score.toFixed(1)}</strong>Grade {c.grade}
              </p>
              <p>
                {c.industry} · Fortune #{c.fortuneRank}
              </p>
              <p>
                Evidence: {c.sources[0]?.title ?? "Company source record unavailable"}. Impact500
                Analysis: this case is included for its position in the mechanically selected
                cohort; review the full profile before drawing conclusions.
              </p>
              <p>
                Pillars: Environmental {c.pillars.Environmental.toFixed(1)} · Financial{" "}
                {c.pillars["Financial responsibility"].toFixed(1)} · Philanthropy{" "}
                {c.pillars.Philanthropy.toFixed(1)} · Ethics {c.pillars.Ethics.toFixed(1)}
              </p>
              <Link className={styles.textLink} href={"/companies/" + c.slug}>
                View company profile →
              </Link>
            </div>
          ))}
        </div>
      </>
    ),
    analysis: (
      <>
        {prose(body("Comparative Analysis"))}
        <h3>Implications</h3>
        {prose(body("Implications"))}
      </>
    ),
    recommendations: (
      <ol className={css.steps}>
        {article.recommendations.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
    ),
    limitations: (
      <>
        {body("Limitations")
          .split("\n\n")
          .map((p, i) => (
            <p className={i === 0 ? styles.mission : undefined} key={p}>
              {p}
            </p>
          ))}
      </>
    ),
    conclusion: (
      <>
        {prose(body("Conclusion").replace(article.thesis, ""))}
        <ThankYouBox />
      </>
    ),
    sources: (
      <>
        <p className={styles.note}>
          Published {article.date}. Company scores use the {publishedCycle?.dateLabel} published
          Impact500 research cycle. External sources provide standards and context. Corporate
          sources show what organizations disclosed; Impact500 calculations and interpretations are
          identified separately.
        </p>
        {sourceCategories.map((category) => (
          <div key={category}>
            <h3>{category}</h3>
            <ol className={styles.sources}>
              {article.sources
                .filter((s) => s.category === category)
                .map((s) => (
                  <li key={s.url}>
                    <a href={s.url}>{s.title} ↗</a>
                    <p>
                      {s.organization} · {s.date}
                    </p>
                  </li>
                ))}
            </ol>
          </div>
        ))}
        <p className={styles.note}>{citation}</p>
      </>
    ),
  };
  return (
    <article className={styles.report + " " + css.publication}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <ActivityTracker activity={{ type: "read", slug, title: article.title, href }} />
      <ReportHero
        report={{
          ...article,
          type: article.type,
          headline: article.title.slice(0, -article.titleAccent.length).trimEnd(),

          alt: coverDescriptions[slug],
          position: article.coverPosition,
          topic: article.title.replace(/ (Industry Outlook|Report|Index)$/, ""),
          backHref: "/research",
          backLabel: "Research library",
          pdf: "/reports/impact500-" + slug + ".pdf",
        }}
      />
      <div className={styles.spread}>
        <div className={styles.rail}>
          <ReportContents year={slug} contents={chapters}>
            <BookmarkButton
              type="research"
              title={article.title}
              href={href}
              slug={slug}
              className=""
            />
          </ReportContents>
        </div>
        <div className={styles.story}>
          {chapters.map(({ id, label }, index) => (
            <ReportSection key={id} id={id} number={index + 1} label={label} title={label}>
              {chaptersBody[id]}
            </ReportSection>
          ))}
        </div>
      </div>
      <section className={styles.further} aria-label="Further reading">
        <div className={styles.container}>
          <div>
            <h2>Further reading</h2>
            <Link href="/research">All research →</Link>
          </div>
          <div className={styles.related}>
            {more.slice(0, 3).map((item) => (
              <ReadingCard key={item.slug} item={item} />
            ))}
          </div>
          <nav className={css.chips} aria-label="Related companies, industries and publications">
            {more.slice(3).map((p) => (
              <Link href={publicationPath(p.slug)} key={p.slug}>
                {p.title}
              </Link>
            ))}
            {relatedCompanies.map((c) => (
              <Link key={c.slug} href={"/companies/" + c.slug}>
                {c.name}
              </Link>
            ))}
            {relatedIndustries.map((i) => (
              <Link key={i.slug} href={"/industries/" + i.slug}>
                {i.name}
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </article>
  );
}
