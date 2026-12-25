import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveMatch } from '@/components/live-match';
import { MatchProvider, useMatch } from '@/components/match-context';
import { matchWinner, winsNeeded, type Move, type Outcome, type Round } from '@/lib/game';

const round = (id: number, result: Outcome): Round => ({ id, player: 'Rock', ai: result === 'win' ? 'Scissors' : result === 'loss' ? 'Paper' : 'Rock', outcome: result, strategy: 'Random Bot', prediction: { probabilities: { Rock: 1 / 3, Paper: 1 / 3, Scissors: 1 / 3 }, predicted: 'Rock', counter: 'Paper', reasoning: '', samples: 0 } });
const rounds = (...results: Outcome[]) => results.map((r, i) => round(i + 1, r));

describe('Best-of rules', () => {
  it('needs 2, 3 and 4 wins for best of 3, 5 and 7; free play has no target', () => {
    expect(winsNeeded(3)).toBe(2); expect(winsNeeded(5)).toBe(3); expect(winsNeeded(7)).toBe(4); expect(winsNeeded('free')).toBeNull();
  });
  it('declares the player winner of a best of 3 as soon as they reach 2 wins', () => {
    expect(matchWinner(rounds('win'), 3)).toBeNull();
    expect(matchWinner(rounds('win', 'loss', 'win'), 3)).toBe('player');
  });
  it('declares the AI winner of a best of 5 at 3 losses, with ties not counting', () => {
    expect(matchWinner(rounds('loss', 'tie', 'tie', 'loss'), 5)).toBeNull();
    expect(matchWinner(rounds('loss', 'tie', 'loss', 'win', 'loss'), 5)).toBe('ai');
  });
  it('never ends a free-play match', () => {
    expect(matchWinner(rounds('win', 'win', 'win', 'win', 'win'), 'free')).toBeNull();
  });
});

function Probe({ move }: { move: Move }) {
  const { play, history, winner, format, setFormat, strategy, setStrategy } = useMatch();
  return <><button onClick={() => play(move)}>Go</button><button onClick={() => setFormat(3)}>Bo3</button><button onClick={() => setStrategy('Win-Stay/Lose-Shift')}>Strat</button><output>{format}|{history.length}|{winner ?? 'none'}|{strategy}</output></>;
}

beforeEach(() => window.localStorage.clear());
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('Best-of match flow', () => {
  it('starting a new format clears rounds but keeps the chosen strategy', () => {
    vi.useFakeTimers(); render(<MatchProvider><Probe move="Rock" /></MatchProvider>);
    fireEvent.click(screen.getByText('Strat'));
    fireEvent.click(screen.getByText('Go')); act(() => { vi.advanceTimersByTime(420); });
    expect(screen.getByRole('status').textContent).toBe('free|1|none|Win-Stay/Lose-Shift');
    fireEvent.click(screen.getByText('Bo3'));
    expect(screen.getByRole('status').textContent).toBe('3|0|none|Win-Stay/Lose-Shift');
  });
  it('disables the move buttons after a best-of winner and re-enables them with New match', () => {
    vi.useFakeTimers();
    render(<MatchProvider><LiveMatch /></MatchProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Best of 3' }));
    expect(screen.getByRole('button', { name: 'Best of 3' })).toHaveAttribute('aria-pressed', 'true');
    let guard = 0;
    while (!screen.queryAllByRole('button', { name: 'New match' }).length && guard++ < 60) {
      fireEvent.click(screen.getByRole('button', { name: 'Play Rock' })); act(() => { vi.advanceTimersByTime(420); });
    }
    expect(screen.getAllByRole('button', { name: 'New match' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('status').textContent).toMatch(/wins the match, 2 to [01]\./);
    expect(screen.getByRole('button', { name: 'Play Rock' })).toBeDisabled();
    fireEvent.click(screen.getAllByRole('button', { name: 'New match' })[0]!);
    expect(screen.getByRole('button', { name: 'Play Rock' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Best of 3' })).toHaveAttribute('aria-pressed', 'true');
  });
});
