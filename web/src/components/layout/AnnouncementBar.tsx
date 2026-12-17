import { Box } from '@mui/material';
import { marqueeItems } from '../../data/site';
import { brand, colors } from '../../theme/tokens';
import { Icon } from '../common/Icon';

/** Plum marquee strip above the header (items rendered twice for a seamless -50% loop). */
export function AnnouncementBar() {
  const loop = [...marqueeItems, ...marqueeItems];
  return (
    <Box
      sx={{
        background: `linear-gradient(90deg, ${brand.plumDeep} 0%, ${brand.plum} 50%, ${brand.plumDeep} 100%)`,
        color: colors.white,
        fontSize: 13,
        fontWeight: 600,
        height: 38,
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <div className="marquee" aria-label="Offers">
        {loop.map((item, i) => (
          <span
            key={i}
            aria-hidden={i >= marqueeItems.length}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0 28px', whiteSpace: 'nowrap' }}
          >
            <Icon name={item.icon} size={15} color={brand.navPill} />
            {item.text}
          </span>
        ))}
      </div>
    </Box>
  );
}
