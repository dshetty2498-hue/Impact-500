import { permanentRedirect } from "next/navigation";
import { annualReports } from "@/lib/annual-reports";

export default function AnnualReportPage() {
  permanentRedirect(annualReports[0].href);
}
