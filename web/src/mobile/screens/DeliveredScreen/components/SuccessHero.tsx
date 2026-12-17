import { iconPaths } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { fadeUp } from '../../TrackOrderScreen/ui';

const CONFETTI_COLORS = [app.brand.magenta, app.brand.plum, app.brand.star, app.colors.violetBright, app.colors.confetti, app.brand.badge];

/** [left %, top px, width, height, delay s]. */
const CONFETTI: [number, number, number, number, number][] = [
  [8, 14, 8, 5, 0.15], [80, 10, 6, 6, 1.19], [22, 6, 8, 5, 2.59], [64, 22, 6, 6, 2.4],
  [33, 8, 5, 9, 0.53], [54, 4, 6, 6, 2.17], [40, 10, 5, 9, 1.42], [77, 4, 6, 11, 2.56],
  [90, 24, 6, 11, 1.51], [14, 30, 8, 5, 1.22], [46, 26, 6, 6, 0.64], [62, 12, 6, 11, 0.08],
  [4, 4, 5, 9, 1.82], [70, 6, 8, 5, 1.36], [28, 20, 6, 6, 1.94], [94, 8, 6, 11, 0.45],
];
const CHECK_SIZE = 72;

/** White disc with a drawn plum checkmark, popping in with two expanding rings. */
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
          boxShadow: '0 10px 24px rgba(194,24,126,0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={CHECK_SIZE / 2} height={CHECK_SIZE / 2} viewBox="0 0 24 24" fill="none">
          <path className="draw" d={iconPaths.check} stroke={app.brand.plum} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

type Props = {
  title: string;
  amount: string;
  caption?: string;
};

/** Soft pink success card: popping check + rings, falling confetti, serif title / amount / caption. */
export function SuccessHero({ title, amount, caption }: Props) {
  return (
    <section
      aria-label={title}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        borderRadius: 18,
        boxShadow: app.brand.cardShadow,
        padding: '26px 18px 22px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {CONFETTI.map(([left, top, w, h, delay], i) => (
          <span
            key={i}
            className="conf"
            style={{
              position: 'absolute',
              left: `${left}%`,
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
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <SuccessCheck />
        <AppText family="serif" size={22} weight="bold" color={app.brand.heading} align="center" className={fadeUp(2)} style={{ marginTop: 16 }}>
          {title}
        </AppText>
        <AppText family="serif" size={34} weight="bold" color={app.brand.plum} align="center" className={fadeUp(3)} style={{ marginTop: 2 }}>
          {amount}
        </AppText>
        {caption ? (
          <AppText size={13.5} color={app.brand.textMuted} align="center" className={fadeUp(4)} style={{ marginTop: 4 }}>
            {caption}
          </AppText>
        ) : null}
      </div>
    </section>
  );
}
