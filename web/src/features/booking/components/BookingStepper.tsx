import { Fragment } from 'react';
import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { BOOKING_STEPS } from '../../../data/booking';
import { colors } from '../../../theme/tokens';

const LINE_TODO = '#EAD7E0';
const CIRCLE_TODO = '#E1CBD6';

const circle = { width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } as const;

/** Booking progress: steps before `active` are done (green ✓), `active` is current (plum). */
export function BookingStepper({ active }: { active: number }) {
  return (
    <Box
      role="list"
      aria-label="Booking progress"
      className="fade no-scrollbar"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flexWrap: { xs: 'nowrap', md: 'wrap' },
        overflowX: { xs: 'auto', md: 'visible' },
        p: { xs: '14px 16px', sm: '18px 22px' },
        background: colors.white,
        border: `1px solid ${colors.border}`,
        borderRadius: '16px',
      }}
    >
      {BOOKING_STEPS.map((label, i) => {
        const done = i < active;
        const current = i === active;
        return (
          <Fragment key={label}>
            {i > 0 && (
              <span
                aria-hidden
                style={{ flex: 1, height: 2, minWidth: 20, background: i - 1 < active ? colors.success : LINE_TODO }}
              />
            )}
            <div
              role="listitem"
              aria-current={current ? 'step' : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 14,
                fontWeight: current ? 700 : 600,
                color: done || current ? colors.text : colors.textMuted,
                whiteSpace: 'nowrap',
              }}
            >
              {done ? (
                <span style={{ ...circle, background: colors.success }}>
                  <Icon name="check" size={16} color={colors.white} strokeWidth={3} />
                </span>
              ) : (
                <span
                  style={{
                    ...circle,
                    background: current ? colors.primary : colors.white,
                    border: `2px solid ${current ? colors.primary : CIRCLE_TODO}`,
                    color: current ? colors.white : colors.textMuted,
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {i + 1}
                </span>
              )}
              {label}
            </div>
          </Fragment>
        );
      })}
    </Box>
  );
}
