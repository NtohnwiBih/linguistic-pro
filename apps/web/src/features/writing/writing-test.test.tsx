import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WritingTest } from './writing-test';

vi.mock('@/i18n/navigation', () => ({ Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => <a href={href} {...props}>{children}</a> }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('Writing exam behaviour', () => {
  it('preserves separate responses while switching tasks and reviewing', () => {
    render(<WritingTest />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Your response' }), { target: { value: 'Car use declined.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next task' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Your response' }), { target: { value: 'Public transport deserves investment.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Previous task' }));
    expect(screen.getByRole('textbox', { name: 'Your response' })).toHaveValue('Car use declined.');
    fireEvent.click(screen.getByRole('button', { name: 'Review writing' }));
    expect(screen.getByText('Public transport deserves investment.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Edit Task 2' }));
    expect(screen.getByRole('textbox', { name: 'Your response' })).toHaveValue('Public transport deserves investment.');
  });
  it('allows short responses to be submitted but locks them afterwards', () => {
    render(<WritingTest />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Your response' }), { target: { value: 'A short response.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Review writing' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit writing' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Task 1' }));
    expect(screen.getByRole('textbox', { name: 'Your response' })).toHaveAttribute('readonly');
    fireEvent.change(screen.getByRole('textbox', { name: 'Your response' }), { target: { value: 'Changed after submission' } });
    expect(screen.getByRole('textbox', { name: 'Your response' })).toHaveValue('A short response.');
  });
  it('opens review after exactly 60 minutes and prevents further edits', () => {
    render(<WritingTest />);
    act(() => { vi.advanceTimersByTime(3599 * 1000); });
    expect(screen.getByRole('textbox', { name: 'Your response' })).not.toHaveAttribute('readonly');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('heading', { name: 'Time is up' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Task 2' }));
    expect(screen.getByRole('textbox', { name: 'Your response' })).toHaveAttribute('readonly');
  });
});