import { describe, it, expect } from 'vitest';
import { canPause, canReplay, CHECK_SECONDS, EXAM_SECONDS, listeningAnswerError, questionPart, validateAnswer } from './rules';
describe('IELTS exam rules', () => {
  it('accepts two words and one number', () => { expect(validateAnswer('Green Road 24')).toBe(''); });
  it('rejects more than two words', () => { expect(validateAnswer('the green road')).not.toBe(''); });
  it('rejects more than one number', () => { expect(validateAnswer('24 25')).not.toBe(''); });
  it('allows practice pausing', () => { expect(canPause('practice')).toBe(true); });
  it('allows practice replay', () => { expect(canReplay('practice')).toBe(true); });
  it('disallows mock pausing', () => { expect(canPause('mock')).toBe(false); });
  it('disallows mock replay', () => { expect(canReplay('mock')).toBe(false); });
  it('provides thirty minutes and two minutes checking', () => { expect(EXAM_SECONDS).toBe(1920); });
  it('provides two minutes of checking after the final recording', () => { expect(CHECK_SECONDS).toBe(120); });
  it('allows spaced postcodes and telephone numbers in their form fields', () => {
    expect(listeningAnswerError(3, 'BS1 4QF')).toBe('');
    expect(listeningAnswerError(4, '07700 900 123')).toBe('');
    expect(listeningAnswerError(18, '45 50')).not.toBe('');
  });
  it('preserves original 1–40 numbering across parts', () => { expect([1,10,11,20,21,30,31,40].map(questionPart)).toEqual([0,0,1,1,2,2,3,3]); });
});