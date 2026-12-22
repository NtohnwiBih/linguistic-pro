export const PREP_SECONDS = 60;
export const TALK_SECONDS = 120;
export type SpeakingPart = 1 | 2 | 3;
export type SpeakingQuestion = { id: string; part: SpeakingPart; text: string };

export const speakingParts = [
  { part: 1 as const, title: 'Introduction and interview', minutes: '4–5 minutes', intro: 'The examiner asks general questions about yourself and familiar topics.' },
  { part: 2 as const, title: 'Long turn', minutes: '3–4 minutes', intro: 'You have one minute to prepare, then speak for up to two minutes on the topic.' },
  { part: 3 as const, title: 'Discussion', minutes: '4–5 minutes', intro: 'The examiner asks broader questions connected to the Part 2 topic.' },
];

export const cueCard = {
  topic: 'Describe a journey you remember well.',
  points: ['where you were going', 'how you travelled', 'who you were with'],
  finalPoint: 'and explain why you remember this journey so well.',
};

export const speakingQuestions: SpeakingQuestion[] = [
  { id: '1-1', part: 1, text: 'Do you work or are you a student?' },
  { id: '1-2', part: 1, text: 'How do you usually travel to work or college?' },
  { id: '1-3', part: 1, text: 'Is public transport good where you live? Why or why not?' },
  { id: '1-4', part: 1, text: 'Do you enjoy walking? Where do you like to walk?' },
  { id: '2-1', part: 2, text: cueCard.topic },
  { id: '3-1', part: 3, text: 'Why do some people prefer to travel by car rather than by train?' },
  { id: '3-2', part: 3, text: 'How has the way people travel changed in your country in recent decades?' },
  { id: '3-3', part: 3, text: 'Should governments discourage people from flying? Why or why not?' },
  { id: '3-4', part: 3, text: 'How might transport in cities change in the future?' },
];

export function questionsFor(part: SpeakingPart) {
  return speakingQuestions.filter(q => q.part === part);
}

/** Part 2 phase: prep for 60s, then a 120s talk, then done. Elapsed is seconds since prep started. */
export function longTurnPhase(elapsed: number): { phase: 'prep' | 'talk' | 'done'; left: number } {
  if (elapsed < PREP_SECONDS) return { phase: 'prep', left: PREP_SECONDS - elapsed };
  if (elapsed < PREP_SECONDS + TALK_SECONDS) return { phase: 'talk', left: PREP_SECONDS + TALK_SECONDS - elapsed };
  return { phase: 'done', left: 0 };
}

export function recordedCount(recordings: Record<string, string>) {
  return speakingQuestions.filter(q => recordings[q.id]).length;
}

export const partTwoFollowUps: string[] = [
  'Would you like to make this journey again?',
  'Do you usually enjoy long journeys?',
];
