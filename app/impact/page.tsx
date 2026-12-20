import { InstituteNav } from "@/components/institute/institute-nav";
import { MetricCounter } from "@/components/impact/home-sections";
import { SectionTitle } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/metadata";
import { companies, industries, publications, team } from "@/lib/data";

export const metadata = pageMetadata(
  "Project Impact",
  "Impact500 research and platform activity at a glance.",
  "/impact",
);

export default function ImpactPage() {
  const metrics = [
    [companies.length, "", "Company profiles"],
    [industries.length, "", "Industries covered"],
    [publications.length, "", "Research publications"],
    [team.length, "", "Team members"],
  ] as const;
  return (
    <main className="page-shell">
      <InstituteNav />
      <SectionTitle
        eyebrow="Project impact"
        title={
          <>
            Research infrastructure, <em className="text-cyan">measured.</em>
          </>
        }
        text="A transparent view of the scope, activity, and development of the Impact500 initiative."
      />
      <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map(([value, suffix, label]) => (
          <MetricCounter key={label} value={value} suffix={suffix} label={label} />
        ))}
      </div>
      <section className="surface-card mt-16">
        <p className="text-xs uppercase tracking-wider text-cyan">How to read these figures</p>
        <h2 className="mt-5 text-3xl font-semibold">What the numbers cover</h2>
        <p className="mt-5 max-w-4xl leading-8 text-zinc-400">
          These totals come from the company index, industry directory, research library and team
          directory. Each publication counts once, including annual reports. The figures describe
          the scope of our research and do not measure changes in corporate behavior.
        </p>
      </section>
    </main>
  );
}
