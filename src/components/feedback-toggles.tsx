import { Music, Vibrate, VibrateOff, Volume2, VolumeX } from 'lucide-react';
import { useFeedback } from './feedback-context';

export function FeedbackToggles() {
  const { prefs, hapticsSupported, toggle } = useFeedback();
  const hapticsLabel = hapticsSupported ? 'Haptics' : 'No haptics';
  return <div className="feedback-toggles" role="group" aria-label="Sound and haptics">
    <button type="button" className="feedback-toggle" aria-pressed={prefs.music} aria-label="Music" title={prefs.music ? 'Music on' : 'Music off'} onClick={() => toggle('music')}>
      <Music size={14} /><span>Music</span>
    </button>
    <button type="button" className="feedback-toggle" aria-pressed={prefs.sfx} aria-label="Sound effects" title={prefs.sfx ? 'Sound effects on' : 'Sound effects off'} onClick={() => toggle('sfx')}>
      {prefs.sfx ? <Volume2 size={14} /> : <VolumeX size={14} />}<span>SFX</span>
    </button>
    <button type="button" className="feedback-toggle" aria-pressed={hapticsSupported && prefs.haptics} aria-label={hapticsSupported ? 'Haptics' : 'Haptics unavailable on this device'} title={hapticsSupported ? (prefs.haptics ? 'Haptics on' : 'Haptics off') : 'Haptics unavailable on this device'} disabled={!hapticsSupported} onClick={() => toggle('haptics')}>
      {hapticsSupported ? <Vibrate size={14} /> : <VibrateOff size={14} />}<span>{hapticsLabel}</span>
    </button>
  </div>;
}
