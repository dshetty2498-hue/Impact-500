import styles from "./publication.module.css";
import Link from "next/link";
import Image from "next/image";
import { coverDescriptions, publicationPath } from "@/lib/publication-metadata";
import type { ResearchPublication } from "@/lib/domain/types";
export function ReadingCard({
  item,
  library = false,
}: {
  item: ResearchPublication;
  library?: boolean;
}) {
  return (
    <Link href={publicationPath(item.slug)}>
      <Image
        width={620}
        height={395}
        alt={coverDescriptions[item.slug]}
        src={item.cover}
        sizes="(max-width:700px) 95vw, 380px"
        style={{ objectPosition: item.coverPosition }}
      />
      <p>
        {item.type} · <time dateTime={item.publishedAt}>{item.date}</time>
      </p>
      {library ? <h2 className={styles.libraryTitle}>{item.title}</h2> : <h3>{item.title}</h3>}
      <div className="mt-3">{item.excerpt}</div>
    </Link>
  );
}
