import { companies } from "@/lib/data";
import { CompanyComparison } from "@/components/impact/company-comparison";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Compare Companies",
  "Compare corporate responsibility scores and pillars side by side.",
  "/compare",
);
export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string }>;
}) {
  const { company } = await searchParams;
  const valid = companies.some((item) => item.slug === company);
  const initialSelected = valid
    ? [company!, company === "microsoft" ? "salesforce" : "microsoft"]
    : undefined;
  return <CompanyComparison initialSelected={initialSelected} />;
}
