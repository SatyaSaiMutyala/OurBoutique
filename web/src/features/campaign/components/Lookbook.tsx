import { Box } from '@mui/material';
import { LOOKBOOK_ID, lookbookTiles } from '../../../data/campaign';
import { LookGrid } from '../../home/components/LookGrid';
import { SectionTitle } from '../../home/components/SectionTitle';

/** "LOOKBOOK · Brides who stitched with us" masonry ("View lookbook" scrolls here). */
export function Lookbook() {
  return (
    <Box
      component="section"
      id={LOOKBOOK_ID}
      aria-labelledby="festive-lookbook"
      sx={{ pt: { xs: 7, md: 10 }, pb: { xs: 8, md: 11.25 }, scrollMarginTop: 16 }}
    >
      <Box className="wrap" sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}>
        <SectionTitle id="festive-lookbook" eyebrow="LOOKBOOK" title="Brides who stitched with us" />
        <LookGrid tiles={lookbookTiles} rowHeight={240} />
      </Box>
    </Box>
  );
}
