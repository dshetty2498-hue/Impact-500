"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { Company } from "@/lib/domain/types";
import {
  PILLAR_PRESENTATION,
  type LeaderboardPillarSort,
  type PillarKey,
} from "@/lib/pillar-presentation";

type PillarAverage = {
  key: PillarKey;
  label: string;
  sort: LeaderboardPillarSort;
  sortLabel: string;
  color: string;
  Icon: (typeof PILLAR_PRESENTATION)[number]["Icon"];
  value: number;
  difference: number;
  leader: Company;
  count: number;
};

function PillarCard({
  item,
  onSelect,
}: {
  item: PillarAverage;
  onSelect: (sort: LeaderboardPillarSort) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const above = item.difference >= 0;
  const Icon = item.Icon;
  return (
    <div className="pillar-average-card surface-card group relative flex w-full min-w-0 flex-col text-left">
      <button
        ref={ref}
        type="button"
        onClick={() => onSelect(item.sort)}
        className="absolute inset-0 z-0 w-full rounded-[inherit] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-cyan"
        aria-label={`${item.label}, average ${item.value.toFixed(1)} out of 100, ${Math.abs(item.difference).toFixed(1)} ${above ? "above" : "below"} overall average. Sort by ${item.sortLabel}.`}
        title={`Mean pillar score, ${item.count} companies`}
      />
      <div className="pointer-events-none relative z-[1] flex flex-1 flex-col">
        <span className="flex items-center gap-3">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-lg border"
            style={{
              color: item.color,
              borderColor: `${item.color}55`,
              backgroundColor: `${item.color}16`,
            }}
            aria-hidden="true"
          >
            <Icon className="size-5" />
          </span>
          <span className="text-[.68rem] font-semibold uppercase leading-5 tracking-[.12em] text-slate-400">
            {item.label}
          </span>
        </span>
        <span className="mt-5 flex items-baseline gap-2">
          <strong
            className="display text-3xl text-white md:text-4xl"
            title={`Mean pillar score, ${item.count} companies`}
          >
            {item.value.toFixed(1)}
          </strong>
          <span className="text-sm text-slate-500">/ 100</span>
        </span>
        <span
          className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
          role="meter"
          aria-label={`${item.label} average score`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Number(item.value.toFixed(1))}
          aria-valuetext={`${item.value.toFixed(1)} out of 100`}
        >
          <span
            className="pillar-average-fill block h-full rounded-full"
            style={{ width: `${visible ? item.value : 0}%`, backgroundColor: item.color }}
          />
        </span>
        <span
          className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${above ? "text-emerald-300" : "text-amber-300"}`}
        >
          {above ? (
            <ArrowUp className="size-3.5" aria-hidden="true" />
          ) : (
            <ArrowDown className="size-3.5" aria-hidden="true" />
          )}
          {above ? "+" : "−"}
          {Math.abs(item.difference).toFixed(1)} vs. overall average
        </span>
      </div>
      <a
        className="relative z-[2] mt-5 border-t pt-3 text-left text-xs leading-5 text-slate-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan"
        href={`/companies/${item.leader.slug}`}
        aria-label={`Leader: ${item.leader.name}, ${item.leader.pillars[item.key as keyof Company["pillars"]].toFixed(1)}. View company profile.`}
      >
        Leader: <span className="font-medium text-slate-300">{item.leader.name}</span> ·{" "}
        {item.leader.pillars[item.key as keyof Company["pillars"]].toFixed(1)}
      </a>
    </div>
  );
}

export function PillarAverages({
  items,
  cycleLabel,
  onSelect,
}: {
  items: PillarAverage[];
  cycleLabel: string;
  onSelect: (sort: LeaderboardPillarSort) => void;
}) {
  return (
    <section className="mt-7" aria-labelledby="pillar-averages-heading">
      <h2
        id="pillar-averages-heading"
        className="text-xs font-semibold uppercase tracking-[.18em] text-cyan"
      >
        Pillar averages
      </h2>
      <p className="mt-2 text-sm text-slate-400">
        Average score across all {items[0]?.count ?? 0} companies in the published {cycleLabel}{" "}
        cycle.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-3 min-[601px]:grid-cols-2 min-[1025px]:grid-cols-4">
        {items.map((item) => (
          <PillarCard key={item.key} item={item} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
}
