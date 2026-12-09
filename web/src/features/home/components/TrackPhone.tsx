import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { TRACK_DEMO_ORDER_ID, trackSteps, type TrackStep } from '../../../data/home';
import { colors, gradients } from '../../../theme/tokens';

function TimelineRow({ step, last }: { step: TrackStep; last: boolean }) {
  const done = step.state === 'done';
  const upcoming = step.state === 'upcoming';
  return (
    <li style={{ display: 'flex', gap: 12, alignItems: 'flex-start', paddingBottom: 14, position: 'relative' }}>
      {!last && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 10,
            top: 24,
            bottom: 0,
            width: 2,
            background: done ? colors.success : '#E6D6DE',
          }}
        />
      )}
      <span
        aria-hidden="true"
        style={{
          width: 22,
          height: 22,
          borderRadius: '50%',
          flexShrink: 0,
          background: done ? colors.success : colors.white,
          border: done ? undefined : upcoming ? `2px solid ${colors.borderMuted}` : `5px solid ${colors.accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {done && <Icon name="check" size={12} color={colors.white} strokeWidth={3} />}
      </span>
      <div>
        <b style={{ fontSize: 13.5, color: upcoming ? colors.textMuted : colors.text }}>{step.title}</b>
        <div style={{ fontSize: 11.5, color: colors.textMuted }}>{step.sub}</div>
      </div>
    </li>
  );
}

/** Floating phone mock-up of order #MB1024 — opens its Track page. */
export function TrackPhone() {
  return (
    <Link
      to={paths.track(TRACK_DEMO_ORDER_ID)}
      aria-label={`Track order #${TRACK_DEMO_ORDER_ID}`}
      className="float"
      style={{
        display: 'block',
        width: 300,
        maxWidth: '100%',
        borderRadius: 40,
        background: '#1A0711',
        padding: 12,
        boxShadow: '0 40px 80px rgba(0,0,0,0.35)',
      }}
    >
      <div style={{ borderRadius: 30, overflow: 'hidden', background: '#F3E6EC', color: colors.text }}>
        <div style={{ background: gradients.primaryButton, color: colors.white, padding: '22px 16px 16px 16px' }}>
          <b style={{ fontSize: 15 }}>#{TRACK_DEMO_ORDER_ID}</b>
          <div style={{ fontSize: 11.5, opacity: 0.85 }}>Blouse × 2 · Sri Vani</div>
        </div>
        <div style={{ background: '#FFF6E9', display: 'flex', gap: 10, alignItems: 'center', padding: '12px 14px' }}>
          <span className="drive" style={{ display: 'flex' }}>
            <Icon name="truck" size={22} color={colors.orange} />
          </span>
          <b style={{ fontSize: 13 }}>Arriving in ~20 mins</b>
        </div>
        <ol style={{ background: colors.white, margin: '6px 0 0 0', padding: 14, listStyle: 'none' }}>
          {trackSteps.map((s, i) => (
            <TimelineRow key={s.title} step={s} last={i === trackSteps.length - 1} />
          ))}
        </ol>
      </div>
    </Link>
  );
}
