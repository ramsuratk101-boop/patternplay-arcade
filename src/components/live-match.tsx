import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CircleHelp, Lightbulb, RotateCcw, Swords, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Hand } from './hand';
import { useMatch } from './match-context';
import { MatchCelebration } from './match-celebration';
import { botWinLines, pickLine, playerWinLines } from '@/lib/celebration';
import { matchFormats, moves, stats, winsNeeded, type MatchFormat } from '@/lib/game';

const formatLabel = (format: MatchFormat) => format === 'free' ? 'Free' : `Bo${format}`;
const formatName = (format: MatchFormat) => format === 'free' ? 'Free play' : `Best of ${format}`;

// Kept outside the component so switching tabs doesn't forget the last line shown.
const lastLine: { player: string | null; ai: string | null } = { player: null, ai: null };

const ONBOARDING_KEY = 'patternplay:onboarding-dismissed';

export function LiveMatch() {
  const { history, phase, play, reset, format, setFormat, winner } = useMatch();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [celebration, setCelebration] = useState<string | null>(null);
  // Seeded with the winner present at mount, so returning to this tab never re-celebrates a finished match.
  const celebratedWinner = useRef(winner);
  const newMatchButton = useRef<HTMLButtonElement>(null);
  const moveButtons = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (winner && !celebratedWinner.current && format !== 'free') {
      const line = pickLine(winner === 'player' ? playerWinLines : botWinLines, lastLine[winner]);
      lastLine[winner] = line;
      setCelebration(line);
    }
    if (!winner) setCelebration(null);
    celebratedWinner.current = winner;
  }, [winner, format]);

  const closeCelebration = () => { setCelebration(null); requestAnimationFrame(() => newMatchButton.current?.focus()); };
  const startNewMatch = () => { setCelebration(null); reset(); requestAnimationFrame(() => moveButtons.current?.querySelector('button')?.focus()); };

  useEffect(() => {
    try {
      setShowOnboarding(window.localStorage.getItem(ONBOARDING_KEY) !== 'true');
    } catch {
      setShowOnboarding(true);
    }
  }, []);

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    try { window.localStorage.setItem(ONBOARDING_KEY, 'true'); } catch { /* The hint still dismisses when storage is unavailable. */ }
  };
  const last = history.at(-1);
  const busy = phase === 'anticipation';
  const score = stats(history);
  const state = busy ? 'anticipation' : last?.outcome ?? 'ready';
  const status = busy ? 'Rock. Paper. Scissors.' : !last ? 'Make your move.' : last.outcome === 'win' ? 'You take the round.' : last.outcome === 'loss' ? 'The bot takes this one.' : 'Great minds think alike.';
  const target = winsNeeded(format);
  const series = `${score.wins}–${score.losses}`;
  const spoken = (a: number, b: number) => `${a} to ${b}`;
  const finalStatus = winner === 'player' ? `You win the match, ${spoken(score.wins, score.losses)}.` : winner === 'ai' ? `The bot wins the match, ${spoken(score.losses, score.wins)}.` : null;
  const caption = busy ? 'DUEL IN PROGRESS' : winner ? `${formatName(format).toUpperCase()} · MATCH OVER` : last ? `${last.outcome === 'win' ? 'YOUR WIN' : last.outcome === 'loss' ? 'AI WIN' : 'TIE ROUND'}${target ? ` · ${series}` : ''}` : target ? `${formatName(format).toUpperCase()} · READY` : 'ROUND 01 · READY';
  return <>
    <section className="arena-section">
      <div className="arena-top"><div className="arena-title"><Swords size={16} /><h2>The Duel</h2><span className="small-badge">BEST OF INSTINCT</span><button type="button" className="help-button" onClick={() => setShowOnboarding(true)} aria-expanded={showOnboarding} aria-controls="how-to-play-hint"><CircleHelp size={13} />How to play</button></div><div className="match-status"><div className="format-picker" role="group" aria-label="Match format">{matchFormats.map(option => <button key={option} type="button" aria-pressed={format === option} aria-label={formatName(option)} title={option === format ? formatName(option) : `${formatName(option)} — starts a new match`} onClick={() => setFormat(option)} disabled={busy}>{formatLabel(option)}</button>)}</div><span className="round-label">ROUND <strong>{String(history.length + (busy || (!last && !winner) ? 1 : 0)).padStart(2, '0')}</strong>{target && <em>FIRST TO {target}</em>}</span></div></div>
      {showOnboarding && <aside id="how-to-play-hint" className="onboarding-hint" aria-label="How to play hint"><Lightbulb size={15} /><p>Your opponent looks for patterns in your moves. Changing your pattern can make its predictions less useful.</p><button type="button" className="hint-close" onClick={dismissOnboarding} aria-label="Dismiss how to play hint"><X size={15} /></button></aside>}
      <div className={`arena ${state}${winner ? ' match-over' : ''}`} data-phase={phase} data-winner={winner ?? undefined}>
        <div className="arena-half player-half"><div className="contender-label"><strong>PLAYER</strong></div><div className={`hand-stage ${busy ? 'shaking' : ''}`}><Hand move={busy ? 'Rock' : last?.player ?? 'Rock'} /></div></div>
        <div className="duel-center"><span className="versus">VS</span></div>
        <div className="arena-half opponent-half"><div className="contender-label"><strong>AI BOT</strong></div><div className={`hand-stage ai-hand ${busy ? 'shaking' : ''}`}><Hand move={busy ? 'Rock' : last?.ai ?? 'Scissors'} /></div></div>
        <div className="round-result" role="status" aria-live="polite"><strong>{finalStatus ?? status}</strong><span>{caption}</span></div>
        {winner && celebration && <MatchCelebration winner={winner} line={celebration} summary={`${winner === 'player' ? 'You won' : 'The bot won'} this ${formatName(format).toLowerCase()}, ${winner === 'player' ? spoken(score.wins, score.losses) : spoken(score.losses, score.wins)}.`} onNewMatch={startNewMatch} onClose={closeCelebration} />}
      </div>
      <div className="action-zone"><div className="move-area"><div className="move-area-head"><div className="eyebrow">{winner ? 'MATCH OVER · START A NEW MATCH TO PLAY ON' : <>YOUR NEXT MOVE <ArrowRight size={12} /></>}</div>{winner && <button ref={newMatchButton} type="button" className="new-match-button" onClick={startNewMatch}><RotateCcw size={13} />New match</button>}</div><div className="move-buttons" ref={moveButtons}>{moves.map((move, i) => <Button key={move} variant="move" onClick={() => { if (!busy) play(move); }} disabled={winner !== null} aria-disabled={busy || undefined} aria-label={`Play ${move}`}><Hand move={move} /><span>{move}</span><small>0{i + 1}</small></Button>)}</div></div></div>
      <div className="arena-bottom"><span><i className="player-dot" />{history.length ? `${score.streak} ${score.streakOutcome === 'tie' ? 'tie' : score.streakOutcome} streak` : 'A fresh match. A clean slate.'}</span><span>ROCK BEATS SCISSORS <b>·</b> SCISSORS BEATS PAPER <b>·</b> PAPER BEATS ROCK</span></div>
    </section>
  </>;
}
