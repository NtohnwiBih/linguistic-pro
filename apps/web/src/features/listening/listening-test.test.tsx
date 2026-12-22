import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ListeningTest } from './listening-test';

vi.mock('@/i18n/navigation', () => ({ Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => <a href={href} {...props}>{children}</a> }));

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Listening exam behaviour', () => {
  it('keeps answers when navigating between parts', async () => {
    render(<ListeningTest />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Question 1' }), { target: { value: 'Alex Morgan' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next part' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous part' }));
    expect(screen.getByRole('textbox', { name: 'Question 1' })).toHaveValue('Alex Morgan');
  });
  it('does not pause or replace mock audio when navigating questions', async () => {
    const { container } = render(<ListeningTest />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to mock exam' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start mock exam' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play recording' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Pause recording' })).toBeDisabled());
    const recording = container.querySelector('audio');
    const pauseCalls = vi.mocked(HTMLMediaElement.prototype.pause).mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: 'Next part' }));
    expect(screen.getByRole('heading', { name: 'Part 2' })).toBeInTheDocument();
    expect(container.querySelector('audio')).toBe(recording);
    expect(vi.mocked(HTMLMediaElement.prototype.pause).mock.calls.length).toBe(pauseCalls);
    expect(screen.getByRole('button', { name: 'Replay recording' })).toBeDisabled();
  });
  it('continues to the next mock recording exactly once', async () => {
    const { container } = render(<ListeningTest />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to mock exam' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start mock exam' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play recording' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Pause recording' })).toBeDisabled());
    const recording = container.querySelector('audio');
    if (!recording) throw new Error('Missing recording');
    fireEvent.ended(recording);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Part 2' })).toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Pause recording' })).toBeDisabled());
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
  });
});