import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { SHOP_PERKS } from '../perks';
import { brand, colors } from '../../../theme/tokens';

/** Four reassurance tiles (lavender, icon on a pink disc). */
export function ShopPerks({ compact }: { compact?: boolean }) {
  return (
    <Box
      component="ul"
      aria-label="Why shop with us"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'grid',
        gridTemplateColumns: compact ? 'repeat(2, minmax(0, 1fr))' : { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
        gap: compact ? 1.5 : 2,
      }}
    >
      {SHOP_PERKS.map(p => (
        <li
          key={p.title}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: compact ? '12px 14px' : '16px 18px',
            borderRadius: 16,
            background: brand.lavenderCard,
            border: `1px solid ${brand.cardBorder}`,
          }}
        >
          <span
            aria-hidden
            style={{ width: 40, height: 40, flex: '0 0 40px', borderRadius: 20, background: brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={p.icon} size={20} color={brand.plum} strokeWidth={1.9} />
          </span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 14.5, fontWeight: 700, color: brand.heading }}>{p.title}</span>
            <span style={{ display: 'block', fontSize: 13, color: colors.textMuted, marginTop: 1 }}>{p.text}</span>
          </span>
        </li>
      ))}
    </Box>
  );
}
