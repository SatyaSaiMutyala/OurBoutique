import { Fragment } from 'react';
import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { BOOKING_STEPS } from '../../../data/booking';
import { brand, colors } from '../../../theme/tokens';

const circle = { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } as const;

/**
 * Booking progress in the BrandStepper look (redesign): numbered plum circles joined by lines inside a lavender card.
 * Steps before `active` are done (plum ✓), `active` is current (plum, bold plum label), later ones are idle.
 */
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
        flexWrap: 'nowrap',
        overflowX: 'auto',
        p: { xs: '14px 16px', sm: '16px 24px' },
        background: brand.lavenderCard,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
        borderRadius: '18px',
      }}
    >
      {BOOKING_STEPS.map((label, i) => {
        const done = i < active;
        const current = i === active;
        const on = done || current;
        return (
          <Fragment key={label}>
            {i > 0 && (
              <span aria-hidden style={{ flex: 1, height: 2, minWidth: 20, borderRadius: 2, background: i <= active ? brand.plum : colors.borderStrong }} />
            )}
            <div
              role="listitem"
              aria-current={current ? 'step' : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 15,
                fontWeight: current ? 700 : 500,
                color: current ? brand.plum : on ? brand.heading : colors.textMuted,
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  ...circle,
                  background: on ? brand.plum : colors.borderMuted,
                  color: colors.white,
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {done ? <Icon name="check" size={16} color={colors.white} strokeWidth={3} /> : i + 1}
              </span>
              {label}
            </div>
          </Fragment>
        );
      })}
    </Box>
  );
}
