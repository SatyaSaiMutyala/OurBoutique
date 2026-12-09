import { useState } from 'react';
import { Box } from '@mui/material';
import { GridContainer, GridItem } from '../../../components/layout';
import { colors } from '../../../theme/tokens';
import { GalleryLightbox } from './GalleryLightbox';

/** "+18 photos" — more photos than the five shown in the grid (design copy). */
const MORE_PHOTOS = 18;

const tile = {
  display: 'block',
  width: '100%',
  height: '100%',
  p: 0,
  border: 'none',
  background: colors.tint,
  cursor: 'zoom-in',
  position: 'relative',
} as const;

const photo = { width: '100%', height: '100%', objectFit: 'cover', display: 'block' } as const;

/**
 * Design grid `2fr 1fr 1fr` × two 200px rows: big shop photo + 4 thumbs (last has "+18 photos").
 * Phones: big photo, then the thumbs scroll horizontally. Any photo opens the lightbox.
 */
export function BoutiqueGallery({ photos, name }: { photos: string[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [main, ...thumbs] = photos;
  const shown = thumbs.slice(0, 4);

  return (
    <>
      <GridContainer spacing={1.5} className="fu">
        <GridItem size={{ xs: 12, sm: 6 }}>
          <Box
            component="button"
            type="button"
            className="zoom"
            aria-label={`Open photo 1 of ${photos.length}: inside ${name}`}
            onClick={() => setOpen(0)}
            sx={{ ...tile, borderRadius: '22px', height: { xs: 230, sm: 312, md: 412 } }}
          >
            <Box component="img" src={main} alt={`Inside ${name}`} sx={photo} />
          </Box>
        </GridItem>
        <GridItem size={{ xs: 12, sm: 6 }}>
          <GridContainer
            spacing={1.5}
            className="no-scrollbar"
            sx={{ flexWrap: { xs: 'nowrap', sm: 'wrap' }, overflowX: { xs: 'auto', sm: 'visible' } }}
          >
            {shown.map((src, i) => {
              const last = i === shown.length - 1;
              return (
                <GridItem key={src} size={{ xs: 'auto', sm: 6 }}>
                  <Box
                    component="button"
                    type="button"
                    className="zoom"
                    aria-label={`Open photo ${i + 2} of ${photos.length}`}
                    onClick={() => setOpen(i + 1)}
                    sx={{ ...tile, borderRadius: '18px', width: { xs: 128, sm: '100%' }, height: { xs: 100, sm: 150, md: 200 } }}
                  >
                    <Box component="img" src={src} alt="" sx={{ ...photo, objectPosition: 'top' }} />
                    {last && (
                      <Box
                        component="span"
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(60,8,38,0.55)',
                          color: colors.white,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: { xs: 14, sm: 16 },
                        }}
                      >
                        +{MORE_PHOTOS} photos
                      </Box>
                    )}
                  </Box>
                </GridItem>
              );
            })}
          </GridContainer>
        </GridItem>
      </GridContainer>
      <GalleryLightbox photos={photos} index={open} onIndexChange={setOpen} boutiqueName={name} />
    </>
  );
}
