import { useMatch } from './match-context';
import { stats } from '@/lib/game';

export function WinRateChart() {
  const { history } = useMatch();
  let losses = 0;
  const points = history.map((round, i) => { if (round.outcome === 'loss') losses++; return `${48 + ((i + 1) / Math.max(10, history.length)) * 590},${125 - (losses / (i + 1)) * 100}`; });
  const baseline = 125 - 100 / 3;
  return <section className="rate-panel"><div className="section-heading"><h2>AI win rate <span className="heading-note">CUMULATIVE</span></h2><strong className="rate-value">{history.length ? `${(stats(history).aiRate * 100).toFixed(1)}%` : '—'}</strong></div>
    <div className="rate-chart"><svg viewBox="0 0 680 155" role="img" aria-label={`Cumulative AI win rate across ${history.length} rounds, random baseline 33.3 percent`}>
      {[0, 50, 100].map(value => <g key={value}><line className="chart-grid" x1="48" x2="638" y1={125 - value} y2={125 - value} /><text className="chart-label" x="0" y={129 - value}>{value}%</text></g>)}
      <line className="chart-baseline" x1="48" x2="638" y1={baseline} y2={baseline} />
      {history.length > 0 && <><polyline className="chart-line" points={points.join(' ')} />{points.map((point, i) => { const [cx, cy] = point.split(','); return <circle key={i} className="chart-point" cx={cx} cy={cy} r="3" />; })}</>}
      {[0, 0.5, 1].map(f => <text className="chart-label" key={f} x={48 + f * 590} y="150" textAnchor="middle">{Math.round(f * Math.max(10, history.length))}</text>)}
    </svg>{history.length === 0 && <span className="chart-empty">Your first round starts the story.</span>}</div><div className="chart-legend"><span><i className="opponent-dot" />AI wins / all rounds</span><span><i className="baseline-key" />Random baseline · 33.3%</span><span className="chart-axis">ROUNDS</span></div>
  </section>;
}