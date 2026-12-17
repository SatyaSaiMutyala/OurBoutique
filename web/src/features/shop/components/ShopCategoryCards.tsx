import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { productsIn, SHOP_CATEGORIES } from '../../../data/shop';
import { brand } from '../../../theme/tokens';

/** "Shop by Category" — 5 photo tiles (design 03 tiles, desktop-sized) linking to the product grid. */
export function ShopCategoryCards() {
  return (
    <Box
      component="ul"
      aria-label="Dress categories"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'grid',
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        gap: { md: 2, lg: 2.5 },
      }}
    >
      {SHOP_CATEGORIES.map((c, i) => {
        const count = productsIn(c.id).length;
        return (
          <li key={c.id} className={`fu d${i + 1}`}>
            <Link
              to={paths.shopCategory(c.id)}
              aria-label={c.name}
              className="card-h"
              style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                borderRadius: 18,
                overflow: 'hidden',
                background: '#F7EFEA',
                boxShadow: brand.cardShadow,
                color: brand.heading,
              }}
            >
              <img src={c.image} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '4 / 4.4', objectFit: 'cover', display: 'block' }} />
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '12px 14px 14px', background: '#FBF6F3' }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 16.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</span>
                  <span style={{ display: 'block', fontSize: 13, color: '#5B4A5C', marginTop: 2 }}>
                    {count} style{count === 1 ? '' : 's'}
                  </span>
                </span>
                <span
                  aria-hidden
                  style={{ width: 32, height: 32, flex: '0 0 32px', borderRadius: 16, background: brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Icon name="arrowRight" size={16} color={brand.plum} strokeWidth={2.2} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </Box>
  );
}
