import { Leaderboard } from "@/components/impact/leaderboard";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Leaderboard",
  "Ranked corporate responsibility performance across Impact500 companies.",
  "/leaderboard",
);

export default function LeaderboardPage() {
  return <Leaderboard />;
}
