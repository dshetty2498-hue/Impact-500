import { PublicIndex } from "@/components/impact/public-index";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Public Index",
  "Explore the public company index, compare CSR performance, and open source-linked company profiles.",
  "/public-index",
);

export default function PublicIndexPage() {
  return <PublicIndex />;
}
