import { afterOutcome, counter, moves, predict, type Move, type Outcome, type Round, type Strategy } from './game';

export type InsightStatus = 'learning' | 'noticed' | 'ignores';
export interface LearningInsight {
  /** The player's most recent moves, oldest first. */
  recent: Move[];
  /** Short factual tag about the recent moves (repeat or switch run), if any. */
  pattern: string | null;
  status: InsightStatus;
  /** Plain-language explanation of what the active strategy is using. */
  note: string;
}

export const RECENT_COUNT = 5;
const lower = (move: Move) => move.toLowerCase();
const outcomeWord: Record<Outcome, string> = { win: 'won', loss: 'lost', tie: 'tied' };
const times = (n: number) => `${n} ${n === 1 ? 'time' : 'times'}`;

function countMoves(list: Move[]) {
  const counts: Partial<Record<Move, number>> = {};
  list.forEach(move => { counts[move] = (counts[move] ?? 0) + 1; });
  return (Object.entries(counts) as [Move, number][]).sort((a, b) => b[1] - a[1]);
}

export interface MatchTakeaway {
  message: string;
  sample: string;
}

/** One read-only summary of the current match, favouring evidence with repeated observations. */
export function matchTakeaway(history: Round[]): MatchTakeaway {
  const sample = `Based on ${history.length} ${history.length === 1 ? 'round' : 'rounds'}`;
  if (history.length < 4) return { message: 'Not enough rounds yet', sample };

  const pairs = history.slice(1).map((round, index) => ({ previous: history[index], next: round.player }));
  let bestTransition: { previous: Move; next: Move; count: number; total: number } | null = null;
  for (const previous of moves) {
    const followers = pairs.filter(pair => pair.previous?.player === previous).map(pair => pair.next);
    const [top, second] = countMoves(followers);
    if (!top || top[1] < 2 || top[1] === second?.[1]) continue;
    const candidate = { previous, next: top[0], count: top[1], total: followers.length };
    if (!bestTransition || candidate.count > bestTransition.count) bestTransition = candidate;
  }
  if (bestTransition) {
    const { previous, next, count, total } = bestTransition;
    return { message: `After ${lower(previous)}, you chose ${lower(next)} in ${count} of ${total} transitions.`, sample };
  }

  let bestBehavior: { result: 'win' | 'loss'; stayed: boolean; count: number; observations: number } | null = null;
  for (const result of ['win', 'loss'] as const) {
    const insight = afterOutcome(history, result);
    if (insight.count < 2 || insight.stayed === insight.shifted) continue;
    const stayed = insight.stayed > insight.shifted;
    const candidate = { result, stayed, count: stayed ? insight.stayed : insight.shifted, observations: insight.count };
    if (!bestBehavior || candidate.count > bestBehavior.count) bestBehavior = candidate;
  }
  if (bestBehavior) {
    const { result, stayed, count, observations } = bestBehavior;
    return { message: `You ${stayed ? 'stayed with the same move' : 'switched moves'} after ${count} of ${observations} ${result === 'win' ? 'wins' : 'losses'}.`, sample };
  }

  const [top, second] = countMoves(history.map(round => round.player));
  if (top && top[1] >= 2 && top[1] !== second?.[1]) {
    return { message: `${top[0]} is your most-played move (${top[1]} of ${history.length} rounds).`, sample };
  }
  return { message: 'No clear move pattern stands out yet.', sample };
}

function recentPattern(history: Round[]): string | null {
  const last = history.at(-1);
  if (!last) return null;
  let run = 0;
  for (let i = history.length - 1; i >= 0 && history[i]?.player === last.player; i--) run++;
  if (run >= 2) return `${last.player} ×${run} in a row`;
  let switches = 0;
  for (let i = history.length - 1; i > 0 && history[i]?.player !== history[i - 1]?.player; i--) switches++;
  return switches >= 3 ? `Switched ${switches} rounds running` : null;
}

/**
 * Describes, from this match's history only, what the selected strategy is reacting to.
 * Read-only: it never feeds back into predictions or gameplay.
 */
export function learningInsight(history: Round[], strategy: Strategy): LearningInsight {
  const recent = history.slice(-RECENT_COUNT).map(round => round.player);
  const pattern = recentPattern(history);
  const last = history.at(-1);
  if (strategy === 'Random Bot') return { recent, pattern, status: 'ignores', note: 'Random Bot ignores your moves, so no pattern is being used.' };
  if (!last) return { recent, pattern, status: 'learning', note: 'Still learning. Play a round so it can start watching your moves.' };
  const predicted = predict(history, strategy, () => 0.5).predicted;

  if (strategy === 'Frequency Counter' || (strategy === 'Classifier' && history.length < 6)) {
    const [top, second] = countMoves(history.map(r => r.player));
    const tied = !!top && !!second && top[1] === second[1];
    const fact = !top ? '' : tied
      ? `No favourite yet: ${top[0]} and ${second?.[0]} are tied at ${top[1]} each.`
      : `${top[0]} is your most played move (${top[1]} of ${history.length}), so it expects ${lower(predicted)}.`;
    if (strategy === 'Classifier') {
      const left = 6 - history.length;
      return { recent, pattern, status: 'learning', note: `Warm-up: counting your moves for ${left} more ${left === 1 ? 'round' : 'rounds'}. ${fact}` };
    }
    return { recent, pattern, status: history.length < 3 || tied ? 'learning' : 'noticed', note: history.length < 3 ? `Still learning from ${history.length} ${history.length === 1 ? 'round' : 'rounds'}. ${fact}` : fact };
  }

  if (strategy === 'Win-Stay/Lose-Shift') {
    const rule = last.outcome === 'loss'
      ? `You lost with ${lower(last.player)}, so it expects a shift to ${lower(counter(last.player))}.`
      : `You ${outcomeWord[last.outcome]} with ${lower(last.player)}, so it expects you to stay on ${lower(last.player)}.`;
    const checks = history.slice(1).map((round, i) => { const prev = history[i]; return !!prev && round.player === (prev.outcome === 'loss' ? counter(prev.player) : prev.player); });
    const fits = checks.filter(Boolean).length;
    if (checks.length < 3) return { recent, pattern, status: 'learning', note: `Still learning whether you follow this rule. ${rule}` };
    return { recent, pattern, status: 'noticed', note: `${rule} Your moves fit this rule ${fits} of ${checks.length} times.` };
  }

  if (strategy === '1st-Order Markov') {
    const followers = history.slice(1).filter((_, i) => history[i]?.player === last.player).map(r => r.player);
    if (!followers.length) return { recent, pattern, status: 'learning', note: `Still learning. It hasn't seen what you play after ${lower(last.player)} yet.` };
    const list = countMoves(followers).map(([move, n]) => `${lower(move)} ${times(n)}`).join(', ');
    const [top, second] = countMoves(followers);
    const tied = !!top && !!second && top[1] === second[1];
    const expect = tied ? 'no clear favourite yet.' : top?.[0] === last.player ? `you tend to repeat, so it expects ${lower(predicted)}.` : `it expects ${lower(predicted)}.`;
    return { recent, pattern, status: followers.length < 2 || tied ? 'learning' : 'noticed', note: `After ${lower(last.player)} you played ${list}; ${expect}` };
  }

  // Classifier (6+ rounds): evidence from the same previous move and the same previous result.
  const pairs = history.slice(1).map((round, i) => ({ prev: history[i], next: round.player }));
  const afterMove = pairs.filter(p => p.prev?.player === last.player);
  const sameMove = afterMove.filter(p => p.next === predicted).length;
  const afterResult = pairs.filter(p => p.prev?.outcome === last.outcome);
  const stayed = afterResult.filter(p => p.prev?.player === p.next).length;
  const resultWord = last.outcome === 'tie' ? 'a tie' : last.outcome === 'win' ? 'a win' : 'a loss';
  const moveFact = afterMove.length ? `After ${lower(last.player)} you played ${lower(predicted)} ${sameMove} of ${afterMove.length} times` : `It hasn't seen a move after ${lower(last.player)} yet`;
  const resultFact = afterResult.length ? `after ${resultWord} you stayed ${stayed} of ${afterResult.length} times` : `no rounds after ${resultWord} yet`;
  return { recent, pattern, status: afterMove.length + afterResult.length < 4 ? 'learning' : 'noticed', note: `${moveFact}; ${resultFact}. Combined, it leans ${lower(predicted)}.` };
}
