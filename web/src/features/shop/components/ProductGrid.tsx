import { Box } from '@mui/material';
import { ProductTile } from '../../../components/brand';
import type { Product } from '../../../data/shop';

export type ProductGridProps = {
  products: Product[];
  /** Columns at ≥1200px (lg); one fewer between 900 and 1199px. */
  columns?: 3 | 4;
  label?: string;
};

/** Responsive grid of desktop product tiles. */
export function ProductGrid({ products, columns = 4, label }: ProductGridProps) {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          md: `repeat(${columns - 1}, minmax(0, 1fr))`,
          lg: `repeat(${columns}, minmax(0, 1fr))`,
        },
        gap: { xs: 2, lg: 3 },
      }}
    >
      {products.map((p, i) => (
        <li key={p.id} className={`fu d${Math.min(i + 1, 9)}`}>
          <ProductTile product={p} />
        </li>
      ))}
    </Box>
  );
}
