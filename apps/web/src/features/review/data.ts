export const reviewItems = [
  {
    id: "r1",
    skill: "reading",
    prompt: "Which heading best fits paragraph C?",
    yours: "iv. Early inventions",
    correct: "vii. A change in public attitude",
    tip: "Look for the paragraph’s main idea, not a detail it mentions.",
  },
  {
    id: "r2",
    skill: "listening",
    prompt: "The library closes at ____ on Fridays.",
    yours: "6:15",
    correct: "6:50",
    tip: "“Fifteen” and “fifty” differ in stress: fif-TEEN vs FIF-ty.",
  },
  {
    id: "r3",
    skill: "writing",
    prompt: "Choose the stronger topic sentence.",
    yours: "There are many views about this.",
    correct: "Remote work benefits employees more than employers.",
    tip: "A clear position helps the examiner follow your argument.",
  },
  {
    id: "r4",
    skill: "reading",
    prompt: "The author says solar power is cheapest. (T/F/NG)",
    yours: "True",
    correct: "Not given",
    tip: "If the text never compares costs, the answer is Not given.",
  },
] as const;
