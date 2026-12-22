import { BarChart3, Leaf, Scale, Users } from "lucide-react";
import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";
import type { PillarScores } from "@/lib/domain/types";

export type PillarKey = keyof PillarScores;
export type LeaderboardPillarSort = "philanthropy" | "financial" | "environmental" | "ethics";

export const PILLAR_PRESENTATION: {
  key: PillarKey;
  label: string;
  sort: LeaderboardPillarSort;
  sortLabel: string;
  color: string;
  Icon: ComponentType<LucideProps>;
}[] = [
  {
    key: "Philanthropy",
    label: "Philanthropy & Community",
    sort: "philanthropy",
    sortLabel: "philanthropy leaders",
    color: "#6fb6c4",
    Icon: Users,
  },
  {
    key: "Financial responsibility",
    label: "Financial Responsibility",
    sort: "financial",
    sortLabel: "financial responsibility leaders",
    color: "#86efac",
    Icon: BarChart3,
  },
  {
    key: "Environmental",
    label: "Environmental Responsibility",
    sort: "environmental",
    sortLabel: "environmental leaders",
    color: "#fbbf24",
    Icon: Leaf,
  },
  {
    key: "Ethics",
    label: "Ethics & Corporate Conduct",
    sort: "ethics",
    sortLabel: "ethics leaders",
    color: "#fb7185",
    Icon: Scale,
  },
];
