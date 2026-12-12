import { useState } from 'react';
import { Box, useMediaQuery, type Theme } from '@mui/material';
import { Button } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { colors } from '../../../theme/tokens';
import { PhotoTile } from './PhotoTile';
import { PhotoViewer } from './PhotoViewer';

/**
 * Website "Photos" section (first on the boutique page): an Instagram explore-style row of
 * reel-sized 9:16 tiles on the 12-column grid with ~2px gutters — 6 columns from `lg`, 4 below.
 * One row is shown; the last tile carries "+N" and the header has "View all N photos".
 * Any tile opens the full-screen PhotoViewer at its index.
 */
export function BoutiqueGallery({ photos, name }: { photos: string[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const wide = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'), { noSsr: true });
  const columns = wide ? 6 : 4;
  const shown = photos.slice(0, columns);
  const hidden = photos.length - shown.length;

  return (
    <Box component="section" aria-labelledby="photos-title">
      <Box
        className="fu"
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px 16px', mb: 1.5 }}
      >
        <div>
          <Box component="h2" id="photos-title" sx={{ m: 0, fontSize: 20, fontWeight: 700 }}>
            Photos
          </Box>
          <Box component="span" sx={{ fontSize: 14, color: colors.textMuted }}>
            {photos.length} photos of real work from {name}
          </Box>
        </div>
        {hidden > 0 && (
          <Button variant="outline" size="sm" endIcon="chevronRight" onClick={() => setOpen(0)}>
            View all {photos.length} photos
          </Button>
        )}
      </Box>

      <Box sx={{ borderRadius: '18px', overflow: 'hidden' }}>
        <GridContainer spacing={0.25} role="list" aria-label={`${name} photos`}>
          {shown.map((src, i) => {
            const last = i === shown.length - 1;
            return (
              <GridItem key={`${i}-${src}`} size={{ xs: 3, lg: 2 }} role="listitem">
                <PhotoTile
                  src={src}
                  index={i}
                  total={photos.length}
                  boutiqueName={name}
                  onOpen={setOpen}
                  className={`zoom fu d${Math.min(i + 1, 9)}`}
                  overlay={last && hidden > 0 ? `+${hidden}` : undefined}
                />
              </GridItem>
            );
          })}
        </GridContainer>
      </Box>

      <PhotoViewer photos={photos} index={open} onIndexChange={setOpen} boutiqueName={name} />
    </Box>
  );
}
