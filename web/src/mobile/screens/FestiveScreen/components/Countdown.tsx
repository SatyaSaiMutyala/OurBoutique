import { useEffect, useState } from 'react';
import { COUNTDOWN_TICK_MS } from '../../../../data/campaign';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Remaining = { days: number; hours: number; mins: number } | null;

const MINUTE = 60_000;

function remainingUntil(end: Date, now: number): Remaining {
  const ms = end.getTime() - now;
  if (ms <= 0) return null;
  const totalMins = Math.floor(ms / MINUTE);
  return { days: Math.floor(totalMins / 1440), hours: Math.floor((totalMins % 1440) / 60), mins: totalMins % 60 };
}

const pad = (n: number) => String(n).padStart(2, '0');

const box = {
  flex: 1,
  padding: '10px 6px',
  borderRadius: 12,
  background: '#fff',
  border: `1px solid ${app.brand.cardBorder}`,
  textAlign: 'center',
} as const;

/** Live "06 Days · 14 Hours · 32 Mins" boxes at phone size (refreshes every 30s); an ended note after `end`. */
export function Countdown({ end }: { end: Date }) {
  const [left, setLeft] = useState<Remaining>(() => remainingUntil(end, Date.now()));

  useEffect(() => {
    const t = window.setInterval(() => setLeft(remainingUntil(end, Date.now())), COUNTDOWN_TICK_MS);
    return () => window.clearInterval(t);
  }, [end]);

  if (!left) {
    return (
      <div role="status" className="fu d2" style={{ ...box, flex: 'none', padding: '10px 14px', alignSelf: 'flex-start' }}>
        <AppText as="span" size={15} weight="bold" color={app.brand.heading}>
          Festive Week has ended
        </AppText>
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
      role="timer"
      aria-label={`Offer ends in ${left.days} days ${left.hours} hours ${left.mins} minutes`}
      className="fu d2"
      style={{ display: 'flex', gap: 10 }}
    >
      {units.map(u => (
        <div key={u.label} aria-hidden="true" style={box}>
          <AppText size={22} weight="bold" family="serif" color={app.brand.plum}>
            {pad(u.value)}
          </AppText>
          <AppText size={11} color={app.brand.textMuted}>
            {u.label}
          </AppText>
        </div>
      ))}
    </div>
  );
}
