"use client";
import { useEffect, useState } from "react";
const sections = [
  ["overview", "Overview"],
  ["pillars", "Pillars"],
  ["evidence", "Evidence"],
  ["peers", "Peers"],
  ["performance", "History"],
  ["leadership", "Leadership"],
  ["sources", "Sources"],
];
export function ProfileSectionNav() {
  const [active, setActive] = useState("overview");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    for (const [id] of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);
  return (
    <nav
      aria-label="Company profile sections"
      className="sticky top-[4.4rem] z-20 mt-8 overflow-x-auto border-y bg-ink/95"
    >
      <div className="flex min-w-max gap-2 py-3">
        {sections.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            onKeyDown={(event) => {
              const links = Array.from(event.currentTarget.parentElement!.querySelectorAll("a"));
              const index = links.indexOf(event.currentTarget);
              const next =
                event.key === "ArrowRight"
                  ? links[(index + 1) % links.length]
                  : event.key === "ArrowLeft"
                    ? links[(index + links.length - 1) % links.length]
                    : event.key === "Home"
                      ? links[0]
                      : event.key === "End"
                        ? links.at(-1)
                        : null;
              if (next) {
                event.preventDefault();
                next.focus();
              }
            }}
            className={`focus-ring rounded-full px-4 py-2 text-sm transition ${active === id ? "bg-cyan/10 text-cyan" : "text-zinc-400 hover:text-white"}`}
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
