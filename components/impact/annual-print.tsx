"use client";

import { Check, ChevronDown, Copy, Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Entry = { id: string; label: string };

export function ReportContents({
  contents,
  year,
  children,
}: {
  contents: Entry[];
  year: number | string;
  children?: React.ReactNode;
}) {
  const [active, setActive] = useState(contents[0].id);
  const [open, setOpen] = useState(false);
  const [copy, setCopy] = useState("Copy link");
  const toggle = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = contents.map(({ id }) => document.getElementById(id));
    const update = () => {
      const threshold = window.innerHeight * 0.3;
      const current = sections
        .filter((section) => section && section.getBoundingClientRect().top <= threshold)
        .at(-1);
      setActive(current?.id ?? contents[0].id);
      const first = sections[0]?.getBoundingClientRect().top ?? 0;
      const last = sections.at(-1)?.getBoundingClientRect().bottom ?? 0;
      const fraction =
        (threshold - first) / Math.max(1, last - first - window.innerHeight + threshold);
      if (bar.current)
        bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, fraction))})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [contents]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, [open]);

  useEffect(() => {
    if (copy === "Copy link") return;
    const handle = window.setTimeout(() => setCopy("Copy link"), 2400);
    return () => window.clearTimeout(handle);
  }, [copy]);

  return (
    <nav aria-label="Report contents" ref={root}>
      <p>In this report</p>
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls={`chapters-${year}`}
        onClick={() => setOpen(!open)}
      >
        <span>Contents</span>
        <span>{contents.find((item) => item.id === active)?.label}</span>
        <ChevronDown aria-hidden size={17} />
      </button>
      <div data-open={open} id={`chapters-${year}`}>
        <ol>
          {contents.map(({ id, label }, i) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                onClick={() => {
                  setOpen(false);
                  document.getElementById(id)?.focus({ preventScroll: true });
                }}
              >
                <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                {label}
              </a>
            </li>
          ))}
        </ol>
        <div>
          <button type="button" onClick={() => window.print()}>
            <Printer size={16} aria-hidden />
            Print
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  window.location.origin + window.location.pathname,
                );
                setCopy("Copied");
              } catch {
                setCopy("Copy failed");
              }
            }}
          >
            {copy === "Copied" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            <span aria-live="polite">{copy}</span>
          </button>
          {children}
        </div>
      </div>
      <div ref={bar} aria-hidden />
    </nav>
  );
}

// Server HTML and print always carry the final figure. Only animate when
// arriving from off screen, and leave the accessible text stable.
export function ReportNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      element.getBoundingClientRect().top <= window.innerHeight ||
      !window.IntersectionObserver
    )
      return;
    let frame: number;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.matches(".reduce-motion, .simplified-animation")
      )
        return;
      const start = performance.now();
      const run = (now: number) => {
        const elapsed = Math.min(1, Math.max(0, (now - start) / 520));
        element.textContent = String(Math.max(1, Math.round(value * (1 - (1 - elapsed) ** 3))));
        if (elapsed < 1) frame = requestAnimationFrame(run);
      };
      frame = requestAnimationFrame(run);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = String(value);
    };
  }, [value]);
  return (
    <>
      <span ref={ref} aria-hidden>
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
