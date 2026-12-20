import { NotebookPen } from "lucide-react";
import { SectionTitle } from "@/components/ui/primitives";
import { ResearchNotebook } from "@/components/impact/research-notebook";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Research Notebook",
  "Keep research questions, evidence notes, analysis, and bookmarked Impact Horizon sources together.",
  "/research-notebook",
);

export default function ResearchNotebookPage() {
  return (
    <section className="page-shell">
      <div className="mb-8 flex size-12 items-center justify-center rounded-xl border border-cyan/25 bg-cyan/10 text-cyan">
        <NotebookPen aria-hidden className="size-5" />
      </div>
      <SectionTitle
        eyebrow="Research Notebook"
        title="Keep the evidence close."
        text="Collect questions, source notes, and analysis as you explore the public company index and research library."
      />
      <p className="mt-6 max-w-3xl border-l-2 border-cyan pl-4 text-sm leading-6 text-slate-400">
        Your notes and saved items stay in this browser on this device. They are not submitted to
        Impact Horizon or shared with other visitors.
      </p>
      <ResearchNotebook />
    </section>
  );
}
