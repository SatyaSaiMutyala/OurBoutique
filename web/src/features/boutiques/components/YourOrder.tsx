import type { MouseEventHandler } from 'react';
import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { brand, colors, fonts } from '../../../theme/tokens';

type Props = {
  /** "2 items selected" */
  countLabel: string;
  /** "₹1,400" */
  total: string;
  /** "Home visit today from 4:00 PM" */
  visitLabel: string;
  /** Called before navigating to booking; `preventDefault()` to stay. */
  onContinue: MouseEventHandler<HTMLElement>;
};

/** md+: the design's "Your order" card (sticky under the header). */
export function YourOrderCard({ countLabel, total, visitLabel, onContinue }: Props) {
  return (
    <Box
      component="aside"
      aria-label="Your order"
      className="fu d2"
      sx={{
        position: 'sticky',
        top: 100,
        background: brand.lavenderCard,
        border: `1px solid ${brand.cardBorder}`,
        borderRadius: '18px',
        p: '22px',
        boxShadow: brand.cardShadow,
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      <b style={{ fontSize: 20, fontFamily: fonts.heading, color: brand.heading }}>Your order</b>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, color: colors.textBody }}>
        <span>{countLabel}</span>
        <b style={{ color: brand.plum, fontSize: 17 }}>{total}</b>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'center',
          padding: 12,
          borderRadius: 14,
          background: colors.white,
          border: `1px solid ${brand.cardBorder}`,
          fontSize: 13.5,
          color: brand.heading,
        }}
      >
        <Icon name="calendar" size={20} color={brand.magenta} strokeWidth={1.8} />
        Next: pick a home-visit slot — the tailor measures you at home
      </div>
      <Button to={paths.book} onClick={onContinue} endIcon="arrowRight" shine fullWidth>
        Continue
      </Button>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13, color: colors.textMuted }}>
        <Icon name="home" size={16} color={brand.plum} />
        {visitLabel}
      </div>
    </Box>
  );
}

/** < md: the same order summary as a bar pinned to the bottom of the viewport (sticky, so it never covers the footer). */
export function YourOrderBar({ countLabel, total, onContinue }: Omit<Props, 'visitLabel'>) {
  return (
    <Box
      aria-label="Your order"
      role="region"
      sx={{
        display: { xs: 'flex', md: 'none' },
        position: 'sticky',
        bottom: 0,
        zIndex: 10,
        alignItems: 'center',
        gap: 2,
        p: '12px 16px calc(12px + env(safe-area-inset-bottom))',
        background: colors.white,
        borderTop: `1px solid ${brand.cardBorder}`,
        boxShadow: '0 -10px 24px rgba(110,10,94,0.08)',
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box component="span" sx={{ fontSize: 13, color: colors.textMuted }}>
          {countLabel}
        </Box>
        <Box component="b" sx={{ fontSize: 18, color: brand.plum }}>
          {total}
        </Box>
      </Box>
      <Button to={paths.book} onClick={onContinue} endIcon="arrowRight" size="md" shine style={{ padding: '0 20px' }}>
        Continue
      </Button>
    </Box>
  );
}
