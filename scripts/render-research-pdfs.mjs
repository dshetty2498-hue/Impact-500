// Run against the built site. BROWSER_PATH selects a Chromium executable;
// PUPPETEER_MODULE can point to an existing puppeteer-core installation.
import { mkdir, rename, rm } from "node:fs/promises";
import { resolve } from "node:path";
const { default: puppeteer } = await import(process.env.PUPPETEER_MODULE || "puppeteer-core");
const base = new URL(process.env.REPORT_BASE_URL || "http://127.0.0.1:3000");
const response = await fetch(new URL("/api/articles", base));
if (!response.ok) throw new Error("Could not load publication list: " + response.status);
const { data } = await response.json();
const browser = await puppeteer.launch({
  executablePath: process.env.BROWSER_PATH,
  args: process.env.CHROMIUM_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await mkdir("public/reports", { recursive: true });
  for (const { slug } of data) {
    const route = "/research/" + slug;
    const result = await page.goto(new URL(route, base).href, { waitUntil: "networkidle2" });
    if (!result?.ok()) throw new Error("Could not render " + route);
    if (new URL(page.url()).pathname.startsWith("/annual-reports/")) continue;
    await page.emulateMediaType("print");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.querySelectorAll("article header img")].map((img) => img.decode()),
      );
      const canonical = document.querySelector('link[rel="canonical"]').href;
      for (const link of document.querySelectorAll('article a[href^="/"]')) {
        link.href = new URL(link.getAttribute("href"), canonical).href;
      }
    });
    await page.waitForSelector("article svg.recharts-surface");
    const destination = resolve("public/reports", "impact500-" + slug + ".pdf");
    const temporary = destination + ".tmp";
    try {
      await page.pdf({
        path: temporary,
        format: "A4",
        preferCSSPageSize: true,
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate:
          '<div style="width:100%;text-align:center;font:9px Arial;color:#354f47">Impact500 · <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
        tagged: true,
      });
      await rename(temporary, destination);
    } finally {
      await rm(temporary, { force: true });
    }
    await page.emulateMediaType("screen");
    console.log(slug);
  }
} finally {
  await browser.close();
}
