"use client";
import { useEffect, useState } from "react";
const sections = [
  ["overview", "Overview"],
  ["pillars", "Pillars"],
  ["risks", "Evidence"],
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
            className={`focus-ring rounded-full px-4 py-2 text-sm transition ${active === id ? "bg-cyan/10 text-cyan" : "text-zinc-400 hover:text-white"}`}
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
