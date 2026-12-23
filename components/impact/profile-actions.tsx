"use client";
import Link from "next/link";
import { useState } from "react";
import { Download, Share2 } from "lucide-react";
import { BookmarkButton } from "@/components/member/bookmark-button";
export function ProfileActions({ name, slug }: { name: string; slug: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Link className="button-secondary" href={`/compare?company=${encodeURIComponent(slug)}`}>
        Compare company
      </Link>
      <button
        onClick={() => window.print()}
        className="button-secondary"
        aria-label={`Save ${name} profile as a PDF`}
      >
        <Download className="size-4" />
        Save profile as PDF
      </button>
      <BookmarkButton type="company" slug={slug} title={name} href={`/companies/${slug}`} />
      <button
        onClick={async () => {
          try {
            if (navigator.share) {
              await navigator.share({ title: `${name} · Impact500`, url: window.location.href });
              setMessage("Link shared.");
            } else {
              await navigator.clipboard.writeText(window.location.href);
              setMessage("Link copied.");
            }
          } catch (error) {
            if (!(error instanceof DOMException && error.name === "AbortError"))
              setMessage("Use your browser share menu to share this profile.");
          }
        }}
        className="button-secondary"
        aria-label={`Share ${name} profile`}
      >
        <Share2 className="size-4" />
        Share profile
      </button>
      <span role="status" className="self-center text-xs text-zinc-400">
        {message}
      </span>
    </div>
  );
}
