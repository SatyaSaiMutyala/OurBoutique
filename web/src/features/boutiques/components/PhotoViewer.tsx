import { useId, useRef, type KeyboardEvent, type TouchEvent } from 'react';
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

/** Horizontal travel (px) that counts as a swipe; a longer downward drag closes the viewer. */
const SWIPE_X = 50;
const SWIPE_DOWN_CLOSE = 120;

const navButton = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  width: { xs: 40, sm: 48 },
  height: { xs: 40, sm: 48 },
  color: colors.white,
  bgcolor: 'rgba(255,255,255,0.14)',
  backdropFilter: 'blur(6px)',
  '&:hover': { bgcolor: 'rgba(255,255,255,0.26)' },
  '&:focus-visible': { outline: `2px solid ${colors.white}`, outlineOffset: 2 },
} as const;

/**
 * Full-screen photo viewer shared by the website and the phone UI (Instagram-style).
 * Black backdrop, contained image, "3 / 12" counter + boutique name, prev/next buttons, ← → keys,
 * touch swipe (left/right; swipe down closes), Esc / ✕ to close. MUI Dialog provides `role="dialog"`,
 * `aria-modal`, the focus trap, focus return and the body scroll lock.
 */
export function PhotoViewer({ photos, index, onIndexChange, boutiqueName }: Props) {
  const count = photos.length;
  const open = index !== null && count > 0;
  const current = Math.min(Math.max(index ?? 0, 0), Math.max(count - 1, 0));
  const titleId = useId();
  const countId = useId();
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const close = () => onIndexChange(null);
  const go = (step: number) => onIndexChange((current + step + count) % count);

  const onKeyDown = (e: KeyboardEvent) => {
    if (count < 2) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = t ? { x: t.clientX, y: t.clientY } : null;
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    const t = e.changedTouches[0];
    touchStart.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > SWIPE_X && Math.abs(dx) > Math.abs(dy)) {
      if (count > 1) go(dx < 0 ? 1 : -1);
    } else if (dy > SWIPE_DOWN_CLOSE && dy > Math.abs(dx)) {
      close();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      onKeyDown={onKeyDown}
      fullScreen
      aria-labelledby={titleId}
      aria-describedby={countId}
      slotProps={{
        paper: { sx: { bgcolor: 'black', color: colors.white, backgroundImage: 'none', overflow: 'hidden' } },
        backdrop: { sx: { bgcolor: 'black' } },
      }}
    >
      {/* Top bar: name + counter · close (clear of the notch / status bar). */}
      <Box
        sx={{
          position: 'absolute',
          zIndex: 2,
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          pt: 'max(10px, env(safe-area-inset-top, 0px))',
          pr: 'max(10px, env(safe-area-inset-right, 0px))',
          pb: '10px',
          pl: 'max(18px, env(safe-area-inset-left, 0px))',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.65), rgba(0,0,0,0))',
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box
            component="h2"
            id={titleId}
            sx={{ m: 0, fontSize: { xs: 15, sm: 16 }, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {boutiqueName}
          </Box>
          <Box component="span" id={countId} aria-live="polite" sx={{ fontSize: 13, opacity: 0.8 }}>
            {current + 1} / {count}
          </Box>
        </Box>
        <IconButton aria-label="Close photos" onClick={close} sx={{ ...navButton, position: 'static', transform: 'none' }}>
          <Icon name="close" size={22} color={colors.white} />
        </IconButton>
      </Box>

      <Box
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        sx={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', touchAction: 'pan-y' }}
      >
        {open && (
          <Box
            key={current}
            component="img"
            className="fade"
            src={photos[current]}
            alt={`${boutiqueName} — photo ${current + 1} of ${count}`}
            draggable={false}
            sx={{ display: 'block', maxWidth: '100%', maxHeight: '100%', width: '100%', height: '100%', objectFit: 'contain', userSelect: 'none' }}
          />
        )}
        {count > 1 && (
          <>
            <IconButton
              aria-label="Previous photo"
              onClick={() => go(-1)}
              sx={{ ...navButton, left: 'max(12px, env(safe-area-inset-left, 0px))' }}
            >
              <Icon name="chevronLeft" size={24} color={colors.white} />
            </IconButton>
            <IconButton
              aria-label="Next photo"
              onClick={() => go(1)}
              sx={{ ...navButton, right: 'max(12px, env(safe-area-inset-right, 0px))' }}
            >
              <Icon name="chevronRight" size={24} color={colors.white} />
            </IconButton>
          </>
        )}
      </Box>
    </Dialog>
  );
}
