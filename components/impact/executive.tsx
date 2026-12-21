import Image from "next/image";
import type { Company } from "@/lib/domain/types";

export function ExecutiveAvatar({ company, large = false }: { company: Company; large?: boolean }) {
  const executive = company.executive;
  const initials = executive?.name
    .split(" and ")
    .map((person) => {
      const names = person.replace(/ (Jr\.|III|II|IV)$/, "").split(" ");
      return names[0][0] + (names.at(-1)?.[0] ?? "");
    })
    .join(" · ");
  return (
    <span
      aria-hidden="true"
      className={
        "inline-grid shrink-0 place-items-center overflow-hidden rounded-full border border-cyan/20 bg-cyan/10 font-semibold text-cyan " +
        (large ? "size-16 text-sm" : "size-8 text-[10px]")
      }
    >
      {executive?.headshot ? (
        <Image
          unoptimized
          width={large ? 64 : 32}
          height={large ? 64 : 32}
          className="size-full object-cover"
          src={executive.headshot}
          alt=""
        />
      ) : initials?.includes(" · ") && !large ? (
        initials
          .split(" · ")
          .map((name) => name[0])
          .join("")
      ) : (
        initials
      )}
    </span>
  );
}

export function EvidenceBadge({ company }: { company: Company }) {
  return (
    <span className="mt-1 inline-block rounded-md border border-cyan/20 bg-cyan/5 px-1.5 py-1 text-[11px] font-medium leading-tight text-cyan">
      <span className="sr-only">Evidence coverage · </span>
      {company.evidenceCoverage}
    </span>
  );
}
