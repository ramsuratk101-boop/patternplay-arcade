import type { Outcome } from './game';

// Optional match feedback (music, synthesized sound effects, haptics).
// Pure helpers only: no React, no DOM globals at import time.

export type FeedbackChannel = 'music' | 'sfx' | 'haptics';
export type FeedbackPrefs = Record<FeedbackChannel, boolean>;
export type Cue = 'move' | 'anticipation' | Outcome;

export const feedbackChannels: FeedbackChannel[] = ['music', 'sfx', 'haptics'];
/** Everything starts off until the player turns it on. */
export const defaultPrefs: FeedbackPrefs = { music: false, sfx: false, haptics: false };
export const MUSIC_SRC = '/audio/patternplay-match-music.ogg';
export const MUSIC_VOLUME = 0.22;
export const SFX_VOLUME = 0.12;

export const prefKey = (channel: FeedbackChannel) => `patternplay:${channel}`;

type ReadStore = Pick<Storage, 'getItem'>;
type WriteStore = Pick<Storage, 'setItem'>;

export function readPrefs(storage: ReadStore | null | undefined): FeedbackPrefs {
  const prefs = { ...defaultPrefs };
  if (!storage) return prefs;
  for (const channel of feedbackChannels) {
    try { prefs[channel] = storage.getItem(prefKey(channel)) === 'on'; } catch { prefs[channel] = false; }
  }
  return prefs;
}

export function writePref(storage: WriteStore | null | undefined, channel: FeedbackChannel, on: boolean) {
  try { storage?.setItem(prefKey(channel), on ? 'on' : 'off'); } catch { /* storage may be blocked */ }
}

/** One short tap for a move; a distinct, gentle pattern for each result. Never continuous. */
export const hapticPatterns: Record<'move' | Outcome, number[]> = {
  move: [12],
  win: [18, 60, 18],
  loss: [45],
  tie: [12, 40, 12, 40, 12],
};

type VibrateNavigator = { vibrate?: (pattern: number | number[]) => boolean };

export function canVibrate(nav: VibrateNavigator | null | undefined): boolean {
  return !!nav && typeof nav.vibrate === 'function';
}

export function vibrate(nav: VibrateNavigator | null | undefined, enabled: boolean, pattern: number[]): boolean {
  if (!enabled || !canVibrate(nav)) return false;
  try { return nav!.vibrate!(pattern); } catch { return false; }
}

export interface Tone { freq: number; to?: number; start: number; duration: number; type: OscillatorType; gain: number }

/** Restrained synthesized cues (seconds, Hz). Gains are multiplied by SFX_VOLUME. */
export const sfxCues: Record<Cue, Tone[]> = {
  move: [{ freq: 520, to: 680, start: 0, duration: 0.07, type: 'triangle', gain: 0.9 }],
  anticipation: [
    { freq: 300, start: 0.14, duration: 0.05, type: 'sine', gain: 0.7 },
    { freq: 340, start: 0.28, duration: 0.05, type: 'sine', gain: 0.7 },
  ],
  win: [
    { freq: 523, start: 0, duration: 0.14, type: 'triangle', gain: 0.9 },
    { freq: 784, start: 0.09, duration: 0.22, type: 'triangle', gain: 0.9 },
  ],
  loss: [{ freq: 392, to: 262, start: 0, duration: 0.3, type: 'sine', gain: 1 }],
  tie: [
    { freq: 440, start: 0, duration: 0.09, type: 'sine', gain: 0.8 },
    { freq: 440, start: 0.12, duration: 0.09, type: 'sine', gain: 0.8 },
  ],
};
