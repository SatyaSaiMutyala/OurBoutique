import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { brand, colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { srOnly } from '../utils/a11y';
import { buildJourney, type JourneyStep } from '../utils/journey';
import { OrderCard } from './OrderCard';

const LINE_PENDING = colors.borderStrong;

function StepMarker({ step, index }: { step: JourneyStep; index: number }) {
  if (step.state === 'done') {
    return (
      <span
        className="pop"
        style={{
          width: 30,
          height: 30,
          flexShrink: 0,
          borderRadius: '50%',
          background: brand.plum,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animationDelay: `${(index * 0.12).toFixed(2)}s`,
        }}
      >
        <Icon name="check" size={16} color={colors.white} strokeWidth={3} />
      </span>
    );
  }
  if (step.state === 'current') {
    return (
      <span style={{ position: 'relative', width: 30, height: 30, flexShrink: 0 }}>
        <span className="ring" style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(194,24,126,0.45)' }} />
        <span
          className="pulse"
          style={{
            position: 'relative',
            display: 'block',
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: colors.white,
            border: `7px solid ${brand.magenta}`,
          }}
        />
      </span>
    );
  }
  return (
    <span
      style={{
        width: 30,
        height: 30,
        flexShrink: 0,
        borderRadius: '50%',
        border: `2px solid ${colors.borderMuted}`,
        background: colors.white,
      }}
    />
  );
}

/** "Order journey" timeline — plum done steps, ringing magenta current step, grey upcoming steps. */
export function OrderJourney({ order }: { order: Order }) {
  const steps = buildJourney(order);
  return (
    <OrderCard className="fu d1" title="Order journey">
      <ol style={{ listStyle: 'none', margin: '20px 0 0 0', padding: 0 }}>
        {steps.map((step, i) => {
          const last = i === steps.length - 1;
          const label = step.state === 'done' ? 'completed' : step.state === 'current' ? 'in progress' : 'upcoming';
          return (
            <li
              key={step.key}
              className={`fu d${Math.min(i + 1, 9)}`}
              aria-current={step.state === 'current' ? 'step' : undefined}
              style={{ position: 'relative', display: 'flex', gap: 18, paddingBottom: last ? 0 : 24 }}
            >
              {!last && (
                <span
                  aria-hidden
                  style={{ position: 'absolute', left: 14, top: 32, bottom: 0, width: 2, background: LINE_PENDING }}
                >
                  {step.state === 'done' && (
                    <span className="vfill" style={{ position: 'absolute', inset: 0, background: brand.plum }} />
                  )}
                </span>
              )}
              <StepMarker step={step} index={i} />
              <div style={{ minWidth: 0 }}>
                <b style={{ fontSize: 17, color: step.state === 'upcoming' ? colors.textMuted : brand.heading }}>
                  {step.title}
                </b>
                <span style={srOnly}>
                  {` (${label})`}
                </span>
                <div style={{ fontSize: 14, color: colors.textMuted }}>
                  {step.sub}
                  {step.action && (
                    <>
                      {' · '}
                      <Link to={step.action.to} style={{ fontWeight: 700, color: brand.magenta }}>
                        {step.action.label} →
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </OrderCard>
  );
}
