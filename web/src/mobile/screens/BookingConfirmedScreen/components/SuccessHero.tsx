import { iconPaths } from '../../../../components/common/iconPaths';
import { paths } from '../../../../constants/routes';
import { AppText, IconButton } from '../../../components';
import { app } from '../../../theme';
import { bookingColors } from '../../BookScreen/components/tokens';

const CONFETTI_COLORS = [
  app.brand.magenta,
  app.brand.plum,
  app.colors.star,
  bookingColors.violetBright,
  bookingColors.successBright,
  bookingColors.confetti,
  bookingColors.info,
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

/** Falling confetti layer (class "conf"). */
function Confetti() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {CONFETTI.map(([left, top, w, h, delay], i) => (
        <span
          key={i}
          className="conf"
          style={{
            position: 'absolute',
            left: `${(left / DESIGN_FRAME) * 100}%`,
            top: top - 30,
            width: w,
            height: h,
            borderRadius: 2,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            animationDelay: `${delay}s`,
            animationFillMode: 'both',
          }}
        />
      ))}
    </div>
  );
}

/** White disc with a drawn checkmark, popping in with two expanding rings. */
function SuccessCheck({ size = 82 }: { size?: number }) {
  const ring = { position: 'absolute', inset: 0, borderRadius: '50%', background: '#E9B6D6' } as const;
  return (
    <div aria-hidden style={{ position: 'relative', width: size, height: size }}>
      <span className="ring" style={ring} />
      <span className="ring2" style={ring} />
      <span
        className="pop"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: app.gradients.button,
          boxShadow: app.shadows.button,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={size / 2} height={size / 2} viewBox="0 0 24 24" fill="none">
          <path
            className="draw"
            d={iconPaths.check}
            stroke="#fff"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  );
}

type Props = { title: string; /** Big amount line ("Free"). */ amount: string; caption?: string; height?: number };

/** Pink hero card of the redesign: popping plum check + rings, falling confetti, serif title, big amount and caption. */
export function SuccessHero({ title, amount, caption, height = 250 }: Props) {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        margin: `0 ${app.brand.gutter}px`,
        borderRadius: 18,
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
        minHeight: height,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <Confetti />
      <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}>
        <IconButton icon="close" label="Go to home" variant="plain" color={app.brand.plum} size={36} iconSize={22} strokeWidth={2.4} to={paths.home} />
      </div>
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: app.maxWidth,
          margin: '0 auto',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '26px 24px 22px',
        }}
      >
        <SuccessCheck size={72} />
        <AppText as="h1" className="fu d2" family="serif" size={23} weight="bold" color={app.brand.heading} align="center" style={{ marginTop: 14 }}>
          {title}
        </AppText>
        <AppText className="fu d3" size={36} weight="bold" color={app.brand.plum} align="center" style={{ marginTop: 4 }}>
          {amount}
        </AppText>
        {caption ? (
          <AppText className="fu d4" size={14} color={app.brand.textMuted} align="center" style={{ marginTop: 4 }}>
            {caption}
          </AppText>
        ) : null}
      </div>
    </section>
  );
}
