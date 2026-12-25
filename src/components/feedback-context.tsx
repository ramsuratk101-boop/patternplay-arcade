import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useMatch } from './match-context';
import { MUSIC_SRC, MUSIC_VOLUME, SFX_VOLUME, canVibrate, defaultPrefs, hapticPatterns, readPrefs, sfxCues, vibrate, writePref, type Cue, type FeedbackChannel, type FeedbackPrefs } from '@/lib/feedback';

type FeedbackState = { prefs: FeedbackPrefs; hapticsSupported: boolean; toggle: (channel: FeedbackChannel) => void };
const FeedbackContext = createContext<FeedbackState | null>(null);

function storage() { try { return window.localStorage; } catch { return null; } }
type AudioCtor = typeof AudioContext;

// Observes the match (phase + history) and adds optional sound and haptics.
// It never calls into the match, so game rules and scoring are unaffected.
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { phase, history } = useMatch();
  const [prefs, setPrefs] = useState<FeedbackPrefs>(defaultPrefs);
  const [hapticsSupported, setHapticsSupported] = useState(false);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const ctx = useRef<AudioContext | null>(null);
  const music = useRef<HTMLAudioElement | null>(null);
  const retry = useRef<(() => void) | null>(null);

  const audio = useCallback(() => {
    if (!ctx.current) {
      const Ctor = (window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext) as AudioCtor | undefined;
      if (!Ctor) return null;
      ctx.current = new Ctor();
    }
    if (ctx.current.state === 'suspended') void ctx.current.resume().catch(() => {});
    return ctx.current;
  }, []);

  const cue = useCallback((name: Cue) => {
    if (!prefsRef.current.sfx) return;
    const ac = audio();
    if (!ac) return;
    const now = ac.currentTime + 0.01;
    for (const tone of sfxCues[name]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const t0 = now + tone.start, t1 = t0 + tone.duration;
      osc.type = tone.type;
      osc.frequency.setValueAtTime(tone.freq, t0);
      if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, t1);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(tone.gain * SFX_VOLUME, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t1);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0); osc.stop(t1 + 0.02);
    }
  }, [audio]);

  const clearRetry = useCallback(() => {
    if (!retry.current) return;
    window.removeEventListener('pointerdown', retry.current);
    window.removeEventListener('keydown', retry.current);
    retry.current = null;
  }, []);

  const startMusic = useCallback(() => {
    if (!music.current) {
      const el = new Audio(MUSIC_SRC);
      el.loop = true; el.preload = 'auto'; el.volume = MUSIC_VOLUME;
      music.current = el;
    }
    const attempt = music.current.play();
    // Browsers block playback before a user gesture (e.g. a remembered "on" after reload):
    // retry once on the player's next interaction.
    if (attempt) attempt.then(clearRetry, () => {
      if (retry.current) return;
      const again = () => { clearRetry(); if (prefsRef.current.music) startMusic(); };
      retry.current = again;
      window.addEventListener('pointerdown', again, { once: true });
      window.addEventListener('keydown', again, { once: true });
    });
  }, [clearRetry]);

  const stopMusic = useCallback(() => { clearRetry(); music.current?.pause(); }, [clearRetry]);

  useEffect(() => {
    const saved = readPrefs(storage());
    const supported = canVibrate(navigator);
    setHapticsSupported(supported);
    setPrefs({ ...saved, haptics: saved.haptics && supported });
    if (saved.music) startMusic();
    return () => { stopMusic(); void ctx.current?.close().catch(() => {}); ctx.current = null; };
  }, [startMusic, stopMusic]);

  const toggle = useCallback((channel: FeedbackChannel) => {
    if (channel === 'haptics' && !hapticsSupported) return;
    const on = !prefsRef.current[channel];
    writePref(storage(), channel, on);
    const next = { ...prefsRef.current, [channel]: on };
    prefsRef.current = next;
    setPrefs(next);
    if (channel === 'music') { if (on) startMusic(); else stopMusic(); }
    if (channel === 'sfx' && on) audio();
    if (channel === 'haptics' && on) vibrate(navigator, true, hapticPatterns.move);
  }, [audio, hapticsSupported, startMusic, stopMusic]);

  const lastPhase = useRef(phase);
  useEffect(() => {
    if (phase === 'anticipation' && lastPhase.current !== 'anticipation') {
      cue('move'); cue('anticipation');
      vibrate(navigator, prefsRef.current.haptics, hapticPatterns.move);
    }
    lastPhase.current = phase;
  }, [phase, cue]);

  const lastCount = useRef(history.length);
  useEffect(() => {
    const last = history.at(-1);
    if (last && history.length > lastCount.current) {
      cue(last.outcome);
      vibrate(navigator, prefsRef.current.haptics, hapticPatterns[last.outcome]);
    }
    lastCount.current = history.length;
  }, [history, cue]);

  return <FeedbackContext.Provider value={{ prefs, hapticsSupported, toggle }}>{children}</FeedbackContext.Provider>;
}

export function useFeedback() {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error('FeedbackProvider is required');
  return value;
}
