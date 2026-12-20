import { PublicIndex } from "@/components/impact/public-index";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Leaderboard",
  "Ranked corporate responsibility performance across Impact500 companies.",
  "/leaderboard",
);

export default function LeaderboardPage() {
  return <PublicIndex />;
}
