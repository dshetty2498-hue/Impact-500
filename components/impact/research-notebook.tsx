"use client";

import Link from "next/link";
import { ArrowUpRight, Bookmark, BookOpenText, Plus, Trash2 } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { useMemberData } from "@/components/member/member-data";

type Note = {
  id: string;
  question: string;
  evidence: string;
  analysis: string;
  source: string;
  createdAt: string;
};

const storageKey = "impact-horizon-research-notebook-v1";

function safeNotes(value: unknown): Note[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is Note =>
      typeof item === "object" &&
      item !== null &&
      typeof item.id === "string" &&
      typeof item.question === "string" &&
      typeof item.evidence === "string" &&
      typeof item.analysis === "string" &&
      typeof item.source === "string" &&
      typeof item.createdAt === "string" &&
      Number.isFinite(Date.parse(item.createdAt)),
  );
}

export function ResearchNotebook() {
  const { bookmarks, ready } = useMemberData();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setNotes(safeNotes(JSON.parse(localStorage.getItem(storageKey) ?? "[]")));
    } catch {
      setNotes([]);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(notes));
      } catch {
        // Keep the current session usable when browser storage is unavailable.
      }
    }
  }, [loaded, notes]);

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const question = String(form.get("question") ?? "").trim();
    const evidence = String(form.get("evidence") ?? "").trim();
    const analysis = String(form.get("analysis") ?? "").trim();
    const source = String(form.get("source") ?? "").trim();
    if (!question || !evidence) return;
    setNotes((current) => [
      {
        id: crypto.randomUUID(),
        question,
        evidence,
        analysis,
        source,
        createdAt: new Date().toISOString(),
      },
      ...current,
    ]);
    event.currentTarget.reset();
  }

  function removeNote(id: string) {
    setNotes((current) => current.filter((note) => note.id !== id));
  }

  const date = (value: string) =>
    new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));

  return (
    <div className="mt-12 grid gap-12 xl:grid-cols-[minmax(0,1.25fr)_minmax(18rem,.75fr)]">
      <section aria-labelledby="notes-title">
        <div className="flex items-end justify-between gap-4 border-b pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-cyan">
              Working notes
            </p>
            <h2 id="notes-title" className="display mt-2 text-3xl">
              Your notebook
            </h2>
          </div>
          <span className="text-sm tabular-nums text-slate-500" aria-live="polite">
            {notes.length} {notes.length === 1 ? "note" : "notes"}
          </span>
        </div>

        <form
          onSubmit={saveNote}
          className="mt-6 grid gap-5 rounded-2xl border bg-panel/60 p-5 sm:p-7"
        >
          <label className="grid gap-2 text-sm font-medium text-slate-200">
            Research question or title
            <input
              name="question"
              required
              maxLength={140}
              className="form-control"
              placeholder="What should I examine?"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-200">
            Evidence and source notes
            <textarea
              name="evidence"
              required
              rows={3}
              maxLength={3000}
              className="form-control resize-y"
              placeholder="What does the source say? Record the measure and its scope."
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-200">
            Your analysis or next step <span className="font-normal text-slate-500">Optional</span>
            <textarea
              name="analysis"
              rows={3}
              maxLength={3000}
              className="form-control resize-y"
              placeholder="What does this evidence suggest, and what remains to check?"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-200">
            Source URL <span className="font-normal text-slate-500">Optional</span>
            <input
              name="source"
              type="url"
              maxLength={500}
              className="form-control"
              placeholder="https://"
            />
          </label>
          <div>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-cyan px-4 font-semibold text-ink transition hover:bg-cyan/85"
            >
              <Plus aria-hidden className="size-4" /> Save note
            </button>
          </div>
        </form>

        <div className="mt-7 divide-y border-y">
          {!loaded ? (
            <p className="py-6 text-sm text-slate-500">Loading your notebook…</p>
          ) : notes.length ? (
            notes.map((note) => (
              <article key={note.id} className="py-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-500">
                      {date(note.createdAt)}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-slate-100">{note.question}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeNote(note.id)}
                    aria-label={`Delete note: ${note.question}`}
                    className="focus-ring rounded-lg border p-2 text-slate-400 transition hover:border-red-400/40 hover:text-red-300"
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-300">
                  {note.evidence}
                </p>
                {note.analysis && (
                  <p className="mt-3 whitespace-pre-wrap border-l-2 border-cyan/40 pl-4 text-sm leading-7 text-slate-400">
                    {note.analysis}
                  </p>
                )}
                {/^https?:\/\//i.test(note.source) && (
                  <a
                    href={note.source}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-sm text-cyan hover:text-white"
                  >
                    Open source <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </article>
            ))
          ) : (
            <div className="py-9">
              <BookOpenText aria-hidden className="size-6 text-slate-500" />
              <h3 className="mt-3 font-semibold">Start with a question.</h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                Capture what a source says, then write down what you think it means. Your first note
                will appear here.
              </p>
            </div>
          )}
        </div>
      </section>

      <aside aria-labelledby="saved-title">
        <div className="flex items-end justify-between gap-4 border-b pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-cyan">
              Your reading list
            </p>
            <h2 id="saved-title" className="display mt-2 text-3xl">
              Saved research
            </h2>
          </div>
          <Bookmark aria-hidden className="mb-1 size-5 text-cyan" />
        </div>
        {!ready ? (
          <p className="py-6 text-sm text-slate-500">Loading saved research…</p>
        ) : bookmarks.length ? (
          <ul className="divide-y border-b">
            {bookmarks.map((item) => (
              <li key={`${item.type}-${item.slug}`} className="py-4">
                <p className="text-xs uppercase tracking-wider text-slate-500">
                  {item.type} · {date(item.savedAt)}
                </p>
                <Link
                  href={item.href}
                  className="mt-2 inline-flex items-start gap-2 font-medium text-slate-200 hover:text-cyan"
                >
                  {item.title} <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-7">
            <p className="text-sm leading-6 text-slate-400">
              Save a company or publication with its bookmark control, and it will appear in this
              list.
            </p>
          </div>
        )}
        <div className="mt-8 grid gap-3 border-t pt-6">
          <Link
            href="/research"
            className="inline-flex items-center justify-between rounded-xl border p-4 text-sm hover:border-cyan/40 hover:text-cyan"
          >
            Browse research library <ArrowUpRight aria-hidden className="size-4" />
          </Link>
          <Link
            href="/public-index"
            className="inline-flex items-center justify-between rounded-xl border p-4 text-sm hover:border-cyan/40 hover:text-cyan"
          >
            Open the Public Index <ArrowUpRight aria-hidden className="size-4" />
          </Link>
        </div>
      </aside>
    </div>
  );
}
