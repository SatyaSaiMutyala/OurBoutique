import { iconPaths } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { fadeUp, orderColors } from '../../TrackOrderScreen/tokens';

const CONFETTI_COLORS = [
  app.colors.accent,
  app.colors.primary,
  app.colors.star,
  orderColors.violetBright,
  orderColors.successBright,
  orderColors.confetti,
  orderColors.info,
];

/** [left, top, width, height, delay s] — positions from the 390px design frame. */
const CONFETTI: [number, number, number, number, number][] = [
  [122, 87, 8, 5, 0.15], [312, 77, 6, 6, 1.19], [144, 51, 8, 5, 2.59], [250, 97, 6, 6, 2.4],
  [130, 56, 5, 9, 0.53], [212, 55, 6, 6, 2.17], [153, 54, 5, 9, 1.42], [303, 53, 6, 11, 2.56],
  [249, 89, 6, 11, 1.51], [102, 55, 8, 5, 1.22], [149, 96, 6, 6, 0.64], [244, 66, 6, 11, 0.08],
  [58, 45, 5, 9, 1.82], [266, 49, 8, 5, 1.36], [158, 57, 6, 6, 1.94], [42, 67, 6, 11, 0.45],
  [177, 62, 5, 9, 0.25], [177, 81, 6, 6, 1.63], [133, 56, 8, 5, 0.38], [64, 60, 6, 6, 0.49],
  [286, 51, 5, 9, 0.68], [336, 66, 6, 6, 1.23], [87, 53, 6, 11, 0.49], [299, 59, 8, 5, 0.16],
];
const DESIGN_FRAME = 390;
const CHECK_SIZE = 82;

/** White disc with a drawn checkmark, popping in with two expanding rings. */
function SuccessCheck() {
  const box = { width: CHECK_SIZE, height: CHECK_SIZE, borderRadius: CHECK_SIZE / 2 } as const;
  return (
    <div aria-hidden style={{ ...box, position: 'relative' }}>
      <span className="ring" style={{ ...box, position: 'absolute', inset: 0, background: app.colors.white }} />
      <span className="ring2" style={{ ...box, position: 'absolute', inset: 0, background: app.colors.white }} />
      <span
        className="pop"
        style={{
          ...box,
          position: 'absolute',
          inset: 0,
          background: app.colors.white,
          boxShadow: app.shadows.accent,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={CHECK_SIZE / 2} height={CHECK_SIZE / 2} viewBox="0 0 24 24" fill="none">
          <path className="draw" d={iconPaths.check} stroke={app.colors.primary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

type Props = {
  title: string;
  amount: string;
  caption?: string;
  /** Design height below the status bar. */
  height?: number;
};

/** Full-bleed gradient success hero: popping check + rings, falling confetti, staggered title / amount / caption. */
export function SuccessHero({ title, amount, caption, height = 292 }: Props) {
  return (
    <header
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: app.gradients.header,
        paddingTop: 'env(safe-area-inset-top, 0px)',
        minHeight: `calc(env(safe-area-inset-top, 0px) + ${height}px)`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxSizing: 'border-box',
      }}
    >
      <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {CONFETTI.map(([left, top, w, h, delay], i) => (
          <span
            key={i}
            className="conf"
            style={{
              position: 'absolute',
              left: `${(left / DESIGN_FRAME) * 100}%`,
              top,
              width: w,
              height: h,
              borderRadius: 2,
              background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: app.maxWidth,
          margin: '0 auto',
          padding: '0 24px 26px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <SuccessCheck />
        <AppText as="h1" size={22} weight="bold" color="white" align="center" className={fadeUp(2)} style={{ marginTop: 16 }}>
          {title}
        </AppText>
        <AppText size={40} weight="bold" color="white" align="center" className={fadeUp(3)} style={{ marginTop: 6 }}>
          {amount}
        </AppText>
        {caption ? (
          <div className={fadeUp(4)} style={{ marginTop: 4 }}>
            <AppText size={14} color="white" align="center" style={{ opacity: 0.88 }}>
              {caption}
            </AppText>
          </div>
        ) : null}
      </div>
    </header>
  );
}
