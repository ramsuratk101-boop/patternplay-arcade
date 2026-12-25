import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveMatch } from '@/components/live-match';
import { MatchProvider, useMatch } from '@/components/match-context';
import { botWinLines, pickLine, playerWinLines } from '@/lib/celebration';

describe('Celebration lines', () => {
  it('offers the four requested player congratulations', () => {
    expect(playerWinLines).toEqual(['Well played! Congratulations!', 'You nailed it!', 'Way to go—big win!', 'Hats off to you!']);
  });
  it('never repeats the previous line when another is available', () => {
    for (const r of [0, 0.3, 0.6, 0.99]) expect(pickLine(playerWinLines, 'You nailed it!', () => r)).not.toBe('You nailed it!');
  });
  it('does not congratulate the player for a bot win', () => {
    for (const line of botWinLines) expect(line).not.toMatch(/congrat|you nailed|big win|hats off/i);
  });
});

function Strat() { const { setStrategy } = useMatch(); return <button onClick={() => setStrategy('Random Bot')}>Strat</button>; }

beforeEach(() => window.localStorage.setItem('patternplay:onboarding-dismissed', 'true'));
afterEach(() => { cleanup(); vi.useRealTimers(); window.localStorage.clear(); });

function playUntilOver() {
  let guard = 0;
  while (!screen.queryByRole('dialog') && guard++ < 80) {
    fireEvent.click(screen.getByRole('button', { name: 'Play Rock' })); act(() => { vi.advanceTimersByTime(420); });
  }
}

describe('Match-over celebration', () => {
  it('appears once at the end of a best-of match with the right kind of line', () => {
    vi.useFakeTimers(); render(<MatchProvider><Strat /><LiveMatch /></MatchProvider>);
    fireEvent.click(screen.getByText('Strat'));
    fireEvent.click(screen.getByRole('button', { name: 'Best of 3' }));
    playUntilOver();
    const dialog = screen.getByRole('dialog');
    const title = within(dialog).getByRole('heading').textContent ?? '';
    const playerWon = /You win the match/.test(screen.getByRole('status').textContent ?? '');
    expect((playerWon ? playerWinLines : botWinLines) as readonly string[]).toContain(title);
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play Rock' })).toBeDisabled();
  });
  it('New match in the card starts a fresh match and keeps the format', () => {
    vi.useFakeTimers(); render(<MatchProvider><LiveMatch /></MatchProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Best of 3' }));
    playUntilOver();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'New match' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play Rock' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Best of 3' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('never appears in free play', () => {
    vi.useFakeTimers(); render(<MatchProvider><LiveMatch /></MatchProvider>);
    for (let i = 0; i < 8; i++) { fireEvent.click(screen.getByRole('button', { name: 'Play Rock' })); act(() => { vi.advanceTimersByTime(420); }); }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
