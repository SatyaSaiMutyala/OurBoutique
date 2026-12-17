import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { SectionHeader } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { LOOKBOOK_ID, lookbookTiles } from '../../../data/campaign';
import { findLook } from '../../../data/looks';
import { useBooking } from '../../../store';

/**
 * "LOOKBOOK · Brides who stitched with us" masonry ("View lookbook" scrolls here). A CSS grid with row spans
 * (`grid-auto-flow: dense`); each tile starts a booking with that look as the reference photo.
 */
export function Lookbook() {
  const { startFromLook } = useBooking();
  return (
    <Box
      component="section"
      id={LOOKBOOK_ID}
      aria-labelledby="festive-lookbook"
      sx={{ pt: { xs: 7, md: 10 }, pb: { xs: 8, md: 11.25 }, scrollMarginTop: 16 }}
    >
      <Box className="wrap" sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}>
        <SectionHeader id="festive-lookbook" eyebrow="LOOKBOOK" title="Brides who stitched with us" />
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(5, 1fr)' },
            gridAutoRows: { xs: 192, sm: 240 },
            gridAutoFlow: 'dense',
            gap: { xs: '12px', sm: '16px' },
          }}
        >
          {lookbookTiles.map((t, i) => {
            const look = findLook(t.lookId);
            if (!look) return null;
            return (
              <Link
                key={t.lookId}
                to={paths.book}
                onClick={() => startFromLook(look.id)}
                className={`look fu d${Math.min(i + 1, 9)}`}
                style={{ gridColumn: `span ${t.colSpan}`, gridRow: `span ${t.rowSpan}` }}
              >
                <img
                  src={look.image}
                  alt={`Woman wearing ${t.title}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
                />
                <div className="ov">
                  <b>{t.title}</b>
                  <div style={{ fontSize: 13, opacity: 0.9 }}>Get this stitched →</div>
                </div>
              </Link>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
