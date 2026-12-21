import type { Edition } from "@/lib/annual-reports";

export const annual2025 = {
  year: 2025,
  slug: "annual-outlook-2025",
  headline: "The weight of",
  emphasis: "a promise",
  tagline:
    "What changes after a company makes a public commitment? In our first year, we followed that question from the shop floor to the boardroom.",
  credit: {
    name: "Karsten Würth",
    place: "Mölsheim, Germany",
    href: "https://unsplash.com/photos/structural-shot-of-wind-mills-during-daytime-UbGYPMbMYP8",
  },
  opening: {
    label: "The first year",
    title: "After the training ends",
    paragraphs: [
      "A retailer can tell you how many people finished a training course. Can it tell you how many of them earned a raise, moved into a better job or stayed with the company a year later?",
      "That second question guided Impact500 in its first year. Our annual outlook asked what separates a public promise from a change in how a business operates. Our research on retail workers put the question to a practical test.",
      "Training hours tell us something useful about the time a company puts into a program. To learn what employees gained, we need to follow the same group of people after the course ends. Even then, a promotion may reflect a new store opening or a change in hiring. A good report gives readers enough context to weigh those possibilities.",
    ],
  },
  quote: {
    text: "Research should make accountability accessible.",
    attribution: "From the founder’s profile",
    href: "/founder",
  },
  analysis: {
    label: "The framework",
    title: "Four ways to read a company",
    paragraphs: [
      "Impact500 launched in 2025 with a framework developed the year before. We wanted a student reading a first annual filing and a researcher comparing several employers to have a common starting point.",
      "Consider a retailer opening a distribution center. Its electricity use belongs in the environmental review. Its budget shows which improvements management is willing to fund. A local grant raises questions about who benefits. Working conditions belong in the ethics review. Each question calls for different evidence.",
    ],
    takeaway:
      "A single score can hide uneven performance. Start with the pillar closest to the decision you care about, then follow the company’s disclosure back to its original source.",
  },
  fieldwork: {
    label: "Field notes",
    title: "Three promises worth following",
    intro:
      "Across the year’s research, three questions kept coming up. Who has the power to act? What did the company measure? Who experienced the result?",
    photo: "retail-workforce-signal",
    caption:
      "In retail, a useful workforce measure follows employees beyond the end of a training program.",
    cases: [
      {
        title: "Workforce outcomes",
        body: [
          "Our retail study identified a gap between counting participants and following their careers. A store can report rising enrollment while leaving readers unable to tell whether hourly employees had the same access to training as managers.",
          "Start with everyone eligible for the course. Show how many enrolled, how many finished and how many later moved into higher-paid roles. Keep seasonal workers visible. Excluding them halfway through changes the group under study.",
        ],
        link: "Read the retail workforce study",
        href: "/research/retail-workforce-signal",
      },
      {
        title: "Supply chain emissions",
        body: [
          "Walmart’s Project Gigaton invites suppliers to report projects that reduce, avoid or capture emissions. The distinction between a project estimate and a company’s total footprint matters here.",
          "A more efficient delivery route can avoid emissions compared with the old route. If the number of deliveries rises, total emissions can still grow. To understand the change, look for both the project estimate and the annual total, with the same suppliers and activities included each year.",
        ],
        link: "Explore Walmart’s profile",
        href: "/companies/walmart",
      },
      {
        title: "AI governance",
        body: [
          "Microsoft’s Responsible AI Standard gives readers a place to start when examining how a technology company reviews an AI product. The next question is what happened when a test raised a concern.",
          "A useful account would name who reviewed the issue, which safeguard changed and how the team checked the result. Where an incident involves sensitive information, a company can explain the decision without identifying the people affected.",
        ],
        link: "Explore Microsoft’s profile",
        href: "/companies/microsoft",
      },
    ],
  },
  review: {
    label: "Publications",
    title: "Research in this edition",
    intro:
      "The two studies in this edition approached the same problem at different scales. The outlook set out a test for corporate accountability. The retail study took that test into the workplace.",
    milestones: [
      {
        date: "2026-07-22",
        title: "The first annual outlook",
        detail:
          "Impact500 Research Team examined how a commitment moves from a public announcement to a decision that someone inside the business owns.",
        href: "#opening",
      },
      {
        date: "2026-07-22",
        title: "A closer look at retail work",
        detail:
          "Impact500 Research Team asked what retention, pay and internal mobility can tell us about the value of workforce programs.",
        href: "/research/retail-workforce-signal",
      },
    ],
  },
  close: {
    label: "Looking ahead",
    title: "A question to carry into 2026",
    paragraphs: [
      "Could another reader repeat the comparison? That is the test we want to apply as the index grows. A reader should be able to find the baseline, identify the people and operations covered, and understand any change in the way a company counts.",
      "For the next annual review, we want to see how those questions hold up across industries. A training program, an emissions target and an AI review each have their own definition of success. In each case, the most revealing detail may be the decision a company made when the results fell short.",
    ],
  },
  sources: [
    {
      title: "Founder’s profile and project timeline",
      note: "Impact500 · Launch, mission and founder’s words",
      href: "/founder",
    },
    {
      title: "Research library",
      note: "Impact500 · Dated publications and bylines",
      href: "/research",
    },
    {
      title: "The workforce signals missing from retail ESG reports",
      note: "Impact500 Research Team · July 22, 2026",
      href: "/research/retail-workforce-signal",
    },
    {
      title: "Research methodology",
      note: "Impact500 · Current pillar definitions and weighting",
      href: "/methodology",
    },
    {
      title: "Project Gigaton supplier update",
      note: "Walmart · February 21, 2024",
      href: "https://corporate.walmart.com/news/2024/02/21/walmart-suppliers-lead-the-charge-help-deliver-project-gigaton-goal-more-than-six-years-early",
    },
    {
      title: "Responsible AI Transparency Report",
      note: "Microsoft · Governance, reviews and safeguards",
      href: "https://www.microsoft.com/dmc/en-us/corporate-responsibility/responsible-ai-transparency-report/",
    },
  ],
  related: ["credible-climate", "ai-accountability"],
} satisfies Edition;
