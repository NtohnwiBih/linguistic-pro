import { describe, expect, it } from 'vitest';
import { explanationContext, getAnswerKey, getQuestionPrompts, isCorrect, missedQuestions } from './answer-key';
import { testTwoTranscripts } from './test-two-data';
import { validateAnswer } from './rules';

describe('Test 02 content and isolation', () => {
  it('provides all 40 questions and answers with valid word limits', () => {
    expect(Object.keys(getAnswerKey('02'))).toHaveLength(40);
    expect(Object.keys(getQuestionPrompts('02'))).toHaveLength(40);
    for (let n = 1; n <= 40; n++) {
      const answer = getAnswerKey('02')[n]?.[0];
      expect(answer).toBeTruthy();
      if (!answer) throw new Error(`Missing answer ${n}`);
      expect(validateAnswer(answer)).toBe('');
      expect(isCorrect(n, answer, '02')).toBe(true);
    }
  });
  it('scores each test using only its own key', () => {
    expect(isCorrect(1, 'Sarah Bennett', '02')).toBe(true);
    expect(isCorrect(1, 'Alex Morgan', '02')).toBe(false);
    expect(isCorrect(1, 'Sarah Bennett', '01')).toBe(false);
    expect(isCorrect(11, 'B', '02')).toBe(true);
    expect(isCorrect(11, 'B', '01')).toBe(false);
    const answers = Object.fromEntries(Object.entries(getAnswerKey('02')).map(([n, accepted]) => [n, accepted[0] ?? '']));
    expect(missedQuestions(answers, '02')).toEqual([]);
  });
  it('resolves tutor passages from the selected test', () => {
    const context = explanationContext(2, '18 Willow Road', '02');
    expect(context.correctAnswer).toBe('18 Willow Lane');
    expect(context.transcript).toContain('Willow Lane');
    expect(context.transcript).not.toContain('Green Road');
    expect(explanationContext(40, '', '02').transcript).toBe(testTwoTranscripts[3]);
    expect(explanationContext(40, '', '02').correctAnswer).toBe('walking trail');
  });
});