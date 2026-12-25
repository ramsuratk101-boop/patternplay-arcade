import { describe, expect, it } from 'vitest';
import { counter, predict, type Move, type Outcome, type Round } from '@/lib/game';
import { learningInsight, matchTakeaway } from '@/lib/insight';

function round(player: Move, result: Outcome = 'win', id = 1): Round { return { id, player, ai: result === 'tie' ? player : result === 'loss' ? counter(player) : counter(counter(player)), outcome: result, strategy: 'Frequency Counter', prediction: predict([], 'Frequency Counter') }; }
const seq = (list: Move[], result: Outcome = 'win') => list.map((m, i) => round(m, result, i + 1));

describe('Match takeaway', () => {
  it('stays neutral and states the sample before four rounds', () => {
    expect(matchTakeaway(seq(['Rock', 'Paper', 'Rock']))).toEqual({ message: 'Not enough rounds yet', sample: 'Based on 3 rounds' });
  });
  it('reports a repeated transition with its actual observations', () => {
    expect(matchTakeaway(seq(['Rock', 'Paper', 'Rock', 'Paper', 'Rock']))).toEqual({ message: 'After rock, you chose paper in 2 of 2 transitions.', sample: 'Based on 5 rounds' });
  });
  it('reports whether the player stayed or switched after a result', () => {
    expect(matchTakeaway(seq(['Rock', 'Paper', 'Scissors', 'Rock']))).toEqual({ message: 'You switched moves after 3 of 3 wins.', sample: 'Based on 4 rounds' });
  });
  it('falls back to the most-played move with its real count', () => {
    expect(matchTakeaway(seq(['Rock', 'Scissors', 'Paper', 'Rock'], 'tie'))).toEqual({ message: 'Rock is your most-played move (2 of 4 rounds).', sample: 'Based on 4 rounds' });
  });
  it('does not invent a pattern when the available evidence is tied', () => {
    expect(matchTakeaway(seq(['Rock', 'Paper', 'Scissors', 'Paper', 'Rock', 'Scissors'], 'tie'))).toEqual({ message: 'No clear move pattern stands out yet.', sample: 'Based on 6 rounds' });
  });
});

describe('Recent pattern strip', () => {
  it('shows only the last five moves, oldest first', () => {
    expect(learningInsight(seq(['Rock', 'Paper', 'Scissors', 'Rock', 'Paper', 'Scissors']), 'Frequency Counter').recent).toEqual(['Paper', 'Scissors', 'Rock', 'Paper', 'Scissors']);
  });
  it('says it is still learning with no history', () => {
    const insight = learningInsight([], '1st-Order Markov');
    expect(insight.status).toBe('learning');
    expect(insight.note).toContain('Still learning');
  });
  it('Random Bot is labelled as not learning', () => {
    expect(learningInsight(seq(['Rock', 'Rock', 'Rock']), 'Random Bot').status).toBe('ignores');
  });
  it('flags a repeated move run', () => {
    expect(learningInsight(seq(['Paper', 'Rock', 'Rock', 'Rock']), 'Frequency Counter').pattern).toBe('Rock ×3 in a row');
  });
  it('flags a run of switches', () => {
    expect(learningInsight(seq(['Rock', 'Paper', 'Scissors', 'Rock']), 'Frequency Counter').pattern).toBe('Switched 3 rounds running');
  });
  it('frequency counter names the most played move with its real count', () => {
    const insight = learningInsight(seq(['Scissors', 'Scissors', 'Rock', 'Scissors']), 'Frequency Counter');
    expect(insight.note).toBe('Scissors is your most played move (3 of 4), so it expects scissors.');
    expect(insight.status).toBe('noticed');
  });
  it('win-stay/lose-shift explains the expected shift after a loss', () => {
    expect(learningInsight([round('Rock', 'loss')], 'Win-Stay/Lose-Shift').note).toContain('expects a shift to paper');
  });
  it('Markov reports what followed the last move and matches the prediction', () => {
    const h = seq(['Rock', 'Scissors', 'Rock', 'Scissors', 'Rock']);
    expect(learningInsight(h, '1st-Order Markov').note).toBe('After rock you played scissors 2 times; it expects scissors.');
    expect(predict(h, '1st-Order Markov').predicted).toBe('Scissors');
  });
  it('classifier reports warm-up rounds remaining below six rounds', () => {
    expect(learningInsight(seq(['Paper', 'Paper']), 'Classifier').note).toContain('4 more rounds');
  });
  it('does not change the prediction', () => {
    const h = seq(['Rock', 'Paper', 'Rock', 'Paper', 'Rock', 'Paper', 'Rock']);
    const before = predict(h, 'Classifier', () => 0.5);
    learningInsight(h, 'Classifier');
    expect(predict(h, 'Classifier', () => 0.5)).toEqual(before);
  });
});
