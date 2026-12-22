import { describe, expect, it } from 'vitest';
import { isCorrect, missedQuestions } from './answer-key';

describe('answer key', () => {
  it('accepts case and article variations', () => { expect(isCorrect(20, 'A Lead')).toBe(true); expect(isCorrect(38, 'car park')).toBe(true); });
  it('accepts time formats', () => { expect(isCorrect(7, '6:30')).toBe(true); });
  it('rejects wrong answers', () => { expect(isCorrect(19, 'sunrise')).toBe(false); expect(isCorrect(12, 'A')).toBe(false); });
  it('counts blanks as missed', () => { expect(missedQuestions({ 1: 'Alex Morgan' })).toHaveLength(39); });
  it('awards no mark when the stated word limit is exceeded', () => {
    expect(isCorrect(10, 'the free fitness assessment')).toBe(false);
    expect(isCorrect(38, 'the car park')).toBe(false);
  });
  it('accepts identifier spacing but not added words', () => {
    expect(isCorrect(4, '07700 900 123')).toBe(true);
    expect(isCorrect(3, 'bs1 4qf')).toBe(true);
    expect(isCorrect(5, 'the teacher')).toBe(false);
  });
});
