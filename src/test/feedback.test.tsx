import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MatchProvider, useMatch } from '@/components/match-context';
import { FeedbackProvider } from '@/components/feedback-context';
import { FeedbackToggles } from '@/components/feedback-toggles';
import { defaultPrefs, hapticPatterns, prefKey, readPrefs, vibrate } from '@/lib/feedback';

function Player() { const { play } = useMatch(); return <button onClick={() => play('Rock')}>Throw</button>; }
function setup() { return render(<MatchProvider><FeedbackProvider><FeedbackToggles /><Player /></FeedbackProvider></MatchProvider>); }
function setVibrate(fn: ((p: number[]) => boolean) | undefined) { Object.defineProperty(navigator, 'vibrate', { configurable: true, writable: true, value: fn }); }

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); setVibrate(undefined); });

describe('Feedback preferences', () => {
  it('music, sound effects and haptics all start off', () => {
    expect(defaultPrefs).toEqual({ music: false, sfx: false, haptics: false });
    expect(readPrefs(localStorage)).toEqual({ music: false, sfx: false, haptics: false });
  });
  it('each toggle is remembered in local storage', () => {
    setVibrate(() => true); setup();
    fireEvent.click(screen.getByRole('button', { name: 'Sound effects' }));
    fireEvent.click(screen.getByRole('button', { name: 'Haptics' }));
    expect(localStorage.getItem(prefKey('sfx'))).toBe('on');
    expect(localStorage.getItem(prefKey('haptics'))).toBe('on');
    expect(localStorage.getItem(prefKey('music'))).toBeNull();
    expect(readPrefs(localStorage)).toEqual({ music: false, sfx: true, haptics: true });
  });
});

describe('Haptics', () => {
  it('never vibrates when disabled or unsupported', () => {
    const fn = vi.fn(() => true);
    expect(vibrate({ vibrate: fn }, false, [10])).toBe(false);
    expect(vibrate({}, true, [10])).toBe(false);
    expect(fn).not.toHaveBeenCalled();
  });
  it('shows an unavailable, disabled toggle when the device cannot vibrate', () => {
    setVibrate(undefined); setup();
    expect(screen.getByRole('button', { name: 'Haptics unavailable on this device' })).toBeDisabled();
  });
  it('a move gives one short tap and the result a distinct gentle pattern, once per round', () => {
    const fn = vi.fn((_p: number[]) => true); setVibrate(fn); vi.useFakeTimers(); setup();
    fireEvent.click(screen.getByRole('button', { name: 'Haptics' }));
    fn.mockClear();
    fireEvent.click(screen.getByText('Throw'));
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenLastCalledWith(hapticPatterns.move);
    act(() => { vi.advanceTimersByTime(420); });
    expect(fn).toHaveBeenCalledTimes(2);
    const resultPattern = fn.mock.calls[1]?.[0];
    expect(resultPattern).not.toEqual(hapticPatterns.move);
    expect([hapticPatterns.win, hapticPatterns.loss, hapticPatterns.tie]).toContainEqual(resultPattern);
    act(() => { vi.advanceTimersByTime(2000); });
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it('result patterns differ for win, loss and tie', () => {
    const { win, loss, tie } = hapticPatterns;
    expect(new Set([win, loss, tie].map(p => p.join(','))).size).toBe(3);
  });
});
