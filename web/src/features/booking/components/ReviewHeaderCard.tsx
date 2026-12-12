import { Box } from '@mui/material';
import { Icon, type IconName } from '../../../components/common';
import { useBooking } from '../../../store';
import { colors } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

const HERO_GRADIENT = `linear-gradient(160deg,${colors.primaryBright} 0%,${colors.primaryDeep} 70%,${colors.wine} 100%)`;

const BADGES: { icon: IconName; label: string }[] = [
  { icon: 'shieldCheck', label: 'Secure visit code' },
  { icon: 'ruler', label: 'Measured at home, free' },
];

/** Plum header: "Booking {boutique}" · ₹0 today · pay the total after measurements. */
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
        borderRadius: '22px',
        background: HERO_GRADIENT,
        color: colors.white,
      }}
    >
      <div style={{ flex: '1 1 260px', minWidth: 0 }}>
        <span style={{ fontSize: 14, opacity: 0.85 }}>Booking {summary.boutique.name}</span>
        <Box sx={{ fontSize: { xs: 36, sm: 44 }, fontWeight: 700 }}>₹0 today</Box>
        <span style={{ fontSize: 13.5, opacity: 0.9 }}>
          Free booking · pay {formatINR(summary.quote.customerTotal)} after measurements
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
              borderRadius: 12,
              background: 'rgba(255,255,255,0.14)',
              fontSize: 13,
            }}
          >
            <Icon name={b.icon} size={16} color={colors.pink400} />
            {b.label}
          </span>
        ))}
      </div>
    </Box>
  );
}
