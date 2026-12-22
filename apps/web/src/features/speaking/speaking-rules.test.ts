import { describe, expect, it } from 'vitest';
import { longTurnPhase, questionsFor, recordedCount, speakingQuestions } from './speaking-rules';

describe('Speaking rules', () => {
  it('gives one minute to prepare in Part 2', () => {
    expect(longTurnPhase(0)).toEqual({ phase: 'prep', left: 60 });
    expect(longTurnPhase(59)).toEqual({ phase: 'prep', left: 1 });
  });
  it('then allows up to two minutes of talking and stops', () => {
    expect(longTurnPhase(60)).toEqual({ phase: 'talk', left: 120 });
    expect(longTurnPhase(179)).toEqual({ phase: 'talk', left: 1 });
    expect(longTurnPhase(180)).toEqual({ phase: 'done', left: 0 });
  });
  it('has three parts with a single long-turn task', () => {
    expect(questionsFor(2)).toHaveLength(1);
    expect(questionsFor(1).length).toBeGreaterThan(0);
    expect(questionsFor(3).length).toBeGreaterThan(0);
  });
  it('counts only recordings for known questions', () => {
    expect(recordedCount({ '1-1': 'blob:a', 'x': 'blob:b' })).toBe(1);
    expect(recordedCount(Object.fromEntries(speakingQuestions.map(q => [q.id, 'u'])))).toBe(speakingQuestions.length);
  });
});
