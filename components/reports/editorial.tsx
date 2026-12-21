import css from "./publication.module.css";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { ReportNumber } from "@/components/impact/annual-print";
import styles from "@/app/annual-reports/annual.module.css";
export type ReportCover = {
  type: string;
  prefix?: string;
  headline: string;
  titleAccent: string;
  dek: string;
  author: string;
  publishedAt: string;
  date: string;
  updated?: string;
  read: string;
  heroImage: string;
  alt: string;
  position?: string;
  credit: { place: string; name: string; href: string };
  backHref: string;
  backLabel: string;
  pdf: string;
  topic: string | number;
  stats: { label: string; value: number | string }[];
};
export function ReportSection({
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
    <section className={styles.chapter} id={id} tabIndex={-1} aria-labelledby={`${id}-heading`}>
      <p className={styles.kicker}>
        <span>{String(number).padStart(2, "0")}</span>
        {label}
      </p>
      <h2 id={`${id}-heading`}>{title}</h2>
      {children}
    </section>
  );
}

export function ReportHero({ report }: { report: ReportCover }) {
  return (
    <>
      <header className={styles.cover}>
        <Image
          className={styles.coverPhoto}
          alt={report.alt}
          src={report.heroImage}
          style={{ objectPosition: report.position }}
          fill
          priority
          fetchPriority="high"
          quality={85}
          sizes="100vw"
        />
        <div className={styles.container}>
          <div className={styles.coverBar}>
            <Link href={report.backHref}>
              <ArrowLeft size={17} aria-hidden /> {report.backLabel}
            </Link>
            <a className={styles.download} href={report.pdf} download>
              <Download size={16} aria-hidden /> Download PDF
            </a>
          </div>
          <div className={styles.coverText}>
            <p className={styles.kicker}>{report.type}</p>
            <h1>
              {report.prefix && <span className="sr-only">{report.prefix} · </span>}
              {report.headline} <em>{report.titleAccent}</em>
            </h1>
            <p>{report.dek}</p>
          </div>
          <div className={styles.byline}>
            <p>{report.author}</p>
            {report.updated && <p>Updated {report.updated}</p>}
            <div className={styles.meta}>
              <time dateTime={report.publishedAt}>{report.date}</time>
              <span>{report.read} read</span>
            </div>
          </div>
          <p className={styles.credit}>
            {report.credit.place}
            <span aria-hidden> · </span>
            <a href={report.credit.href}>{report.credit.name}</a>
          </p>
        </div>
      </header>
      <AtAGlance report={report} />
    </>
  );
}

export function ThankYouBox() {
  return (
    <div className={styles.thanks}>
      <h3>Thank you for reading.</h3>
      <p>Have a source we should examine or a question about a finding? We welcome both.</p>
      <Link className={styles.textLink} href="/contact">
        Contact the team <ArrowRight size={17} aria-hidden />
      </Link>
    </div>
  );
}

function AtAGlance({ report }: { report: Pick<ReportCover, "topic" | "stats"> }) {
  return (
    <div className={styles.stats}>
      <div className={styles.container}>
        <h2>
          {report.topic} <em>at a glance</em>
        </h2>
        <dl>
          {report.stats.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{typeof value === "number" ? <ReportNumber value={value} /> : value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export function PullQuote({ text, author }: { text: string; author: string }) {
  return (
    <figure className={styles.quote}>
      <blockquote>“{text}”</blockquote>
      <figcaption>
        <strong>{author}</strong>
      </figcaption>
    </figure>
  );
}
export function ReportFigure({
  number,
  caption,
  children,
}: {
  number: number;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <figure className={css.figure}>
      <p className={styles.kicker}>Figure {String(number).padStart(2, "0")}</p>
      {children}
      <figcaption className={css.caption}>{caption}</figcaption>
    </figure>
  );
}
