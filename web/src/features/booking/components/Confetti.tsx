/** [left px on the 1440 canvas, top px, width, height, colour, animation delay s] — 1:1 from the design. */
type Piece = [number, number, number, number, string, number];

const PIECES: Piece[] = [
  [462, 39, 8, 5, '#E45A84', 2.33],
  [648, 20, 6, 11, '#8E1655', 1.97],
  [698, 39, 5, 9, '#F5A623', 2.44],
  [1050, 28, 6, 6, '#7C5CD6', 1.72],
  [1191, 39, 8, 5, '#3FB37F', 1.24],
  [546, 43, 8, 5, '#F9A1BA', 2.52],
  [87, 36, 6, 6, '#5B8DEF', 0.25],
  [967, 8, 6, 6, '#E45A84', 1.08],
  [1026, 16, 6, 6, '#8E1655', 1.44],
  [706, 6, 6, 6, '#F5A623', 0.95],
  [1224, 57, 6, 11, '#7C5CD6', 2.18],
  [153, 56, 8, 5, '#3FB37F', 0.05],
  [1210, 8, 6, 11, '#F9A1BA', 2.36],
  [1100, 58, 5, 9, '#5B8DEF', 0.1],
  [435, 58, 6, 6, '#E45A84', 1.62],
  [693, 54, 6, 11, '#8E1655', 0.66],
  [652, 5, 8, 5, '#F5A623', 1.77],
  [1234, 19, 6, 11, '#7C5CD6', 2.51],
  [1233, 18, 6, 11, '#3FB37F', 2.35],
  [163, 34, 6, 11, '#F9A1BA', 0.54],
  [1189, 48, 5, 9, '#5B8DEF', 1.16],
  [1357, 1, 6, 11, '#E45A84', 0.25],
  [548, 46, 6, 11, '#8E1655', 1.23],
  [461, 20, 6, 11, '#F5A623', 2.37],
  [217, 5, 8, 5, '#7C5CD6', 0.89],
  [1057, 37, 5, 9, '#3FB37F', 1.53],
  [1313, 43, 6, 11, '#F9A1BA', 2.08],
  [282, 39, 6, 11, '#5B8DEF', 1.05],
  [565, 35, 8, 5, '#E45A84', 1.63],
  [390, 46, 5, 9, '#8E1655', 2.6],
  [263, 27, 6, 11, '#F5A623', 1.17],
  [754, 53, 6, 11, '#7C5CD6', 2.0],
  [604, 59, 6, 11, '#3FB37F', 0.26],
  [479, 43, 6, 11, '#F9A1BA', 0.06],
  [996, 18, 6, 6, '#5B8DEF', 2.08],
  [121, 59, 6, 6, '#E45A84', 2.5],
  [1282, 10, 8, 5, '#8E1655', 1.71],
  [1002, 41, 5, 9, '#F5A623', 0.8],
  [433, 31, 5, 9, '#7C5CD6', 1.64],
  [384, 40, 6, 11, '#3FB37F', 1.98],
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
