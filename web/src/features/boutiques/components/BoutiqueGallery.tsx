import { useState } from 'react';
import { Box } from '@mui/material';
import { Button } from '../../../components/common';
import { brand, colors, fonts } from '../../../theme/tokens';
import { PhotoTile } from './PhotoTile';
import { PhotoViewer } from './PhotoViewer';

/**
 * Website "Photos" tab (first on the boutique page): an Instagram explore-style grid of reel-sized 9:16 tiles
 * with 2px gutters — 6 columns from `lg`, 4 below — and "View all N photos" (slideshow from the first photo).
 * Any tile opens the full-screen PhotoViewer at its index.
 */
export function BoutiqueGallery({ photos, name }: { photos: string[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <Box component="section" aria-labelledby="photos-title">
      <Box
        className="fu"
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px 16px', mb: 1.75 }}
      >
        <div>
          <Box component="h2" id="photos-title" sx={{ m: 0, fontFamily: fonts.heading, fontSize: 24, fontWeight: 700, color: brand.heading }}>
            Photos
          </Box>
          <Box component="span" sx={{ fontSize: 14.5, color: colors.textMuted }}>
            {photos.length} photos of real work from {name}
          </Box>
        </div>
        {photos.length > 0 && (
          <Button variant="outline" size="sm" endIcon="arrowRight" onClick={() => setOpen(0)}>
            View all {photos.length} photos
          </Button>
        )}
      </Box>

      <Box
        role="list"
        aria-label={`${name} photos`}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(4, minmax(0, 1fr))', lg: 'repeat(6, minmax(0, 1fr))' },
          gap: '2px',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        {photos.map((src, i) => (
          <div key={`${i}-${src}`} role="listitem" style={{ minWidth: 0 }}>
            <PhotoTile
              src={src}
              index={i}
              total={photos.length}
              boutiqueName={name}
              onOpen={setOpen}
              className={`zoom fu d${Math.min(i + 1, 9)}`}
            />
          </div>
        ))}
      </Box>

      <PhotoViewer photos={photos} index={open} onIndexChange={setOpen} boutiqueName={name} />
    </Box>
  );
}
