import Image from "next/image";
import Link from "next/link";
import { annual2025 } from "@/data/annual-2025";
import { annual2026 } from "@/data/annual-2026";
import { companies, industries, publications } from "@/lib/data";

export const metadata = {
  title: "Annual Reports",
  description: "Explore Impact Horizon’s annual corporate responsibility reports.",
};

export default function AnnualReports() {
  return (
    <section className="page-shell">
      <p className="editorial-kicker">Impact Horizon</p>
      <h1 className="display mt-4 text-5xl">Annual Reports</h1>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {[annual2026, annual2025].map((report) => (
          <Link
            key={report.year}
            href={`/annual-reports/${report.year}`}
            className="premium-card group"
          >
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={report.cover}
                alt={report.alt}
                fill
                sizes="(max-width: 767px) 90vw, 640px"
                className="object-cover"
              />
            </div>
            <p className="editorial-kicker mt-5">{report.year}</p>
            <h2 className="display mt-2 text-3xl group-hover:text-cyan">{report.title}</h2>
            <p className="mt-3 leading-7 text-slate-300">{report.tagline}</p>
            <p className="mt-4 text-sm text-slate-400">
              {
                publications.filter((item) => item.publishedAt.startsWith(String(report.year)))
                  .length
              }{" "}
              catalog publications
              {report.year === 2026 &&
                ` · ${companies.length} profiles · ${industries.length} industries`}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
