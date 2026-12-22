import { passages, readingKey } from './reading-data';

export const READING_SECONDS = 60 * 60;
export function passageOf(question: number) { return question <= 13 ? 0 : question <= 26 ? 1 : 2; }
export function normaliseReading(value: string) {
  return value.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');
}
export function wordCount(value: string) { return value.trim() ? value.trim().split(/\s+/).length : 0; }
export function isReadingCorrect(question: number, value: string | undefined) {
  const accepted = readingKey[question];
  if (!accepted || !value?.trim()) return false;
  const group = passages.flatMap(p => p.groups).find(g => g.items.some(i => i.n === question));
  if (group?.wordLimit && wordCount(value) > group.wordLimit) return false;
  return accepted.map(normaliseReading).includes(normaliseReading(value));
}
export function readingScore(answers: Record<number, string>) {
  return Array.from({ length: 40 }, (_, i) => i + 1).filter(n => isReadingCorrect(n, answers[n])).length;
}
/** Gap-fill questions whose answer exceeds the stated word limit. */
export function overWordLimit(answers: Record<number, string>) {
  return passages.flatMap(p => p.groups).filter(g => g.wordLimit).flatMap(g => g.items.filter(i => wordCount(answers[i.n] ?? '') > (g.wordLimit ?? 0)).map(i => i.n));
}
