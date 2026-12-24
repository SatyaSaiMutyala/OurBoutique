import { ADVANCE_PCT } from '../../../contract';
import { Box } from '@mui/material';
import { Icon, type IconName } from '../../../components/common';
import { useBooking } from '../../../store';
import { brand, colors, fonts } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

const BADGES: { icon: IconName; label: string }[] = [
  { icon: 'shieldCheck', label: 'Secure visit code' },
  { icon: 'ruler', label: 'Measured at home, free' },
];

/** Pink hero card (redesign): "Booking {boutique}" · ₹0 today · advance after measurements, rest at delivery. */
export function ReviewHeaderCard() {
  const { summary } = useBooking();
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
      <div style={{ flex: '1 1 260px', minWidth: 0 }}>
        <span style={{ fontSize: 14, color: colors.textBody }}>Booking {summary.boutique.name}</span>
        <Box sx={{ fontFamily: fonts.heading, fontSize: { xs: 36, sm: 44 }, fontWeight: 700, color: brand.plum }}>₹0 today</Box>
        <span style={{ fontSize: 13.5, color: colors.textBody }}>
          Free booking · pay {formatINR(summary.quote.advance)} ({ADVANCE_PCT}%) after measurements, {formatINR(summary.quote.balance)} at delivery
        </span>
      </div>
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
