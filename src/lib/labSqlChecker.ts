// The lab beside the SQL Checker log post. Kept in its own file so labs.ts stays a short registry.
// Figures are made by Desktop/Portfolio/logbook-drafts/sql-checker-figures.py from the numbers in the repo's docs/report.md.
import type { Lab } from "./labs";

const REPO = "https://github.com/RohitCds/sql-checker";
const blob = (path: string) => `${REPO}/blob/main/${path}`;
const tree = (path: string) => `${REPO}/tree/main/${path}`;

export const SQL_CHECKER_LAB: Lab = {
  title: "Checking AI-written SQL",
  media: "/lab/sql-checker",
  repo: REPO,
  steps: [
    { short: "Problem", github: blob("sqlcheck/harness.py"), githubLabel: "The harness" },
    { short: "Setup", github: tree("splits"), githubLabel: "The fixed split" },
    { short: "Results", github: blob("docs/report.md"), githubLabel: "The report" },
    { short: "Mistakes", github: tree("outputs/bird_dev/mistakes"), githubLabel: "Mistake tags" },
    { short: "Code", github: REPO, githubLabel: "The whole repo" },
  ],
  frames: [
    {
      id: "problem",
      step: 0,
      title: "Runs fine, still wrong",
      figures: [{ src: "01_wrong_query.png", alt: "A query counting heroes with power_name = 'stealth' returns 0; the right answer is 127", caption: "The data spells it 'Stealth', with a capital S." }],
      note: "The SQL looks right. The output shows the problem.",
    },
    {
      id: "setup",
      step: 1,
      title: "702 queries no checker trained on",
      figures: [{ src: "02_test_set.png", alt: "Of 702 test queries, 483 are correct, 49 fail to run, 48 return no rows and 122 run and return rows but are wrong", caption: "The 122 that run and return rows are the hard cases." }],
      note: "The three test databases were picked by a random seed before any result was seen.",
    },
    {
      id: "output",
      step: 2,
      title: "Show it the output",
      figures: [{ src: "03_seeing_output.png", alt: "AUROC rises for every checker when it sees the query's output: Qwen 0.760 to 0.855, Gemma 0.781 to 0.857, ModernBERT 0.705 to 0.851", caption: "Trained for 5 epochs instead of 3, ModernBERT reaches 0.881." }],
    },
    {
      id: "second-opinion",
      step: 2,
      title: "A second opinion",
      figures: [{ src: "04_second_opinion.png", alt: "After Qwen passes a query, ModernBERT catches 58% of the remaining wrong ones and Gemma 31%; after Gemma, ModernBERT 58% and Qwen 45%", caption: "Lines show 95% intervals. ModernBERT flags about 9% of the correct queries along the way." }],
    },
    {
      id: "broken",
      step: 2,
      title: "Broken on purpose",
      figures: [{ src: "05_broken_queries.png", alt: "Across three seeds, adding deliberately broken training queries lowers the share caught from 74.9% to 69.3%", caption: "Each dot is one training seed." }],
    },
    {
      id: "mistakes",
      step: 3,
      title: "Which mistakes get caught",
      figures: [{ src: "06_mistakes.png", alt: "Share of each kind of mistake caught by Qwen, Gemma and ModernBERT", caption: "Small groups, so read it as a sketch." }],
    },
    {
      id: "defensible",
      step: 3,
      title: "Is “wrong” really wrong?",
      figures: [{ src: "07_defensible.png", alt: "Of the 122 hard wrong queries, 71 are really wrong and 51 are arguably right" }],
      note: "The tags are a first pass and haven't been checked by a second person.",
    },
    {
      id: "code",
      step: 4,
      title: "Run it yourself",
      figures: [],
      note: "Every step is a script. The saved predictions let you rebuild every table without a GPU.",
    },
  ],
};
