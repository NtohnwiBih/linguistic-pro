export const WRITING_SECONDS = 60 * 60;
export const writingTasks = [
  { id: 1, title: 'A city on the move', minimum: 150, minutes: 20, kind: 'Report',
    prompt: 'The chart below shows the percentage of commuters using four forms of transport in the city of Bellford in 2000, 2010 and 2020.',
    instruction: 'Summarise the information by selecting and reporting the main features, and make comparisons where relevant.' },
  { id: 2, title: 'Investing in public transport', minimum: 250, minutes: 40, kind: 'Essay',
    prompt: 'Some people believe that governments should spend more money on public transport rather than building new roads. Others believe that building roads is the best way to reduce traffic congestion.',
    instruction: 'Discuss both these views and give your own opinion. Give reasons for your answer and include any relevant examples from your own knowledge or experience.' },
] as const;

export type WritingTaskId = 1 | 2;
export type WritingAnswers = Record<WritingTaskId, string>;

export function countWritingWords(text: string): number {
  return text.match(/[\p{L}\p{N}]+(?:['’−-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

export function writingLocked(seconds: number, submitted: boolean): boolean {
  return seconds <= 0 || submitted;
}

export function remainingWritingSeconds(seconds: number): number {
  return Math.max(0, seconds - 1);
}

export function writingDownload(answers: WritingAnswers): string {
  return writingTasks.map(task => `WRITING TASK ${task.id}\n${task.prompt}\n${task.instruction}\n\n${answers[task.id] || '(No response)'}\n\nWord count: ${countWritingWords(answers[task.id])}`).join('\n\n--------------------\n\n');
}