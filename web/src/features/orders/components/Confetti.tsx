import { colors } from '../../../theme/tokens';

/** Design 07 confetti colours, in the order they cycle. */
const PALETTE = [colors.accent, colors.primary, colors.star, colors.violetBright, colors.successBright, colors.pink400, colors.blue];
const SIZES: [number, number][] = [
  [8, 5],
  [6, 11],
  [5, 9],
  [6, 6],
];
const PIECES = 40;

/** Deterministic pseudo-random sequence so the layout is stable between renders. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const rand = seeded(1024);
const pieces = Array.from({ length: PIECES }, (_, i) => {
  const [width, height] = SIZES[Math.floor(rand() * SIZES.length)];
  return {
    left: `${(rand() * 96 + 2).toFixed(1)}%`,
    top: Math.round(rand() * 60),
    width,
    height,
    background: PALETTE[i % PALETTE.length],
    delay: `${(rand() * 2.6).toFixed(2)}s`,
  };
});

/** Falling confetti layer (design 07 `conf`) — place inside a `position: relative; overflow: hidden` parent. */
export function Confetti() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="conf"
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: p.width,
            height: p.height,
            borderRadius: 2,
            background: p.background,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
