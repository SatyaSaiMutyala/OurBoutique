import type { ReactNode } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';

type Props = {
  src: string;
  /** Position in the gallery (0-based). */
  index: number;
  total: number;
  boutiqueName: string;
  onOpen: (index: number) => void;
  className?: string;
  sx?: SxProps<Theme>;
  /** Overlay drawn over the photo (e.g. "+6"). Decorative: the button keeps its own label. */
  overlay?: ReactNode;
};

/** Reel-sized (9:16) gallery tile — a real button that opens the photo viewer at its index. */
export function PhotoTile({ src, index, total, boutiqueName, onOpen, className, sx, overlay }: Props) {
  return (
    <Box
      component="button"
      type="button"
      className={className}
      aria-label={`Open photo ${index + 1} of ${total}`}
      onClick={() => onOpen(index)}
      sx={[
        {
          position: 'relative',
          display: 'block',
          width: '100%',
          aspectRatio: '9 / 16',
          p: 0,
          border: 'none',
          borderRadius: 0,
          overflow: 'hidden',
          background: '#EEE3E8',
          cursor: 'zoom-in',
          WebkitTapHighlightColor: 'transparent',
          '&:focus-visible': { outline: '3px solid #8E1655', outlineOffset: -3 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box
        component="img"
        src={src}
        alt={`${boutiqueName} — photo ${index + 1}`}
        loading="lazy"
        sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
      />
      {overlay && (
        <Box
          component="span"
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(26,15,28,0.55)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 22,
          }}
        >
          {overlay}
        </Box>
      )}
    </Box>
  );
}
