import { Box } from '@mui/material';
import type { LookTile } from '../../../data/home';
import { findLook } from '../../../data/looks';
import { LookCard } from './LookCard';

type Props = {
  tiles: (LookTile & { title?: string })[];
  /** Design row height at lg (grid-auto-rows). */
  rowHeight: number;
  titleSize?: number;
};

/**
 * Masonry look grid (`grid-auto-flow: dense` with row/column spans, as in the design).
 * A CSS grid instead of the 12-col Grid because tiles span rows. Columns: 2 · 3 · 4 · 5 (lg = design).
 */
export function LookGrid({ tiles, rowHeight, titleSize }: Props) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(5, 1fr)' },
        gridAutoRows: { xs: Math.round(rowHeight * 0.8), sm: rowHeight },
        gridAutoFlow: 'dense',
        gap: { xs: '12px', sm: '16px' },
      }}
    >
      {tiles.map((t, i) => {
        const look = findLook(t.lookId);
        if (!look) return null;
        return (
          <LookCard
            key={t.lookId}
            look={look}
            title={t.title}
            titleSize={titleSize}
            delay={Math.min(i + 1, 9)}
            style={{ gridColumn: `span ${t.colSpan}`, gridRow: `span ${t.rowSpan}` }}
          />
        );
      })}
    </Box>
  );
}
