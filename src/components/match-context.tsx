import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { matchWinner, outcome, predict, type MatchFormat, type Move, type Round, type Strategy } from '@/lib/game';

function useMatchState() {
  const [history, setHistory] = useState<Round[]>([]);
  const [strategy, setStrategy] = useState<Strategy>('Frequency Counter');
  const [phase, setPhase] = useState<'ready' | 'anticipation' | 'reveal'>('ready');
  const [format, setFormatState] = useState<MatchFormat>('free');
  const lock = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const prediction = predict(history, strategy, () => 0.5);
  const winner = matchWinner(history, format);
  function play(player: Move) {
    if (lock.current || winner) return;
    lock.current = true;
    const forecast = predict(history, strategy);
    setPhase('anticipation');
    timer.current = setTimeout(() => {
      setHistory(previous => [...previous, { id: previous.length + 1, player, ai: forecast.counter, outcome: outcome(player, forecast.counter), strategy, prediction: forecast }]);
      setPhase('reveal'); lock.current = false;
    }, 420);
  }
  function reset() { if (timer.current) clearTimeout(timer.current); lock.current = false; setHistory([]); setPhase('ready'); }
  /** Choosing a format starts a fresh match (rounds and prediction history cleared); the selected strategy is kept. */
  function setFormat(next: MatchFormat) { if (lock.current || next === format) return; reset(); setFormatState(next); }
  return { history, strategy, setStrategy, phase, prediction, play, reset, format, setFormat, winner };
}
const MatchContext = createContext<ReturnType<typeof useMatchState> | null>(null);
export function MatchProvider({ children }: { children: ReactNode }) { const match = useMatchState(); return <MatchContext.Provider value={match}>{children}</MatchContext.Provider>; }
export function useMatch() { const match = useContext(MatchContext); if (!match) throw new Error('MatchProvider is required'); return match; }