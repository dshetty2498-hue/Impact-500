"use client";

export function AnnualPrint() {
  return (
    <button className="button-secondary" type="button" onClick={() => window.print()}>
      Download PDF <span className="text-xs">(Save as PDF)</span>
    </button>
  );
}
