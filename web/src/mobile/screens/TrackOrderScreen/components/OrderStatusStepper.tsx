import type { CSSProperties } from 'react';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { orderColors } from '../tokens';

type Props = {
  steps: readonly string[];
  /** Index of the step in progress; earlier steps are done. */
  currentIndex: number;
};

const DOT: CSSProperties = { width: 24, height: 24, borderRadius: 12, boxSizing: 'border-box' };

/** Horizontal order-progress stepper inside the gradient header (Booked → Delivered). */
export function OrderStatusStepper({ steps, currentIndex }: Props) {
  const fraction = steps.length > 1 ? Math.min(currentIndex, steps.length - 1) / (steps.length - 1) : 0;
  const inset = 50 / steps.length;
  return (
    <div style={{ padding: '4px 16px 18px' }}>
      <ol aria-label="Order progress" style={{ position: 'relative', display: 'flex', padding: '0 4px', margin: 0, listStyle: 'none' }}>
        <span
          aria-hidden
          style={{
            position: 'absolute',
            top: 11,
            left: `calc(4px + (100% - 8px) * ${inset / 100})`,
            right: `calc(4px + (100% - 8px) * ${inset / 100})`,
            height: 2,
            background: orderColors.white30,
          }}
        >
          <span className="hfill" style={{ display: 'block', height: '100%', width: `${fraction * 100}%`, background: app.colors.white }} />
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
                  style={{
                    ...DOT,
                    background: app.colors.white,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animationDelay: `${i * 120}ms`,
                  }}
                >
                  <Icon name="check" size={14} color={app.colors.primary} strokeWidth={3} />
                </span>
              ) : current ? (
                <span style={{ ...DOT, position: 'relative' }}>
                  <span className="ring" style={{ position: 'absolute', inset: 0, borderRadius: 12, background: orderColors.white50 }} />
                  <span style={{ ...DOT, position: 'absolute', inset: 0, background: app.colors.highlight, border: `3px solid ${app.colors.white}` }} />
                </span>
              ) : (
                <span style={{ ...DOT, border: `2px solid ${orderColors.white50}` }} />
              )}
              <AppText
                size={11}
                weight={current ? 'bold' : 'medium'}
                color={done || current ? 'white' : orderColors.white70}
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
    </div>
  );
}
