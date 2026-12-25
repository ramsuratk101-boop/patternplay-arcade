/** Lines for the Best-of match-over card. Pure and browser-safe so selection is testable. */
export const playerWinLines = [
  'Well played! Congratulations!',
  'You nailed it!',
  'Way to go—big win!',
  'Hats off to you!',
] as const;

export const botWinLines = [
  'Good match—the bot took this one.',
  'The bot read you this time. Rematch?',
  'Close contest. Run it back?',
] as const;

/** Picks a random line, skipping the previous one whenever another line exists. */
export function pickLine(lines: readonly string[], previous: string | null, random: () => number = Math.random): string {
  const pool = lines.length > 1 && previous !== null ? lines.filter(line => line !== previous) : lines;
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index] ?? lines[0] ?? '';
}
