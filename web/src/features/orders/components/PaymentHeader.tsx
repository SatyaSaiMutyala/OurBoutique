import { Box } from '@mui/material';
import { Icon, type IconName } from '../../../components/common';
import { colors } from '../../../theme/tokens';
import { PLUM_BANNER } from './ActionBanner';

const BADGES: { icon: IconName; label: string }[] = [
  { icon: 'shieldCheck', label: 'Secure' },
  { icon: 'clock', label: 'Refund in 2 days' },
];

type Props = { boutiqueName: string; amount: string; measuredOn?: string };

/** "Paying Sri Vani Boutique ₹1,500" plum header (design 06). */
export function PaymentHeader({ boutiqueName, amount, measuredOn }: Props) {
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
        background: PLUM_BANNER,
        color: colors.white,
      }}
    >
      <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
        <span style={{ fontSize: 14, opacity: 0.85 }}>Paying {boutiqueName}</span>
        <Box component="h1" sx={{ m: 0, fontSize: { xs: 36, sm: 44 }, fontWeight: 700, lineHeight: 1.25 }}>
          {amount}
        </Box>
        <span style={{ fontSize: 13.5, opacity: 0.9 }}>
          Final bill after measurements{measuredOn ? ` on ${measuredOn}` : ''} · stitching starts right after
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
