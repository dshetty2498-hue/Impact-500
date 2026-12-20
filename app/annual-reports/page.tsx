import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { annualReports } from "@/lib/annual-reports";
import { pageMetadata } from "@/lib/metadata";
import styles from "./annual.module.css";

export const metadata = pageMetadata(
  "Annual Reports",
  "Read Impact Horizon’s annual research on corporate responsibility, explore the evidence and download each edition.",
  "/annual-reports",
);

export default function AnnualReports() {
  return (
    <section className={styles.archive}>
      <div className={styles.container}>
        <header className={styles.archiveIntro}>
          <p className={styles.kicker}>Impact Horizon</p>
          <h1>
            Annual <em>reports</em>
          </h1>
          <p>
            One year at a time, we examine what companies promise and what their public records
            show.
          </p>
        </header>
        <div className={styles.archiveGrid}>
          {annualReports.map((report, index) => (
            <article key={report.year} className={styles.editionCard}>
              <div className={styles.thumbnail}>
                <Image
                  src={report.cover}
                  alt={report.alt}
                  fill
                  priority
                  fetchPriority={index === 0 ? "high" : "auto"}
                  sizes="(max-width: 760px) 100vw, 560px"
                />
                <span>{report.year}</span>
              </div>
              <div className={styles.cardBody}>
                <p className={styles.meta}>
                  <time dateTime={report.publishedAt}>{report.date}</time>
                  <span>{report.read} read</span>
                </p>
                <h2>
                  <Link
                    href={report.href}
                    aria-label={`Read ${report.year} annual report, ${report.headline} ${report.emphasis}`}
                  >
                    {report.headline} <em>{report.emphasis}</em>
                  </Link>
                </h2>
                <p>{report.tagline}</p>
                <dl>
                  {report.stats.map(({ label, value }) => (
                    <div key={label}>
                      <dt>{label.replace(` in ${report.year}`, "")}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className={styles.cardActions}>
                  <span>
                    Read report <ArrowRight size={17} />
                  </span>
                  <a
                    href={report.pdf}
                    download
                    aria-label={`Download ${report.year} annual report PDF`}
                  >
                    <Download size={16} /> PDF
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
