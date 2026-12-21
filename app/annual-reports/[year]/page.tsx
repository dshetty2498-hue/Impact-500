import { publicationPath } from "@/lib/publication-metadata";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from "lucide-react";
import {
  annualReports,
  founder,
  framework,
  publicationFor,
  reportFor,
  type AnnualEdition,
} from "@/lib/annual-reports";
import { team } from "@/lib/data";
import { articleMetadata, serializeJsonLd, siteUrl } from "@/lib/metadata";
import { coverDescriptions } from "@/lib/publication-metadata";
import { ReportContents, ReportNumber } from "@/components/impact/annual-print";
import { FrameworkChart, IndustryChart, OutputChart } from "../figures";
import styles from "../annual.module.css";

type Props = { params: Promise<{ year: string }> };

export function generateStaticParams() {
  return annualReports.map(({ year }) => ({ year: String(year) }));
}

export async function generateMetadata({ params }: Props) {
  const report = reportFor((await params).year);
  if (!report) notFound();
  return articleMetadata(
    `${report.year} Annual Report · ${report.headline} ${report.emphasis}`,
    report.tagline,
    report.href,
    { authors: [report.author], image: report.cover, publishedTime: report.publishedAt },
  );
}

function Chapter({
  id,
  number,
  label,
  title,
  children,
}: {
  id: string;
  number: number;
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.chapter} id={id} aria-labelledby={`${id}-heading`}>
      <p className={styles.kicker}>
        <span>{String(number).padStart(2, "0")}</span>
        {label}
      </p>
      <h2 id={`${id}-heading`}>{title}</h2>
      {children}
    </section>
  );
}

function Cover({ report }: { report: AnnualEdition }) {
  return (
    <>
      <header className={styles.cover}>
        <Image
          className={styles.coverPhoto}
          alt={report.alt}
          src={report.cover}
          fill
          priority
          fetchPriority="high"
          quality={85}
          sizes="100vw"
        />
        <div className={styles.container}>
          <div className={styles.coverBar}>
            <Link href="/annual-reports">
              <ArrowLeft size={17} aria-hidden /> Annual reports
            </Link>
            <a className={styles.download} href={report.pdf} download>
              <Download size={16} aria-hidden /> Download PDF
            </a>
          </div>
          <div className={styles.coverText}>
            <p className={styles.kicker}>{report.year} Annual Report</p>
            <h1>
              <span className="sr-only">{report.year} Annual Report · </span>
              {report.headline} <em>{report.emphasis}</em>
            </h1>
            <p>{report.tagline}</p>
          </div>
          <div className={styles.byline}>
            <p>{report.author}</p>
            {report.year === 2026 && <p>Updated December 20, 2026</p>}
            <div className={styles.meta}>
              <time dateTime={report.publishedAt}>{report.date}</time>
              <span>{report.read} read</span>
            </div>
          </div>
          <p className={styles.credit}>
            {report.credit.place}
            <span aria-hidden> · </span>
            <a href={report.credit.href}>{report.credit.name} / Unsplash</a>
          </p>
        </div>
      </header>
      <div className={styles.stats}>
        <div className={styles.container}>
          <h2>
            {report.year} <em>at a glance</em>
          </h2>
          <dl>
            {report.stats.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <ReportNumber value={value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}

function FieldNotes({ report }: { report: AnnualEdition }) {
  const notes = report.fieldwork;
  const photo = publicationFor(notes.photo);
  return (
    <Chapter id="fieldwork" number={3} label={notes.label} title={notes.title}>
      <p>{notes.intro}</p>
      <figure className={styles.photograph}>
        <Image
          src={photo.cover}
          width={1200}
          height={680}
          alt={coverDescriptions[photo.slug]}
          sizes="(max-width: 900px) 95vw, 820px"
        />
        <figcaption>
          {notes.caption} <a href="https://unsplash.com/license">Photo via Unsplash</a>.
        </figcaption>
      </figure>
      <div className={styles.cases} data-comparison={Boolean(notes.cases[0].figure)}>
        {notes.cases.map((item) => (
          <div className={styles.case} key={item.title}>
            <h3>{item.title}</h3>
            {item.figure && (
              <p className={styles.caseNumber}>
                <strong>{item.figure}</strong>
                {item.unit}
              </p>
            )}
            {item.body.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <Link className={styles.textLink} href={item.href}>
              {item.link} <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        ))}
      </div>
      {notes.takeaway && <p>{notes.takeaway}</p>}
    </Chapter>
  );
}

function Contributors() {
  return (
    <div className={styles.team}>
      <h3>The people behind the research</h3>
      <ul>
        {team.map((member) => (
          <li key={member.slug}>
            <Link href={`/team#${member.slug}`}>
              {member.photo ? (
                <Image
                  width={46}
                  height={46}
                  src={member.photo}
                  alt=""
                  style={{ objectPosition: member.photoPosition }}
                />
              ) : (
                <span aria-hidden>
                  {member.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </span>
              )}
              <span>
                <strong>{member.name}</strong>
                {member.role}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p>
        Current <Link href="/team">team directory</Link> · Research, leadership and design
      </p>
    </div>
  );
}

function FurtherReading({ report }: { report: AnnualEdition }) {
  const other = annualReports.find((item) => item.year !== report.year);
  return (
    <section className={styles.further} aria-labelledby="further-heading">
      <div className={styles.container}>
        <div>
          <h2 id="further-heading">Further reading</h2>
          <Link href="/annual-reports">
            All annual reports <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
        <div className={styles.related}>
          {other && (
            <Link href={other.href}>
              <Image
                alt={other.alt}
                src={other.cover}
                width={620}
                height={395}
                sizes="(max-width: 700px) 95vw, 380px"
              />
              <p>{other.year} Annual Report</p>
              <h3>
                {other.headline} <em>{other.emphasis}</em>
              </h3>
            </Link>
          )}
          {report.related.map((slug) => {
            const related = publicationFor(slug);
            return (
              <Link key={slug} href={publicationPath(slug)}>
                <Image
                  alt={coverDescriptions[slug]}
                  src={related.cover}
                  width={620}
                  height={395}
                  sizes="(max-width: 700px) 95vw, 380px"
                />
                <p>
                  {related.type} · {related.date}
                </p>
                <h3>{related.title}</h3>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default async function AnnualReport({ params }: Props) {
  const report = reportFor((await params).year);
  if (!report) notFound();
  const { opening, analysis, review, close, quote } = report;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Report",
    name: report.title,
    headline: `${report.headline} ${report.emphasis}`,
    datePublished: report.publishedAt,
    dateModified: "2026-12-20",
    author: { "@type": "Organization", name: report.author },
    publisher: { "@id": `${siteUrl}/#organization` },
    description: report.tagline,
    mainEntityOfPage: `${siteUrl}${report.href}`,
    image: `${siteUrl}${report.cover}`,
  };

  return (
    <article className={styles.report} data-year={report.year}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <Cover report={report} />
      <div className={styles.spread}>
        <div className={styles.rail}>
          <ReportContents contents={report.contents} year={report.year} />
        </div>
        <div className={styles.story}>
          <Chapter id="opening" number={1} label={opening.label} title={opening.title}>
            {opening.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {founder && (
              <figure className={styles.quote}>
                <blockquote>“{quote.text}”</blockquote>
                <figcaption>
                  {founder.photo && <Image alt="" width={52} height={52} src={founder.photo} />}
                  <span>
                    <strong>{founder.name}</strong> · {founder.role}
                    <br />
                    <a href={quote.href}>{quote.attribution}</a>
                  </span>
                </figcaption>
              </figure>
            )}
            <p className={styles.mission}>
              <strong>Our mission</strong> We make corporate responsibility research accessible to
              students, journalists and communities. We want anyone reading a company’s claims to be
              able to check the evidence and compare it with a peer.
            </p>
          </Chapter>
          <Chapter id="analysis" number={2} label={analysis.label} title={analysis.title}>
            {analysis.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {report.year === 2025 ? (
              <>
                <FrameworkChart />
                <h3>Inside the distribution center</h3>
                <dl className={styles.questions}>
                  {framework.map(({ label, question }) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{question}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <IndustryChart />
            )}
            <p>{analysis.takeaway}</p>
          </Chapter>
          <FieldNotes report={report} />
          <Chapter id="publications" number={4} label={review.label} title={review.title}>
            <p>{review.intro}</p>
            {report.comparison && <OutputChart comparison={report.comparison} />}
            <h3>Milestones</h3>
            <ol className={styles.timeline}>
              {review.milestones.map(({ date, title, detail, href }) => (
                <li key={title}>
                  <time dateTime={date}>
                    {new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      day: "numeric",
                      timeZone: "UTC",
                    }).format(new Date(date))}
                  </time>
                  <div>
                    <Link href={href}>
                      {title}
                      <ArrowUpRight aria-hidden size={15} />
                    </Link>
                    <p>{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Chapter>
          <Chapter id="outlook" number={5} label={close.label} title={close.title}>
            {close.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {report.year === 2026 && <Contributors />}
            <div className={styles.thanks}>
              <h3>Thank you for reading.</h3>
              <p>Have a source we should examine or a question about a finding? We welcome both.</p>
              <Link className={styles.textLink} href="/contact">
                Contact the team <ArrowRight size={17} aria-hidden />
              </Link>
            </div>
          </Chapter>
          <Chapter id="sources" number={6} label="Sources" title="Notes and references">
            <p className={styles.note}>
              This digital edition revisits the {report.year} report, originally published on{" "}
              {report.date}. Impact500 updated the analysis on December 20, 2026.
              {report.year === 2025
                ? " The original outlook is credited to Impact500 Research Team. The outlook and workforce study entered the research library on the same day. Current company profiles provide context for the examples."
                : " Coverage figures describe the 2026 index. The company examples use self-reported figures with different definitions. Neither example establishes a change in rank."}
            </p>
            <ol className={styles.sources}>
              {report.sources.map(({ href, title, note }) => (
                <li key={href}>
                  <a href={href}>
                    {title}
                    <ArrowUpRight size={15} aria-hidden />
                  </a>
                  <p>{note}</p>
                </li>
              ))}
            </ol>
          </Chapter>
        </div>
      </div>
      <FurtherReading report={report} />
    </article>
  );
}
