import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { useBooking } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

/** Phones only (< 600px): fixed bottom bar with the estimate total and the page's CTA. */
export function MobileCtaBar({ children }: { children: ReactNode }) {
  const { summary } = useBooking();
  return (
    <Box
      sx={{
        display: { xs: 'flex', sm: 'none' },
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1100,
        alignItems: 'center',
        gap: '12px',
        p: '12px 16px',
        pb: 'calc(12px + env(safe-area-inset-bottom))',
        background: colors.white,
        borderTop: `1px solid ${brand.cardBorder}`,
        boxShadow: '0 -10px 24px rgba(110,10,94,0.08)',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <span style={{ fontSize: 12, color: colors.textMuted }}>Total (pay after visit)</span>
        <b style={{ fontSize: 18 }}>{formatINR(summary.quote.customerTotal)}</b>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: colors.success }}>₹0 today</span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </Box>
  );
}

