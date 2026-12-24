import { Box } from '@mui/material';
import { Icon, type IconName } from '../../../components/common';
import { brand, colors, fonts } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { orderSplit, type PaymentDue } from '../../../utils/orders';

const BADGES: { icon: IconName; label: string }[] = [
  { icon: 'shieldCheck', label: 'Secure' },
  { icon: 'clock', label: 'Refund in 2 days' },
];

type Props = { boutiqueName: string; amount: string; measuredOn?: string; due: PaymentDue; order: Order };

/** "Paying Sri Vani Boutique ₹1,500" pink hero card (redesign). */
export function PaymentHeader({ boutiqueName, amount, measuredOn, due, order }: Props) {
  const { balance } = orderSplit(order);
  return (
    <Box
      className="fu"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '18px',
        alignItems: 'center',
        p: { xs: '20px 18px', sm: '22px 24px' },
        borderRadius: '18px',
        background: brand.heroPink,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
        color: brand.heading,
      }}
    >
      <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
        <span style={{ fontSize: 14, color: colors.textBody }}>Paying {boutiqueName}</span>
        <Box component="h1" sx={{ m: 0, fontFamily: fonts.heading, fontSize: { xs: 36, sm: 44 }, fontWeight: 700, lineHeight: 1.25, color: brand.plum }}>
          {amount}
        </Box>
        <span style={{ fontSize: 13.5, color: colors.textBody }}>
          {due.kind === 'advance'
            ? `${due.label} of the final bill${measuredOn ? ` (measured ${measuredOn})` : ''} · stitching starts right after · ${formatINR(balance)} at delivery`
            : 'Balance of the final bill · your outfit is on the way'}
        </span>
      </Box>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {BADGES.map(b => (
          <span
            key={b.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 12px',
              borderRadius: 999,
              background: colors.white,
              border: `1px solid ${brand.cardBorder}`,
              color: brand.heading,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <Icon name={b.icon} size={16} color={brand.magenta} />
            {b.label}
          </span>
        ))}
      </div>
    </Box>
  );
}
