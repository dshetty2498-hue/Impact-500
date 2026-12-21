import { ResearchLibrary } from "@/components/impact/research-library";
import styles from "@/app/annual-reports/annual.module.css";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Research Library",
  "Search Impact500 research by category, author, tag, and publication date.",
  "/research",
);
export default function ResearchPage() {
  return (
    <section className={styles.archive}>
      <div className={styles.container}>
        <header className={styles.archiveIntro}>
          <p className={styles.kicker}>Research library</p>
          <h1>
            Evidence with <em>consequence.</em>
          </h1>
          <p>
            Original reporting, sector analysis, and annual publications—organized for exploration
            and future growth.
          </p>
        </header>
        <ResearchLibrary />
      </div>
    </section>
  );
}
