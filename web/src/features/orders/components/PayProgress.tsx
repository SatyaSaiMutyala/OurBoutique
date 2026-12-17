import { Box } from '@mui/material';
import { Fragment } from 'react';
import { Icon } from '../../../components/common';
import { brand, colors } from '../../../theme/tokens';

const STEPS = ['Measured', 'Pay', 'Stitching'] as const;
/** Index of the step in progress (Measured is done). */
const CURRENT = 1;

/** Mini 3-step progress "Measured ✓ → Pay → Stitching" in the design's stepper style. */
export function PayProgress() {
  return (
    <Box
      component="ol"
      aria-label="Order progress"
      className="fade"
      sx={{
        listStyle: 'none',
        m: 0,
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1, sm: 1.5 },
        p: { xs: '14px', sm: '18px 22px' },
        background: colors.white,
        border: `1px solid ${brand.cardBorder}`,
        borderRadius: '16px',
      }}
    >
      {STEPS.map((label, i) => {
        const done = i < CURRENT;
        const current = i === CURRENT;
        return (
          <Fragment key={label}>
            {i > 0 && (
              <Box
                component="li"
                aria-hidden
                sx={{ flex: 1, height: 2, minWidth: { xs: 12, sm: 20 }, background: i <= CURRENT ? brand.plum : colors.borderStrong }}
              />
            )}
            <Box
              component="li"
              aria-current={current ? 'step' : undefined}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 0.75, sm: 1.25 },
                fontSize: { xs: 13, sm: 14 },
                fontWeight: current ? 700 : 600,
                color: i > CURRENT ? colors.textMuted : colors.text,
                whiteSpace: 'nowrap',
              }}
            >
              <Box
                component="span"
                sx={{
                  width: { xs: 26, sm: 30 },
                  height: { xs: 26, sm: 30 },
                  flexShrink: 0,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: { xs: 13, sm: 14 },
                  ...(done
                    ? { background: colors.success }
                    : current
                      ? { background: colors.primary, border: `2px solid ${colors.primary}`, color: colors.white }
                      : { background: colors.white, border: `2px solid ${colors.borderMuted}`, color: colors.textMuted }),
                }}
              >
                {done ? <Icon name="check" size={16} color={colors.white} strokeWidth={3} /> : i + 1}
              </Box>
              {label}
            </Box>
          </Fragment>
        );
      })}
    </Box>
  );
}
