export type Mode = 'practice' | 'mock';
export const EXAM_SECONDS = 32 * 60;
export const CHECK_SECONDS = 2 * 60;
export const CHOICE_NUMBERS = [11, 12, 13, 14, 15, 16, 21, 22, 23, 24, 25, 26, 27];
export function validateAnswer(value: string, maxWords = 2): string {
  if (!value.trim()) return '';
  const tokens = value.trim().split(/\s+/);
  const words = tokens.filter((token) => !/^\d+(?:[.,:]\d+)*$/.test(token));
  const numbers = tokens.length - words.length;
  if (words.length > maxWords || numbers > 1) return `Use no more than ${maxWords} words and/or a number.`;
  return '';
}
export function canPause(mode: Mode) { return mode === 'practice'; }
/** Both papers use postcode and telephone fields; spaces do not change the identifier. */
export function listeningAnswerError(question: number, value: string): string {
  if (CHOICE_NUMBERS.includes(question)) return '';
  if (question === 3 && /^[a-z]{1,2}\d[a-z\d]?\s*\d[a-z]{2}$/i.test(value.trim())) return '';
  if (question === 4 && /^\+?\d[\d\s]*$/.test(value.trim())) return '';
  return validateAnswer(value);
}
export function canReplay(mode: Mode) { return mode === 'practice'; }
export function questionPart(question: number) { return Math.floor((question - 1) / 10); }
export function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}