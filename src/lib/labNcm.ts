// Lab beside the Next-Concept Modelling log. Figures are made from the project's run results
// (runs/*/results.json and samples.md) by logbook/make_lab_figures.py in that repo.

import type { Lab } from "./labs";

const NCM_REPO = "https://github.com/RohitCds/next-concept-modelling";
const file = (path: string) => `${NCM_REPO}/blob/main/${path}`;

export const NCM_LAB: Lab = {
  title: "Next-concept modelling, level by level",
  media: "/lab/ncm",
  repo: NCM_REPO,
  steps: [
    { short: "Idea", github: NCM_REPO, githubLabel: "README" },
    { short: "Compressor", github: file("ncm/compressor.py"), githubLabel: "compressor.py" },
    { short: "Generator", github: file("ncm/generator.py"), githubLabel: "generator.py" },
    { short: "Laptop", github: file("scripts/run_all.sh"), githubLabel: "run_all.sh" },
    { short: "Kaggle", github: file("kaggle/ncm_kaggle.ipynb"), githubLabel: "Kaggle notebook" },
    { short: "Paper", github: file("scripts/official_eval.py"), githubLabel: "official_eval.py" },
    { short: "Lessons", github: NCM_REPO, githubLabel: "The whole repo" },
  ],
  frames: [
    {
      id: "passes",
      step: 0,
      title: "One token at a time",
      figures: [{ src: "01_passes.svg", alt: "64 small squares, one pass per token, next to 7 wide blocks, one pass per level" }],
      note: "A 64-token story: 64 trips through a normal model, 7 through NCM.",
    },
    {
      id: "levels",
      step: 0,
      title: "Outline first, details later",
      figures: [{ src: "02_levels.svg", alt: "Seven rows of boxes: 1, 2, 4, 8, 16, 32 and 64 codes" }],
    },
    {
      id: "compressor",
      step: 1,
      title: "A real story, rebuilt from more and more levels",
      figures: [
        {
          src: "03_compressor_rebuild.svg",
          alt: "The same story decoded from 1, 3, 5, 6 and all 7 levels, getting closer to the real text",
          caption: "One code already knows it's a once-upon-a-time story about Tom. All 127 get 97% of tokens right.",
        },
      ],
    },
    {
      id: "generator",
      step: 2,
      title: "Generating: one level per pass",
      figures: [
        {
          src: "04_ncm_sample.svg",
          alt: "A generated story decoded after passes 1, 3, 5 and 7",
          caption: "A sample from the laptop model. It starts well and then loses the thread.",
        },
      ],
    },
    {
      id: "laptop",
      step: 3,
      title: "Round one: the race on a laptop",
      figures: [
        { src: "05_laptop_speed.svg", alt: "Bar chart: NCM is 5.46 times faster at batch 1, falling to 1.25 times at batch 256" },
        { src: "05_laptop_quality.svg", alt: "Bar chart of Gen PPL: real stories 16, through the compressor 20, left-to-right 22, NCM 153" },
      ],
      note: "Both models have about 6 million parameters and 64-token stories.",
    },
    {
      id: "kaggle",
      step: 4,
      title: "Round two: bigger, on a free GPU",
      figures: [
        {
          src: "06_compressor_levels.svg",
          alt: "Bar chart: tokens rebuilt right from the first k of 12 levels, rising from 8% to 98.6%",
          caption: "The bigger compressor: almost every token comes back from all 12 levels.",
        },
        { src: "06_speedup.svg", alt: "Line chart: NCM speed-up falls as the batch grows, crossing break-even near 64 to 256" },
      ],
    },
    {
      id: "paper-model",
      step: 5,
      title: "Round three: the authors' model",
      figures: [
        {
          src: "07_paper_sample.svg",
          alt: "A story from the paper's model decoded after levels 2, 4, 8 and 12",
          caption: "The paper's model on my MacBook: nothing readable early on, a story at the last level.",
        },
        {
          src: "07_ppl_all.svg",
          alt: "Bar chart of Gen PPL: real 18, paper's NCM 21, left-to-right 22, our Kaggle NCM 112, laptop NCM 153",
          caption: "*The laptop run was scored on 64-token stories, the rest on 128.",
        },
      ],
    },
    {
      id: "scale",
      step: 6,
      title: "The outline is the hard part",
      figures: [
        {
          src: "08_loss_by_level.svg",
          alt: "Bar chart: the generator's loss is high at the coarse levels and near zero at the finest",
          caption: "Coarse levels stay close to guessing; fine levels are nearly solved.",
        },
      ],
    },
    {
      id: "replace",
      step: 6,
      title: "Does it replace LLMs?",
      figures: [{ src: "07_ppl_all.svg", alt: "Bar chart: the paper's NCM matches, but doesn't beat, a same-size left-to-right model" }],
    },
    {
      id: "short",
      step: 6,
      title: "Short answers cost the same",
      figures: [{ src: "02_levels.svg", alt: "Seven levels, the same seven passes for any length" }],
      note: "The number of passes is the number of levels, whatever the length.",
    },
    {
      id: "hardware",
      step: 6,
      title: "Fewer steps, more arithmetic",
      figures: [{ src: "06_speedup.svg", alt: "Line chart: NCM wins at small batches and loses its lead at big ones" }],
    },
    {
      id: "streaming",
      step: 6,
      title: "Nothing to stream until the end",
      figures: [{ src: "07_paper_sample.svg", alt: "Early levels are unreadable; only the last level is a story" }],
    },
    {
      id: "facts",
      step: 6,
      title: "Run it yourself",
      figures: [],
      note: "The laptop run takes about three hours on an M4. The bigger one runs on Kaggle's free GPUs.",
    },
  ],
};
