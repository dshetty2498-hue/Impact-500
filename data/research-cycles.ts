import recalibration from "@/data/recalibration-v5.json";
import { fortune5002026 } from "@/data/fortune-500-2026.generated";
import type { ResearchCycle } from "@/lib/domain/types";
import { currentResearchCyclePackage } from "@/data/current-research-cycle.generated";
import { publishedResearchCycles } from "@/data/research-cycle-history.generated";
import septemberOctoberCycle from "@/research/cycles/2026-sep-oct/cycle.json";

/**
 * Append-only publication-cycle registry. A cycle remains `updating` until the
 * evidence audit, scoring run, and validation report have all completed.
 */
export const researchCycles = [
  {
    id: "2026-jul-aug",
    name: "July–August 2026 baseline",
    dateLabel: "July–August 2026",
    previousCycleId: null,
    status: "complete",
    companiesReviewed: fortune5002026.length,
    companiesWithUpdatedScores: fortune5002026.length,
    beganAt: "2026-07-01",
    completedAt: "2026-08-23",
    methodologyVersion: "4.2",
    note: "Baseline publication retained for historical comparison.",
  },
  ...publishedResearchCycles.filter(
    (cycle) => cycle.id !== currentResearchCyclePackage.cycle.id && cycle.id !== "2026-jul-aug",
  ),
  ...(currentResearchCyclePackage.cycle.id === "2026-nov-dec" &&
  !publishedResearchCycles.some((c) => c.id === septemberOctoberCycle.id)
    ? [
        {
          ...septemberOctoberCycle,
          status: "archived" as const,
          note: "Source review archived without a separate score publication.",
        },
      ]
    : []),
  currentResearchCyclePackage.cycle,
  {
    id: recalibration.cycleId,
    name: "December 2026 · Methodology v5.0 recalibration",
    dateLabel: "December 2026 · Recalibration",
    previousCycleId: "2026-jul-aug",
    publicationType: "recalibration",
    status: "complete",
    companiesReviewed: 0,
    companiesWithUpdatedScores: fortune5002026.length,
    beganAt: recalibration.publishedOn,
    completedAt: recalibration.publishedOn,
    methodologyVersion: recalibration.version,
    note: recalibration.method,
  },
] as const satisfies readonly ResearchCycle[];

export const currentResearchCycle = researchCycles.at(-1)!;
export const previousPublishedResearchCycle = researchCycles.find(
  (cycle) => cycle.id === currentResearchCycle.previousCycleId,
)!;
export const previousResearchCycle: ResearchCycle =
  currentResearchCycle.id === "2026-nov-dec"
    ? (publishedResearchCycles.find((cycle) => cycle.id === septemberOctoberCycle.id) ?? {
        ...septemberOctoberCycle,
        status: "archived",
        note: "The September–October review did not produce a published score snapshot.",
      })
    : previousPublishedResearchCycle;
