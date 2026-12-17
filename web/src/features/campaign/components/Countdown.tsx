import { useEffect, useState } from 'react';
import { COUNTDOWN_TICK_MS } from '../../../data/campaign';
import { brand, colors } from '../../../theme/tokens';

type Remaining = { days: number; hours: number; mins: number } | null;

const MINUTE = 60_000;

function remainingUntil(end: Date, now: number): Remaining {
  const ms = end.getTime() - now;
  if (ms <= 0) return null;
  const totalMins = Math.floor(ms / MINUTE);
  return { days: Math.floor(totalMins / 1440), hours: Math.floor((totalMins % 1440) / 60), mins: totalMins % 60 };
}

const pad = (n: number) => String(n).padStart(2, '0');

const boxStyle = {
  padding: '12px 18px',
  borderRadius: 16,
  background: colors.white,
  border: `1px solid ${brand.cardBorder}`,
  boxShadow: brand.cardShadow,
  color: brand.heading,
  textAlign: 'center',
  minWidth: 84,
} as const;

/** Live "06 Days · 14 Hours · 32 Mins" boxes (refreshes every 30s); shows an ended note after `end`. */
export function Countdown({ end }: { end: Date }) {
  const [left, setLeft] = useState<Remaining>(() => remainingUntil(end, Date.now()));

  useEffect(() => {
    const tick = () => setLeft(remainingUntil(end, Date.now()));
    const t = window.setInterval(tick, COUNTDOWN_TICK_MS);
    return () => window.clearInterval(t);
  }, [end]);

  if (!left) {
    return (
      <div className="fu d2" role="status" style={{ ...boxStyle, alignSelf: 'flex-start', fontSize: 18, fontWeight: 700 }}>
        Festive Week has ended
      </div>
    );
  }

  const units = [
    { value: left.days, label: 'Days' },
    { value: left.hours, label: 'Hours' },
    { value: left.mins, label: 'Mins' },
  ];

  return (
    <div
      className="fu d2"
      role="timer"
      aria-label={`Offer ends in ${left.days} days ${left.hours} hours ${left.mins} minutes`}
      style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}
    >
      {units.map(u => (
        <div key={u.label} aria-hidden="true" style={boxStyle}>
          <b style={{ fontSize: 28, color: brand.plum }}>{pad(u.value)}</b>
          <div style={{ fontSize: 12, color: colors.textMuted }}>{u.label}</div>
        </div>
      ))}
    </div>
  );
}
