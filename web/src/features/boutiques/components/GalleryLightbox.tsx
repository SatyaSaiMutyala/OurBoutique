import type { KeyboardEvent } from 'react';
import { Box, Dialog, IconButton } from '@mui/material';
import { Icon } from '../../../components/common';
import { colors } from '../../../theme/tokens';

type Props = {
  photos: string[];
  /** Open photo, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
  boutiqueName: string;
};

const navButton = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  width: 44,
  height: 44,
  bgcolor: 'rgba(255,255,255,0.92)',
  '&:hover': { bgcolor: colors.white },
} as const;

/** Full-size photo viewer: prev/next (buttons + ← →), Esc/close button to dismiss. */
export function GalleryLightbox({ photos, index, onIndexChange, boutiqueName }: Props) {
  const count = photos.length;
  const open = index !== null;
  const current = index ?? 0;
  const go = (step: number) => onIndexChange((current + step + count) % count);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  };

  return (
    <Dialog
      open={open}
      onClose={() => onIndexChange(null)}
      onKeyDown={onKeyDown}
      maxWidth="md"
      fullWidth
      aria-labelledby="gallery-lightbox-title"
      aria-describedby="gallery-lightbox-count"
      slotProps={{
        paper: { sx: { m: { xs: 1.5, sm: 4 }, width: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 64px)' }, borderRadius: '22px', bgcolor: colors.darkPlum, overflow: 'hidden' } },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: '12px 12px 12px 20px', color: colors.white }}>
        <Box component="h2" id="gallery-lightbox-title" sx={{ m: 0, fontSize: 16, fontWeight: 700 }}>
          {boutiqueName} photos
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box component="span" id="gallery-lightbox-count" aria-live="polite" sx={{ fontSize: 14, opacity: 0.8 }}>
            {current + 1} / {count}
          </Box>
          <IconButton aria-label="Close photos" onClick={() => onIndexChange(null)} sx={{ color: colors.white }}>
            <Icon name="close" size={22} color={colors.white} />
          </IconButton>
        </Box>
      </Box>
      <Box sx={{ position: 'relative', bgcolor: '#000' }}>
        {open && (
          <Box
            key={current}
            component="img"
            className="fade"
            src={photos[current]}
            alt={`${boutiqueName} — photo ${current + 1} of ${count}`}
            sx={{ display: 'block', width: '100%', height: { xs: '60vh', sm: '70vh' }, objectFit: 'contain' }}
          />
        )}
        {count > 1 && (
          <>
            <IconButton aria-label="Previous photo" onClick={() => go(-1)} sx={{ ...navButton, left: 12 }}>
              <Icon name="chevronLeft" size={22} color={colors.primary} />
            </IconButton>
            <IconButton aria-label="Next photo" onClick={() => go(1)} sx={{ ...navButton, right: 12 }}>
              <Icon name="chevronRight" size={22} color={colors.primary} />
            </IconButton>
          </>
        )}
      </Box>
    </Dialog>
  );
}
