import { BrainCircuit, ArrowRight, BookOpen, ChevronDown, Info } from 'lucide-react';
import { useMatch } from './match-context';
import { moves } from '@/lib/game';
import { learningInsight, RECENT_COUNT } from '@/lib/insight';
import { Hand } from './hand';

const statusLabel = { learning: 'STILL LEARNING', noticed: 'PATTERN NOTICED', ignores: 'NOT LEARNING' } as const;

export function OpponentBrain() {
  const { prediction, strategy, history } = useMatch();
  const random = strategy === 'Random Bot';
  const insight = learningInsight(history, strategy);
  return <section className="brain-panel"><div className="section-heading"><h2><BrainCircuit size={17} />Opponent Brain</h2><span className="small-badge">{history.length < 6 ? 'WARMING UP' : 'LIVE MODEL'}</span></div>
    <div className="brain-content"><div className="brain-probabilities"><div className="eyebrow">NEXT-MOVE PROBABILITY</div>{moves.map(move => <div className="probability-row" key={move}><span>P({move})</span><div className="probability-track"><div className={prediction.predicted === move && !random ? 'leading' : ''} style={{ width: `${prediction.probabilities[move] * 100}%` }} /></div><b>{(prediction.probabilities[move] * 100).toFixed(1)}<small>%</small></b></div>)}</div>
      <div className="prediction-detail"><div className="prediction-pair"><div><span className="eyebrow">{random ? 'PREDICTION' : 'PREDICTED MOVE'}</span><strong>{random ? 'Uniform random' : prediction.predicted}</strong></div><ArrowRight size={17} /><div><span className="eyebrow">AI COUNTER</span><strong className="text-opponent">{random ? 'Random draw' : prediction.counter}</strong></div></div><p>{prediction.reasoning}</p></div>
    </div>
    <div className="learning-strip" aria-live="polite">
      <div className="learning-head"><span className="eyebrow">RECENT PATTERN</span>{insight.pattern && <span className="learning-tag">{insight.pattern}</span>}<span className={`learning-status ${insight.status}`}>{statusLabel[insight.status]}</span></div>
      <div className="learning-body">
        <ol className="learning-moves" aria-label={`Your last ${insight.recent.length || RECENT_COUNT} moves, oldest first`}>{insight.recent.length ? insight.recent.map((move, i) => <li key={`${history.length}-${i}`} className={i === insight.recent.length - 1 ? 'latest' : ''} title={move}><Hand move={move} /></li>) : Array.from({ length: RECENT_COUNT }, (_, i) => <li key={i} className="empty" aria-hidden="true" />)}</ol>
        <p>{insight.note}</p>
      </div>
    </div>
    <details className="ai-explainer">
      <summary><BookOpen size={13} /><span>How the AI works</span><ChevronDown size={13} className="explainer-chevron" /></summary>
      <div className="explainer-content">
        <dl>
          <div><dt>Random Bot</dt><dd>Picks each move with equal chance. It ignores your history.</dd></div>
          <div><dt>Frequency Counter</dt><dd>Counts your moves in this match and favors the one you use most.</dd></div>
          <div><dt>Win-Stay/Lose-Shift</dt><dd>Expects you to repeat after a win or tie, and switch to the move that beats your last choice after a loss.</dd></div>
          <div><dt>1st-Order Markov</dt><dd>Looks at what you played after your latest move earlier in this match.</dd></div>
          <div><dt>Classifier</dt><dd>Uses a frequency warm-up for six rounds, then online naïve Bayes combines your previous move and result to estimate your next move.</dd></div>
        </dl>
        <p>Learning uses only this browser match history. Nothing is pre-trained, small samples make predictions uncertain, and no strategy is proven to beat random play.</p>
      </div>
    </details>
    <div className="brain-note"><Info size={13} /><span>Local match history only · {prediction.samples} {prediction.samples === 1 ? 'observation' : 'observations'} · {history.length < 6 ? 'Limited data. Predictions are uncertain.' : 'Probabilities are estimates, not guarantees.'}</span></div>
  </section>;
}