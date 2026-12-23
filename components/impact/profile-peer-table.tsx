"use client";
import { useState } from "react";
import Link from "next/link";
type Row = {
  slug: string;
  name: string;
  score: number;
  grade: string;
  fortuneRank?: number | null;
  pillars: Record<string, number>;
};
export function ProfilePeerTable({ rows, selected }: { rows: Row[]; selected: string }) {
  const [sort, setSort] = useState("score");
  const pillars = Object.keys(rows[0]?.pillars ?? {});
  const sorted = [...rows].sort(
    (a, b) =>
      (sort === "score" ? b.score - a.score : b.pillars[sort] - a.pillars[sort]) ||
      (a.fortuneRank ?? Infinity) - (b.fortuneRank ?? Infinity),
  );
  return (
    <section id="peers" className="mt-14 scroll-mt-40">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 className="display text-3xl">Industry peer table</h2>
        <label className="text-sm">
          Sort peers{" "}
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="ml-2 rounded border bg-panel p-2"
          >
            <option value="score">Overall score</option>
            {pillars.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm tabular-nums">
          <caption className="sr-only">
            Companies in the same industry, ordered by selected score
          </caption>
          <thead>
            <tr>
              {["Company", "Position", "Score", "Grade", ...pillars].map((h) => (
                <th key={h} scope="col" className="whitespace-nowrap bg-panel p-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, i) => (
              <tr
                key={row.slug}
                aria-current={row.slug === selected ? "true" : undefined}
                className={row.slug === selected ? "border-t bg-cyan/10 font-semibold" : "border-t"}
              >
                <th scope="row" className="sticky left-0 min-w-48 bg-panel p-4">
                  <Link href={`/companies/${row.slug}`}>
                    {row.name}
                    {row.slug === selected ? " · Current" : ""}
                  </Link>
                </th>
                <td className="p-4">{i + 1}</td>
                <td className="p-4">{row.score.toFixed(1)}</td>
                <td className="p-4">{row.grade}</td>
                {pillars.map((p) => (
                  <td
                    key={p}
                    className="p-4"
                    style={{ backgroundColor: `rgb(45 212 191 / ${row.pillars[p] / 700})` }}
                  >
                    <Link href={`/companies/${row.slug}#pillars`}>{row.pillars[p].toFixed(1)}</Link>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
