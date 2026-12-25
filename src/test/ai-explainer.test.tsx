import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MatchProvider } from '@/components/match-context';
import { OpponentBrain } from '@/components/opponent-brain';

afterEach(cleanup);

describe('How the AI works explainer', () => {
  it('starts compact and expands to explain every opponent honestly', () => {
    const { container } = render(<MatchProvider><OpponentBrain /></MatchProvider>);
    const details = container.querySelector('details.ai-explainer');
    expect(details).not.toHaveAttribute('open');

    fireEvent.click(screen.getByText('How the AI works'));
    expect(details).toHaveAttribute('open');
    for (const strategy of ['Random Bot', 'Frequency Counter', 'Win-Stay/Lose-Shift', '1st-Order Markov', 'Classifier']) {
      expect(details).toHaveTextContent(strategy);
    }
    expect(details).toHaveTextContent('Nothing is pre-trained');
    expect(details).toHaveTextContent('small samples make predictions uncertain');
    expect(details).toHaveTextContent('no strategy is proven to beat random play');
  });
});
