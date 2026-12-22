import { describe, expect, it } from 'vitest';
import { passages, readingKey } from './reading-data';
import { isReadingCorrect, overWordLimit, passageOf, readingScore } from './reading-rules';

describe('reading rules', () => {
  it('has one question and one answer for each of 1–40', () => {
    const numbers = passages.flatMap(p => p.groups.flatMap(g => g.items.map(i => i.n)));
    expect(numbers).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
    expect(Object.keys(readingKey)).toHaveLength(40);
  });
  it('accepts case and spacing without accepting added words', () => {
    expect(isReadingCorrect(13, '  LATE   SUMMER  ')).toBe(true);
    expect(isReadingCorrect(13, 'The late summer')).toBe(false);
    expect(isReadingCorrect(3, 'not given')).toBe(true);
    expect(isReadingCorrect(13, 'summer')).toBe(false);
    expect(isReadingCorrect(1, '')).toBe(false);
  });
  it('flags gap answers over the two-word limit only', () => {
    expect(overWordLimit({ 7: 'the natural world', 1: 'NOT GIVEN', 26: 'blue light' })).toEqual([7]);
  });
  it('marks over-limit answers wrong rather than silently removing articles', () => {
    expect(readingScore({ 13: 'the late summer', 7: 'the nature' })).toBe(0);
  });
  it('scores and maps questions to passages', () => {
    expect(readingScore({ 1: 'TRUE', 2: 'TRUE', 40: 'C' })).toBe(2);
    expect([passageOf(13), passageOf(14), passageOf(27)]).toEqual([0, 1, 2]);
  });
});
