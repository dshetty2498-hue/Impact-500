import type { Edition } from "@/lib/annual-reports";

export const annual2026 = {
  year: 2026,
  slug: "impact-horizon-2026",
  headline: "Beyond the",
  emphasis: "rankings",
  tagline:
    "A closer look at the Fortune 500, the industries behind the numbers and what a single score can leave out.",
  credit: {
    name: "Frolicsome Fairy",
    place: "New York City",
    href: "https://unsplash.com/photos/a-city-skyline-with-skyscrapers-lit-up-at-sunset-PI3ftKmeptI",
  },
  opening: {
    label: "The year in review",
    title: "What makes a fair comparison?",
    paragraphs: [
      "Two companies publish a percentage for recyclable packaging. One describes how it designs a package. The other weighs what comes off a production line. Put the numbers side by side and it looks obvious who is ahead.",
      "Then ask how much packaging households actually recycled. Neither percentage answers the question.",
      "In 2026, Impact Horizon expanded its research to cover the Fortune 500. That gave us a much wider choice of companies to compare. It also made the choice of peers more consequential. A useful comparison starts with the companies’ operations, the people they serve and what their disclosures actually count.",
    ],
  },
  quote: {
    text: "Transparency is not a courtesy — it is a corporate obligation.",
    attribution: "From the 2026 founder’s letter, page 2",
    href: "/reports/impact-horizon-annual-report-2026.pdf#page=2",
  },
  analysis: {
    label: "Industry coverage",
    title: "The company a company keeps",
    paragraphs: [
      "An industry average means something different to a company with one peer than it does to a company with twenty. In the smallest groups, the company you are studying may account for half of its own benchmark.",
      "We grouped the industries in the 2026 index by how many companies each contains. Each industry counts once in the figure, so a large utility group and a small freight group carry the same weight here.",
    ],
    takeaway:
      "For a small group, read the individual profiles before treating the average as typical. For a larger one, check whether the companies earn their revenue in similar ways. A shared industry label only gets you so far.",
  },
  fieldwork: {
    label: "Field notes",
    title: "A package’s second life",
    intro:
      "In the September–October review, we followed two packaging disclosures from fiscal 2026. Each describes work that happens before a customer decides what to put in the recycling bin.",
    photo: "retail-index",
    caption:
      "A package can meet a design standard and still face a different set of rules at a local sorting facility.",
    cases: [
      {
        title: "Estée Lauder",
        figure: "67%",
        unit: "of packaging designed to be recyclable",
        body: [
          "Estée Lauder reports the share of its packaging designed for recycling. The measure tells us about choices made during product development. It leaves open how widely local waste systems accept those materials.",
        ],
        link: "Read the company disclosure",
        href: "https://www.elcompanies.com/en/news-and-media/newsroom/press-releases/2026/10-28-2026",
      },
      {
        title: "Amcor",
        figure: "78%",
        unit: "of packaging production by weight classified as recyclable or recycle-ready",
        body: [
          "Amcor includes both recyclable and recycle-ready packaging and measures production by weight. A heavy container therefore contributes more to this percentage than a light wrapper. Counting each item once would answer a different question.",
        ],
        link: "Read the sustainability report",
        href: "https://www.amcor.com/sustainability/sustainability-report",
      },
    ],
    takeaway:
      "To measure recovery, follow the material after sale. How much did local programs collect, how much survived sorting, and how much became usable material? Until we know those amounts for comparable markets, these disclosures cannot tell us which company recovered more.",
  },
  review: {
    label: "Publications",
    title: "A larger research library",
    intro:
      "The year began with work on ethics, environmental leadership and philanthropy. The spring and summer reports took those questions into individual industries, from financial services and retail to health care and technology.",
    milestones: [
      {
        date: "2026-02-20",
        title: "Ethics and governance",
        detail:
          "The first report of the year examined how boards oversee conduct and how companies respond when controls fail.",
        href: "/research/ethics-governance",
      },
      {
        date: "2026-06-11",
        title: "Sources on company profiles",
        detail:
          "Company pages began showing review dates, research notes and links to supporting documents.",
        href: "/news/company-profile-refresh",
      },
      {
        date: "2026-07-24",
        title: "The annual assessment",
        detail:
          "The research team published the annual report, bringing the year’s industry work together.",
        href: "#opening",
      },
      {
        date: "2026-08-23",
        title: "The Fortune 500 baseline",
        detail:
          "The July–August cycle established the published comparison point for later reviews.",
        href: "/research-cycles",
      },
      {
        date: "2026-12-19",
        title: "A new review opens",
        detail:
          "The November–December cycle opened. The September–October review produced field notes without a new set of rankings.",
        href: "/research-cycles",
      },
    ],
  },
  close: {
    label: "Looking ahead",
    title: "What we want to see in 2027",
    paragraphs: [
      "When a company changes the definition behind a metric, we want readers to see both the change and its effect. That may mean asking for a restated baseline, separating a newly acquired business or showing how an estimate was calculated.",
      "Our next priority is to finish checking the source records before publishing a new ranking. We will keep the earlier scores available so that readers can trace any movement to the evidence and method behind it.",
    ],
  },
  sources: [
    {
      title: "Fortune 500 company index",
      note: "Impact Horizon · 2026 company and industry membership",
      href: "/leaderboard",
    },
    {
      title: "Research library",
      note: "Impact Horizon · Publication dates for both years",
      href: "/research",
    },
    {
      title: "Research cycles and field notes",
      note: "Impact Horizon · Review dates and packaging analysis",
      href: "/research-cycles",
    },
    {
      title: "Original 2026 annual report",
      note: "Impact500 · Founder’s letter, page 2. The archived scoring weights differ from the current methodology.",
      href: "/reports/impact-horizon-annual-report-2026.pdf",
    },
    {
      title: "Fiscal 2026 social impact and sustainability results",
      note: "The Estée Lauder Companies · October 28, 2026",
      href: "https://www.elcompanies.com/en/news-and-media/newsroom/press-releases/2026/10-28-2026",
    },
    {
      title: "Sustainability Report 2026",
      note: "Amcor · Packaging production by weight",
      href: "https://www.amcor.com/sustainability/sustainability-report",
    },
  ],
  related: ["retail-index", "transparency"],
} satisfies Edition;
