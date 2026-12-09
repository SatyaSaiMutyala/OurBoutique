import { Box } from '@mui/material';
import { homeLookTiles } from '../../../data/home';
import { LookGrid } from './LookGrid';
import { SectionTitle } from './SectionTitle';

/** "STYLE INSPIRATION · Looks our women love" masonry. */
export function StyleInspiration() {
  return (
    <Box component="section" aria-labelledby="home-looks" sx={{ pt: { xs: 8, md: 11.25 } }}>
      <Box className="wrap" sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}>
        <SectionTitle
          id="home-looks"
          eyebrow="STYLE INSPIRATION"
          title="Looks our women love"
          subtitle="Tap a look, upload it while booking, and your tailor recreates it to your measurements."
        />
        <LookGrid tiles={homeLookTiles} rowHeight={220} titleSize={16} />
      </Box>
    </Box>
  );
}
