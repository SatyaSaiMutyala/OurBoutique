import type { CSSProperties } from 'react';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = {
  steps: readonly string[];
  /** Index of the step in progress; earlier steps are done. */
  currentIndex: number;
};

const DOT: CSSProperties = { width: 24, height: 24, borderRadius: 12, boxSizing: 'border-box' };

/** Horizontal order progress inside the status card (Booked → Delivered): plum done, magenta current, grey next. */
export function OrderStatusStepper({ steps, currentIndex }: Props) {
  const fraction = steps.length > 1 ? Math.min(currentIndex, steps.length - 1) / (steps.length - 1) : 0;
  const inset = 50 / steps.length;
  return (
    <ol aria-label="Order progress" style={{ position: 'relative', display: 'flex', padding: 0, margin: 0, listStyle: 'none' }}>
      <span
        aria-hidden
        style={{
          position: 'absolute',
          top: 11,
          left: `${inset}%`,
          right: `${inset}%`,
          height: 2,
          borderRadius: 2,
          background: app.brand.stepLine,
        }}
      >
        <span className="hfill" style={{ display: 'block', height: '100%', width: `${fraction * 100}%`, background: app.brand.plum, borderRadius: 2 }} />
      </span>
      {steps.map((label, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        return (
          <li
            key={label}
            aria-current={current ? 'step' : undefined}
            aria-label={`${label}${done ? ', done' : current ? ', in progress' : ''}`}
            style={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
          >
            {done ? (
              <span
                className="pop"
                style={{ ...DOT, background: app.brand.plum, display: 'flex', alignItems: 'center', justifyContent: 'center', animationDelay: `${i * 120}ms` }}
              >
                <Icon name="check" size={13} color={app.colors.white} strokeWidth={3} />
              </span>
            ) : current ? (
              <span style={{ ...DOT, position: 'relative' }}>
                <span className="ring" style={{ position: 'absolute', inset: 0, borderRadius: 12, background: app.colors.accentRing }} />
                <span style={{ ...DOT, position: 'absolute', inset: 0, background: app.brand.magenta, border: `4px solid ${app.colors.white}`, boxShadow: `0 0 0 1.5px ${app.brand.magenta}` }} />
              </span>
            ) : (
              <span style={{ ...DOT, background: app.colors.white, border: `2px solid ${app.brand.stepIdle}` }} />
            )}
            <AppText
              size={11.5}
              weight={current ? 'bold' : done ? 'semibold' : 'regular'}
              color={current ? app.brand.magenta : done ? app.brand.plum : app.brand.textMuted}
              align="center"
              lines={1}
              style={{ maxWidth: '100%' }}
            >
              {label}
            </AppText>
          </li>
        );
      })}
    </ol>
  );
}
