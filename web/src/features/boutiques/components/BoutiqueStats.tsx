import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { brand, colors } from '../../../theme/tokens';
import type { Boutique } from '../../../types/models';
import { formatCount } from '../../../utils/format';

/** Stats strip (redesign): rating · orders done · delivery · on time — four white tiles inside the lavender header card. */
export function BoutiqueStats({ boutique: b }: { boutique: Boutique }) {
  const stats = [
    { value: b.rating.toFixed(1), label: `${b.reviewsLabel} reviews`, star: true },
    { value: formatCount(b.ordersDone), label: 'Orders done' },
    { value: b.deliveryDays, label: 'Delivery' },
    { value: `${b.onTimePct}%`, label: 'On time' },
  ];
  return (
    <Box className="fu d1" sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 1.25 }}>
      {stats.map(s => (
        <Box
          key={s.label}
          sx={{
            p: '12px 10px',
            textAlign: 'center',
            borderRadius: '14px',
            background: colors.white,
            border: `1px solid ${brand.cardBorder}`,
          }}
        >
          <b style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 19, color: brand.heading }}>
            {s.star && <Icon name="star" size={17} color={brand.star} fill={brand.star} strokeWidth={1.2} />}
            {s.value}
          </b>
          <Box sx={{ fontSize: 13, color: colors.textMuted }}>{s.label}</Box>
        </Box>
      ))}
    </Box>
  );
}
