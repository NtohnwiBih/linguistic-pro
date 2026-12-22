export const mockTests = [
  {
    id: "m1",
    title: "Full mock test 1",
    type: "Full test",
    minutes: 165,
    score: 6.5,
    date: "12 Oct",
  },
  { id: "m2", title: "Full mock test 2", type: "Full test", minutes: 165, score: null, date: null },
  { id: "m3", title: "Reading mini test", type: "Reading", minutes: 60, score: 7, date: "28 Oct" },
  {
    id: "m4",
    title: "Listening mini test",
    type: "Listening",
    minutes: 30,
    score: null,
    date: null,
  },
] as const;
