import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MatchProvider, useMatch } from '@/components/match-context';
import { LiveMatch } from '@/components/live-match';
function Probe() {
  const { play, reset, history, phase, prediction } = useMatch();
  return <><button onClick={() => play('Rock')}>Play</button><button onClick={reset}>Reset</button><output>{phase}:{history.length}:{prediction.samples}</output></>;
}
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe('Match interaction', () => {
  it('locks repeated inputs for anticipation and reveals only one round after 420ms', () => {
    vi.useFakeTimers(); render(<MatchProvider><Probe /></MatchProvider>);
    fireEvent.click(screen.getByText('Play')); fireEvent.click(screen.getByText('Play'));
    expect(screen.getByRole('status').textContent).toBe('anticipation:0:0');
    act(() => { vi.advanceTimersByTime(400); });
    expect(screen.getByRole('status').textContent).toBe('anticipation:0:0');
    act(() => { vi.advanceTimersByTime(20); });
    expect(screen.getByRole('status').textContent).toBe('reveal:1:1');
  });
  it('reset clears rounds, score inputs and all prediction history', () => {
    vi.useFakeTimers(); render(<MatchProvider><Probe /></MatchProvider>);
    fireEvent.click(screen.getByText('Play')); act(() => { vi.advanceTimersByTime(420); });
    expect(screen.getByRole('status').textContent).toBe('reveal:1:1');
    fireEvent.click(screen.getByText('Reset'));
    expect(screen.getByRole('status').textContent).toBe('ready:0:0');
  });
});
describe('Opponent strategy selector', () => {
  it('switching the model updates the opponent and keeps the played rounds', async () => {
    const { StrategySelector } = await import('@/components/strategy-selector');
    function Rounds() { const { history, strategy, play } = useMatch(); return <><button onClick={() => play('Paper')}>Go</button><output>{strategy}|{history.length}</output></>; }
    vi.useFakeTimers(); render(<MatchProvider><StrategySelector /><Rounds /></MatchProvider>);
    fireEvent.click(screen.getByText('Go')); act(() => { vi.advanceTimersByTime(420); });
    fireEvent.change(screen.getByLabelText('OPPONENT STRATEGY'), { target: { value: '1st-Order Markov' } });
    expect(screen.getByRole('status').textContent).toBe('1st-Order Markov|1');
  });
});

describe('Keyboard play', () => {
  it('keeps keyboard focus on the move button through the anticipation lock and ignores extra presses', () => {
    vi.useFakeTimers();
    render(<MatchProvider><LiveMatch /></MatchProvider>);
    const paper = screen.getByRole('button', { name: 'Play Paper' });
    paper.focus(); fireEvent.click(paper);
    expect(paper).toHaveAttribute('aria-disabled', 'true');
    expect(document.activeElement).toBe(paper);
    fireEvent.click(paper); fireEvent.click(screen.getByRole('button', { name: 'Play Rock' }));
    act(() => { vi.advanceTimersByTime(420); });
    expect(document.activeElement).toBe(paper);
    expect(document.querySelector('.player-half .hand')?.getAttribute('data-move')).toBe('Paper');
    expect(document.querySelector('.round-label strong')?.textContent).toBe('01');
    expect(paper).not.toHaveAttribute('aria-disabled');
  });
});
