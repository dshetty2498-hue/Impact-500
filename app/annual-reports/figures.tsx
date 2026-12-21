import { arc, pie } from "d3-shape";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { coverage, framework, industryGroups, type AnnualEdition } from "@/lib/annual-reports";
import styles from "./annual.module.css";

type Row = { label: string; value: number };

function Ring({ rows, label }: { rows: Row[]; label: string }) {
  const slices = pie<Row>()
    .value((r) => r.value)
    .sort(null)
    .padAngle(0.027)(rows);
  const draw = arc<(typeof slices)[number]>().outerRadius(98).innerRadius(74);
  return (
    <div className={styles.ring} aria-hidden>
      <svg viewBox="-100 -100 200 200">
        {slices.map((s) => (
          <path key={s.data.label} d={draw(s) ?? ""}>
            <title>{`${s.data.label} · ${s.value}${rows === framework ? "%" : " industries"}`}</title>
          </path>
        ))}
      </svg>
      <p>
        <strong>{rows === framework ? framework.length : coverage.industries}</strong>
        {label}
      </p>
    </div>
  );
}

export function FrameworkChart() {
  return (
    <figure className={styles.exhibit}>
      <p className={styles.kicker}>Figure 01</p>
      <h3>How the index weights each pillar</h3>
      <div className={styles.plot}>
        <Ring rows={framework} label="Pillars" />
        <table>
          <caption className="sr-only">Share of the overall score assigned to each pillar</caption>
          <thead>
            <tr>
              <th scope="col">Pillar</th>
              <th scope="col">Weight</th>
            </tr>
          </thead>
          <tbody>
            {framework.map((row) => (
              <tr key={row.label}>
                <th scope="row">
                  <span>{row.label}</span>
                </th>
                <td>{row.value}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>
        Current Impact500 <Link href="/methodology">scoring methodology</Link>. These weights show
        how we calculate a score. They do not measure company performance in 2025.
      </figcaption>
    </figure>
  );
}

export function IndustryChart() {
  const largest = coverage.largest;
  return (
    <figure className={styles.exhibit}>
      <p className={styles.kicker}>Figure 01</p>
      <h3>How many peers does a company have?</h3>
      <div className={styles.plot}>
        <Ring rows={industryGroups} label="Industries" />
        <table>
          <caption className="sr-only">
            Industries grouped by the number of companies they contain
          </caption>
          <thead>
            <tr>
              <th scope="col">Group size</th>
              <th scope="col">Industries</th>
            </tr>
          </thead>
          <tbody>
            {industryGroups.map(({ label, value, companies }) => (
              <tr key={label} title={`${companies} company profiles in this group`}>
                <th scope="row">
                  <span>{label}</span>
                </th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.chartFinding}>
        <strong>
          {coverage.small} of {coverage.industries}
        </strong>{" "}
        industries have at most three companies. The largest group,{" "}
        <Link href={`/industries/${largest.slug}`}>{largest.name}</Link>, includes{" "}
        {largest.companyCount}.
      </p>
      <figcaption>
        Impact500 <Link href="/industries">industry directory</Link> · {coverage.profiles} company
        profiles in the 2026 index. Each company belongs to one industry.
      </figcaption>
    </figure>
  );
}

export function OutputChart({
  comparison,
}: {
  comparison: NonNullable<AnnualEdition["comparison"]>;
}) {
  const { rows, percent } = comparison;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <figure className={styles.exhibit}>
      <p className={styles.kicker}>Figure 02</p>
      <h3>Research library entries by year</h3>
      <div className={styles.bars}>
        {rows.map(({ label, value }) => (
          <div key={label}>
            <span>{label}</span>
            <div aria-hidden>
              <span style={{ width: `${(100 * value) / max}%` }} />
            </div>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {percent !== null && (
        <p className={styles.growth}>
          <strong>
            {percent > 0 ? (
              <ArrowUpRight aria-hidden />
            ) : percent < 0 ? (
              <ArrowDownRight aria-hidden />
            ) : null}
            {Math.abs(percent)}%
          </strong>
          {percent > 0 ? "increase" : percent < 0 ? "decrease" : "change"} in publications compared
          with {rows[0].label}
        </p>
      )}
      <figcaption>
        Impact500 <Link href="/research">research library</Link>. Each article or report counts once
        by its recorded publication date. For the earliest entries, this is the first date in the
        repository. The report year refers to the period covered. News items and cycle notes are
        excluded.
      </figcaption>
    </figure>
  );
}
