import { Fragment } from 'react';
import { app } from '../../theme';

/** Numbered steps joined by lines (design: 1 Select Tailor — 2 Choose Design — 3 Book Appointment). */
export function BrandStepper({ steps, active }: { steps: string[]; active: number }) {
  return (
    <ol aria-label="Booking steps" style={{ listStyle: 'none', margin: 0, padding: '4px 0', display: 'flex', alignItems: 'flex-start' }}>
      {steps.map((label, i) => {
        const done = i < active;
        const current = i === active;
        const on = done || current;
        return (
          <Fragment key={label}>
            {i > 0 && (
              <li aria-hidden style={{ flex: 1, height: 2, marginTop: 15, background: done || current ? '#D9B6CF' : app.brand.stepLine, borderRadius: 2 }} />
            )}
            <li
              aria-current={current ? 'step' : undefined}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 0, flex: '0 0 auto', maxWidth: 120 }}
            >
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: on ? app.brand.plum : app.brand.stepIdle,
                  color: '#fff',
                  fontFamily: app.fonts.sans,
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {done ? '✓' : i + 1}
              </span>
              <span
                style={{
                  fontFamily: app.fonts.sans,
                  fontSize: 13,
                  fontWeight: current ? 600 : 400,
                  color: current ? app.brand.plum : app.brand.text,
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                }}
              >
                {label}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

