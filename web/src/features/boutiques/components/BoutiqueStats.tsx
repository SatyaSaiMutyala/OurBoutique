import { Box } from '@mui/material';
import { GridContainer, GridItem } from '../../../components/layout';
import { colors } from '../../../theme/tokens';
import type { Boutique } from '../../../types/models';
import { formatCount } from '../../../utils/format';

/** Stats strip: rating · orders done · delivery · on time (2 × 2 on phones). */
export function BoutiqueStats({ boutique: b }: { boutique: Boutique }) {
  const stats = [
    { value: `${b.rating}★`, label: `${b.reviewsLabel} reviews` },
    { value: formatCount(b.ordersDone), label: 'Orders done' },
    { value: b.deliveryDays, label: 'Delivery' },
    { value: `${b.onTimePct}%`, label: 'On time' },
  ];
  return (
    <Box
      className="fu d1"
      sx={{ background: colors.white, border: `1px solid ${colors.border}`, borderRadius: '18px', overflow: 'hidden' }}
    >
      <GridContainer spacing={0}>
        {stats.map((s, i) => (
          <GridItem
            key={s.label}
            size={{ xs: 6, sm: 3 }}
            sx={{
              p: '16px',
              textAlign: 'center',
              borderRight: `1px solid ${colors.border}`,
              borderBottom: { xs: i < 2 ? `1px solid ${colors.border}` : 'none', sm: 'none' },
            }}
          >
            <b style={{ fontSize: 20, color: colors.primaryDeep }}>{s.value}</b>
            <Box sx={{ fontSize: 13, color: colors.textMuted }}>{s.label}</Box>
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}
