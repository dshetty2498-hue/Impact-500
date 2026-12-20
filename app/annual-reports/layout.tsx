import localFont from "next/font/local";
import styles from "./annual.module.css";

const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/newsreader-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--report-serif",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

const dmSans = localFont({
  src: "./fonts/dm-sans.woff2",
  weight: "100 1000",
  variable: "--report-sans",
  fallback: ["Arial", "sans-serif"],
});

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${styles.editions} ${newsreader.variable} ${dmSans.variable}`}>{children}</div>
  );
}
