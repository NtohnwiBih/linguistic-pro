import { describe, expect, it } from 'vitest';
import { countWritingWords, remainingWritingSeconds, WRITING_SECONDS, writingDownload, writingLocked, writingTasks } from './writing-rules';

describe('Academic Writing rules', () => {
  it('allows 60 minutes across both tasks', () => {
    expect(WRITING_SECONDS).toBe(3600);
    expect(writingTasks.reduce((minutes, task) => minutes + task.minutes, 0)).toBe(60);
  });
  it('uses a 150-word minimum for Task 1', () => {
    expect(writingTasks[0].minimum).toBe(150);
    expect(writingTasks[0].minutes).toBe(20);
  });
  it('uses a 250-word minimum for Task 2', () => {
    expect(writingTasks[1].minimum).toBe(250);
    expect(writingTasks[1].minutes).toBe(40);
  });
  it('counts words without counting punctuation or splitting apostrophes and hyphens', () => {
    expect(countWritingWords('  Public transport\nis cost-effective, isn’t it? 2020. ')).toBe(7);
    expect(countWritingWords('... — \n')).toBe(0);
    expect(countWritingWords('')).toBe(0);
  });
  it('locks responses at expiry or after submission', () => {
    expect(writingLocked(1, false)).toBe(false);
    expect(writingLocked(0, false)).toBe(true);
    expect(writingLocked(100, true)).toBe(true);
    expect(remainingWritingSeconds(1)).toBe(0);
    expect(remainingWritingSeconds(0)).toBe(0);
  });
  it('exports both responses without mixing up their task IDs', () => {
    const text = writingDownload({ 1: 'Commuters chose bicycles.', 2: 'Governments should invest.' });
    expect(text.indexOf('Commuters chose bicycles.')).toBeLessThan(text.indexOf('WRITING TASK 2'));
    expect(text).toContain('Governments should invest.');
    expect(text.match(/Word count: 3/g)).toHaveLength(2);
  });
});