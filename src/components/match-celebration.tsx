import { useEffect, useRef, type CSSProperties } from 'react';
import { RotateCcw, Trophy, X } from 'lucide-react';

type Props = { winner: 'player' | 'ai'; line: string; summary: string; onNewMatch: () => void; onClose: () => void };

// Fixed, deterministic burst pattern (angle in degrees, travel in px, delay in ms) so renders are stable.
const pieces = Array.from({ length: 14 }, (_, i) => ({ angle: -62 + i * 9 + (i % 3) * 4, travel: 120 + (i * 37) % 110, delay: (i * 23) % 140, tone: i % 4, spin: (i % 2 ? 1 : -1) * (260 + i * 30) }));

function Burst({ side }: { side: 'left' | 'right' }) {
  return <div className={`confetti-burst ${side}`} aria-hidden="true">{pieces.map((p, i) => <i key={i} className={`tone-${p.tone}`} style={{ '--angle': `${p.angle}deg`, '--travel': `${p.travel}px`, '--delay': `${p.delay}ms`, '--spin': `${p.spin}deg` } as CSSProperties} />)}</div>;
}

/** Match-over card shown once when a Best-of match is decided. */
export function MatchCelebration({ winner, line, summary, onNewMatch, onClose }: Props) {
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => { primary.current?.focus(); }, []);
  return <>
    <Burst side="left" /><Burst side="right" />
    <div className={`celebration-card ${winner}`} role="dialog" aria-modal="false" aria-labelledby="celebration-title" aria-describedby="celebration-summary" onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } }}>
      <button type="button" className="celebration-close" onClick={onClose} aria-label="Close match result"><X size={15} /></button>
      <span className="celebration-eyebrow">{winner === 'player' ? <><Trophy size={12} />MATCH WON</> : 'MATCH OVER'}</span>
      <h3 id="celebration-title">{line}</h3>
      <p id="celebration-summary">{summary}</p>
      <button ref={primary} type="button" className="new-match-button" onClick={onNewMatch}><RotateCcw size={13} />New match</button>
    </div>
  </>;
}
