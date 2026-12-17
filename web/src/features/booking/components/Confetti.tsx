import { brand, colors } from '../../../theme/tokens';

/** Confetti colours (redesign palette). */
const C = {
  magenta: brand.magenta,
  plum: brand.plum,
  star: brand.star,
  badge: brand.badge,
  green: colors.successBright,
  pink: colors.pink400,
  lilac: colors.violetSoft,
} as const;

/** [left px on the 1440 canvas, top px, width, height, colour, animation delay s] — 1:1 from the design. */
type Piece = [number, number, number, number, string, number];

const PIECES: Piece[] = [
  [462, 39, 8, 5, C.magenta, 2.33],
  [648, 20, 6, 11, C.plum, 1.97],
  [698, 39, 5, 9, C.star, 2.44],
  [1050, 28, 6, 6, C.badge, 1.72],
  [1191, 39, 8, 5, C.green, 1.24],
  [546, 43, 8, 5, C.pink, 2.52],
  [87, 36, 6, 6, C.lilac, 0.25],
  [967, 8, 6, 6, C.magenta, 1.08],
  [1026, 16, 6, 6, C.plum, 1.44],
  [706, 6, 6, 6, C.star, 0.95],
  [1224, 57, 6, 11, C.badge, 2.18],
  [153, 56, 8, 5, C.green, 0.05],
  [1210, 8, 6, 11, C.pink, 2.36],
  [1100, 58, 5, 9, C.lilac, 0.1],
  [435, 58, 6, 6, C.magenta, 1.62],
  [693, 54, 6, 11, C.plum, 0.66],
  [652, 5, 8, 5, C.star, 1.77],
  [1234, 19, 6, 11, C.badge, 2.51],
  [1233, 18, 6, 11, C.green, 2.35],
  [163, 34, 6, 11, C.pink, 0.54],
  [1189, 48, 5, 9, C.lilac, 1.16],
  [1357, 1, 6, 11, C.magenta, 0.25],
  [548, 46, 6, 11, C.plum, 1.23],
  [461, 20, 6, 11, C.star, 2.37],
  [217, 5, 8, 5, C.badge, 0.89],
  [1057, 37, 5, 9, C.green, 1.53],
  [1313, 43, 6, 11, C.pink, 2.08],
  [282, 39, 6, 11, C.lilac, 1.05],
  [565, 35, 8, 5, C.magenta, 1.63],
  [390, 46, 5, 9, C.plum, 2.6],
  [263, 27, 6, 11, C.star, 1.17],
  [754, 53, 6, 11, C.badge, 2.0],
  [604, 59, 6, 11, C.green, 0.26],
  [479, 43, 6, 11, C.pink, 0.06],
  [996, 18, 6, 6, C.lilac, 2.08],
  [121, 59, 6, 6, C.magenta, 2.5],
  [1282, 10, 8, 5, C.plum, 1.71],
  [1002, 41, 5, 9, C.star, 0.8],
  [433, 31, 5, 9, C.badge, 1.64],
  [384, 40, 6, 11, C.green, 1.98],
];

const CANVAS = 1440;

/** Falling confetti (class `conf`). Horizontal positions scale with the hero's width. */
export function Confetti() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {PIECES.map(([left, top, width, height, background, delay], i) => (
        <span
          key={i}
          className="conf"
          style={{
            position: 'absolute',
            left: `${(left / CANVAS) * 100}%`,
            top,
            width,
            height,
            borderRadius: 2,
            background,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
}
