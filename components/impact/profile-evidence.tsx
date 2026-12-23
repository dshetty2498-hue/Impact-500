import Link from "next/link";
import { EvidenceBadge } from "@/components/impact/executive";
import type { Company } from "@/lib/domain/types";
import ledger from "@/data/profile-source-ledger.generated.json";
export function ProfileEvidence({ company }: { company: Company }) {
  const sources = ledger[company.slug as keyof typeof ledger] ?? [];
  return (
    <section
      id="evidence"
      className="mt-14 scroll-mt-40 rounded-2xl border bg-panel p-6 md:p-8"
      aria-labelledby="profile-evidence-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[.18em] text-cyan">Research record</p>
          <h2 id="profile-evidence-title" className="display mt-3 text-3xl">
            Evidence coverage
          </h2>
        </div>
        <EvidenceBadge company={company} />
      </div>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-400">
        Published scores use the methodology and source record associated with their research cycle.
        Corporate disclosures represent company-reported information. Impact500 analysis provides
        interpretation within the responsibility framework.
      </p>
      <Link className="mt-3 inline-block text-sm text-cyan underline" href="/methodology#coverage">
        Coverage definitions and methodology ↗
      </Link>
      {sources.length > 0 && (
        <div className="mt-6 divide-y border-t">
          {sources.map((source, index) => (
            <details key={source.url} className="py-4">
              <summary className="cursor-pointer text-sm font-semibold">
                {String(index + 1).padStart(2, "0")} · {source.type}
                <span className="ml-3 text-xs font-normal text-zinc-400">
                  Collected {source.accessedOn}
                </span>
              </summary>
              <div className="mt-3 space-y-2 pl-6 text-xs leading-6 text-zinc-400">
                <p>
                  Document collection supports research preparation. Criterion findings and points
                  follow the published cycle assessment.
                </p>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-cyan underline"
                >
                  Open source document ↗
                </a>
                <p className="break-all">Document fingerprint: {source.sha256.slice(0, 16)}</p>
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
