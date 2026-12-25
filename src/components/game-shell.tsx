import { Link, useRouterState } from '@tanstack/react-router';
import { ArrowUpRight, ChartNoAxesCombined, Gamepad2, RotateCcw, Sparkles, Swords } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useMatch } from './match-context';
import { FeedbackToggles } from './feedback-toggles';
import { stats } from '@/lib/game';

export function GameShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: state => state.location.pathname });
  const { history, phase, reset } = useMatch();
  const score = stats(history);
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="wordmark"><span className="brand-symbol"><Swords size={21} /></span>Pattern<span>Play</span></Link>
    </header>
    <div className="shell-body">
      <main className="main-content">
        <div className="page-heading"><div><div className="eyebrow"><span /> THE PATTERN IS YOU</div><h1>{path === '/' ? 'Human instinct. Machine intuition.' : 'Every move tells a story.'}</h1></div></div>
        <div className="match-toolbar">
          <nav className="view-tabs" aria-label="Match views"><Link to="/" activeOptions={{ exact: true }} activeProps={{ className: 'selected' }}><Gamepad2 size={16} />Live Match</Link><Link to="/analytics" activeProps={{ className: 'selected' }}><ChartNoAxesCombined size={16} />Behavioral Analytics</Link></nav>
          <div className="toolbar-score"><span><i className="player-dot" /> YOU <b>{score.wins}</b></span><span className="score-divider">:</span><span><b>{score.losses}</b> AI <i className="opponent-dot" /></span><span className="tie-count">{score.ties} ties</span></div>
          <FeedbackToggles />
          <Button variant="ghost" size="sm" onClick={reset} disabled={phase === 'anticipation'} className="reset-button"><RotateCcw size={14} />Reset Match</Button>
        </div>
        {children}
        <footer className="app-footer"><span><Sparkles size={12} /> A little instinct. A little inference.</span><span>BUILT TO PLAY. DESIGNED TO LEARN. <ArrowUpRight size={12} /></span></footer>
      </main>
    </div>
  </div>;
}