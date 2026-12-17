import type { CSSProperties } from 'react';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import type { TimelineEvent } from '../journey';
import { fadeUp } from '../ui';

const DOT: CSSProperties = { width: 22, height: 22, flex: '0 0 22px', borderRadius: 11, boxSizing: 'border-box' };
/** Total time the connector takes to fill top → bottom. */
const FILL_MS = 1600;
const FILL_DELAY_MS = 300;

/** Vertical order journey: plum done dots, pulsing magenta current dot, hollow pending dots; the line fills top → bottom. */
export function OrderTimeline({ events }: { events: TimelineEvent[] }) {
  const segments = Math.max(events.length - 1, 1);
  const segMs = FILL_MS / segments;
  return (
    <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {events.map((event, i) => {
        const last = i === events.length - 1;
        return (
          <li
            key={event.title}
            className={fadeUp(i + 1)}
            aria-label={`${event.title}${event.state === 'done' ? ', done' : event.state === 'current' ? ', in progress' : ''}`}
            style={{ position: 'relative', display: 'flex', gap: 14, paddingBottom: last ? 0 : 16 }}
          >
            {!last ? (
              <span
                aria-hidden
                className="vfill"
                style={{
                  position: 'absolute',
                  left: 10,
                  top: 24,
                  bottom: -2,
                  width: 2,
                  borderRadius: 2,
                  background: event.state === 'done' ? app.brand.plum : app.brand.stepLine,
                  animationDuration: `${segMs}ms`,
                  animationDelay: `${FILL_DELAY_MS + i * segMs}ms`,
                  animationTimingFunction: 'linear',
                }}
              />
            ) : null}
            {event.state === 'done' ? (
              <span
                aria-hidden
                className="pop"
                style={{ ...DOT, background: app.brand.plum, display: 'flex', alignItems: 'center', justifyContent: 'center', animationDelay: `${i * 120}ms` }}
              >
                <Icon name="check" size={12} color={app.colors.white} strokeWidth={3} />
              </span>
            ) : event.state === 'current' ? (
              <span aria-hidden style={{ ...DOT, position: 'relative' }}>
                <span className="ring" style={{ position: 'absolute', inset: 0, borderRadius: 11, background: app.colors.accentRing }} />
                <span style={{ ...DOT, position: 'absolute', inset: 0, background: app.colors.white, border: `6px solid ${app.brand.magenta}` }} />
              </span>
            ) : (
              <span aria-hidden style={{ ...DOT, border: `2px solid ${app.brand.stepIdle}`, background: app.colors.white }} />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppText
                size={14.5}
                weight={event.state === 'pending' ? 'medium' : 'bold'}
                color={event.state === 'pending' ? app.brand.textMuted : event.state === 'current' ? app.brand.magenta : app.brand.text}
              >
                {event.title}
              </AppText>
              <AppText size={12.5} color={app.brand.textMuted} style={{ marginTop: 1 }}>
                {event.subtitle}
              </AppText>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
