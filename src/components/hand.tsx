import type { Move } from '@/lib/game';

// Cutouts from the supplied pose sheet, normalised so the forearm enters from the left
// and the fingers point right. Files are bundled in public/images/. The opponent side mirrors them in CSS.
const handImages: Record<Move, string> = {
  Rock: '/images/patternplay-rock-edge-hand.png',
  Paper: '/images/patternplay-paper-edge-hand.png',
  Scissors: '/images/patternplay-scissors-edge-hand.png',
};

export function Hand({ move, className = '' }: { move: Move; className?: string }) {
  return (
    <img
      className={`hand ${className}`}
      src={handImages[move]}
      alt={`${move} hand`}
      data-move={move}
      draggable={false}
    />
  );
}
