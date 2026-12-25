import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LiveMatch } from '@/components/live-match';
import { MatchProvider } from '@/components/match-context';

function renderLiveMatch() {
  return render(<MatchProvider><LiveMatch /></MatchProvider>);
}

beforeEach(() => window.localStorage.clear());
afterEach(() => { cleanup(); window.localStorage.clear(); });

describe('Live Match onboarding', () => {
  it('shows one brief pattern hint on a first visit without disabling play', () => {
    renderLiveMatch();

    expect(screen.getByLabelText('How to play hint')).toHaveTextContent('Your opponent looks for patterns in your moves. Changing your pattern can make its predictions less useful.');
    expect(screen.getByRole('button', { name: 'Play Rock' })).toBeEnabled();
  });

  it('dismisses the hint and remembers dismissal locally', () => {
    renderLiveMatch();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss how to play hint' }));

    expect(screen.queryByLabelText('How to play hint')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('patternplay:onboarding-dismissed')).toBe('true');

    cleanup();
    renderLiveMatch();
    expect(screen.queryByLabelText('How to play hint')).not.toBeInTheDocument();
  });

  it('reopens a dismissed hint from How to play', () => {
    window.localStorage.setItem('patternplay:onboarding-dismissed', 'true');
    renderLiveMatch();
    const help = screen.getByRole('button', { name: 'How to play' });

    expect(help).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(help);

    expect(screen.getByLabelText('How to play hint')).toBeVisible();
    expect(help).toHaveAttribute('aria-expanded', 'true');
  });
});
