export const moves = ['Rock', 'Paper', 'Scissors'] as const;
export type Move = (typeof moves)[number];
export type Outcome = 'win' | 'loss' | 'tie';
export const strategies = ['Random Bot', 'Frequency Counter', 'Win-Stay/Lose-Shift', '1st-Order Markov', 'Classifier'] as const;
export type Strategy = (typeof strategies)[number];
export type Probabilities = Record<Move, number>;
export interface Prediction { probabilities: Probabilities; predicted: Move; counter: Move; reasoning: string; samples: number }
export interface Round { id: number; player: Move; ai: Move; outcome: Outcome; strategy: Strategy; prediction: Prediction }
export const counter = (move: Move): Move => ({ Rock: 'Paper', Paper: 'Scissors', Scissors: 'Rock' } as const)[move];
export function outcome(player: Move, ai: Move): Outcome { return player === ai ? 'tie' : counter(ai) === player ? 'win' : 'loss'; }
const blank = (): Probabilities => ({ Rock: 1, Paper: 1, Scissors: 1 });
function normalize(counts: Probabilities): Probabilities {
  const total = moves.reduce((sum, move) => sum + counts[move], 0);
  return { Rock: counts.Rock / total, Paper: counts.Paper / total, Scissors: counts.Scissors / total };
}
export function predict(history: Round[], strategy: Strategy, random = Math.random): Prediction {
  let counts = blank();
  let samples = history.length;
  let reasoning = 'Every move is equally likely. This bot does not learn from your history.';
  const last = history.at(-1);
  if (strategy === 'Frequency Counter' || (strategy === 'Classifier' && history.length < 6)) {
    history.forEach(round => counts[round.player]++);
    reasoning = strategy === 'Classifier' ? 'Warm-up: frequency fallback until 6 rounds. No pre-trained model.' : 'Counts your moves across this match, with smoothing for unseen moves.';
  } else if (strategy === 'Win-Stay/Lose-Shift') {
    if (last) { counts[last.outcome === 'loss' ? counter(last.player) : last.player] += 3; }
    samples = last ? 1 : 0;
    reasoning = last ? last.outcome === 'loss' ? 'You lost last round. Predicting a shift to the move that beats your last choice.' : 'You won or tied last round. Predicting that you stay with your last choice.' : 'Waiting for your first round before predicting stay or shift.';
  } else if (strategy === '1st-Order Markov') {
    samples = 0;
    history.slice(1).forEach((round, i) => { if (last && history[i]?.player === last.player) { counts[round.player]++; samples++; } });
    reasoning = last ? `Looks at what you played after ${last.player.toLowerCase()} in this match. Unseen transitions are smoothed.` : 'Waiting for move transitions. All three moves are equally likely.';
  } else if (strategy === 'Classifier') {
    // Online categorical naive Bayes: next-move class conditioned on prior move and outcome.
    const transitions = history.slice(1).map((round, i) => ({ previous: history[i], next: round.player }));
    const weights = blank();
    for (const move of moves) {
      const rows = transitions.filter(row => row.next === move);
      const sameMove = rows.filter(row => row.previous?.player === last?.player).length;
      const sameOutcome = rows.filter(row => row.previous?.outcome === last?.outcome).length;
      weights[move] = ((rows.length + 1) / (transitions.length + 3)) * ((sameMove + 1) / (rows.length + 3)) * ((sameOutcome + 1) / (rows.length + 3));
    }
    counts = weights;
    samples = transitions.length;
    reasoning = 'Online naïve Bayes combines your previous move and result. Learned only from this match; not pre-trained.';
  }
  const probabilities = normalize(counts);
  const predicted = moves.reduce((best, move) => probabilities[move] > probabilities[best] ? move : best, 'Rock');
  let ai = counter(predicted);
  if (strategy === 'Random Bot') { ai = moves[Math.min(2, Math.max(0, Math.floor(random() * 3)))] ?? 'Rock'; samples = 0; }
  return { probabilities, predicted, counter: ai, reasoning, samples };
}
export function stats(history: Round[]) {
  const wins = history.filter(r => r.outcome === 'win').length;
  const losses = history.filter(r => r.outcome === 'loss').length;
  const ties = history.length - wins - losses;
  const last = history.at(-1);
  let streak = 0;
  for (let i = history.length - 1; i >= 0 && history[i]?.outcome === last?.outcome; i--) streak++;
  return { wins, losses, ties, streak, streakOutcome: last?.outcome, aiRate: history.length ? losses / history.length : 0 };
}
export function transitions(history: Round[]) {
  const matrix = moves.map(() => [0, 0, 0]);
  history.slice(1).forEach((round, i) => { const previous = history[i]; if (!previous) return; const row = matrix[moves.indexOf(previous.player)]; const col = moves.indexOf(round.player); if (row) row[col] = (row[col] ?? 0) + 1; });
  return matrix;
}
export function afterOutcome(history: Round[], result: 'win' | 'loss') {
  let count = 0; let stayed = 0;
  history.slice(1).forEach((round, i) => { const previous = history[i]; if (previous?.outcome === result) { count++; if (previous.player === round.player) stayed++; } });
  return { count, stayed, shifted: count - stayed };
}
export function toCsv(history: Round[]) {
  const header = 'Round,Player,Opponent,Result,Strategy,P(Rock),P(Paper),P(Scissors),Prediction,AI counter';
  return [header, ...history.map(r => [r.id, r.player, r.ai, r.outcome, r.strategy, ...moves.map(m => r.prediction.probabilities[m].toFixed(6)), r.prediction.predicted, r.prediction.counter].join(','))].join('\r\n');
}/** Match length: open-ended free play, or a best-of series decided by first to a majority of wins. Ties do not count toward wins. */
export const matchFormats = ['free', 3, 5, 7] as const;
export type MatchFormat = (typeof matchFormats)[number];
export const winsNeeded = (format: MatchFormat): number | null => format === 'free' ? null : Math.ceil(format / 2);
export function matchWinner(history: Round[], format: MatchFormat): 'player' | 'ai' | null {
  const target = winsNeeded(format);
  if (target === null) return null;
  const { wins, losses } = stats(history);
  return wins >= target ? 'player' : losses >= target ? 'ai' : null;
}
