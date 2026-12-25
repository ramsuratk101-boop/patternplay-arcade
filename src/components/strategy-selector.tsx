import { ChevronDown, Cpu, ShieldCheck } from 'lucide-react';
import { useMatch } from './match-context';
import { strategies } from '@/lib/game';

// The whole field is the native <select>; icons sit on top with pointer-events: none,
// so a click anywhere (including the chevron) opens the list and keyboard use stays native.
export function StrategySelector() {
  const { strategy, setStrategy, phase } = useMatch();
  const busy = phase === 'anticipation';
  return <div className="strategy-area">
    <label htmlFor="strategy" className="eyebrow">OPPONENT STRATEGY</label>
    <div className="strategy-select">
      <Cpu size={16} className="strategy-icon" aria-hidden="true" />
      <select id="strategy" value={strategy} disabled={busy} onChange={e => { const selected = strategies.find(s => s === e.target.value); if (selected) setStrategy(selected); }}>
        {strategies.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <ChevronDown size={15} className="strategy-chevron" aria-hidden="true" />
    </div>
    <span className="strategy-caption"><ShieldCheck size={12} />{strategy === 'Random Bot' ? 'Unpredictable by design' : 'Adapts to your match history'}</span>
  </div>;
}
