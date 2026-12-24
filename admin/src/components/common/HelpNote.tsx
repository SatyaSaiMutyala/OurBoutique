import LightbulbRoundedIcon from '@mui/icons-material/LightbulbRounded';
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { colors, gradients } from '../../theme';

/** A short plain-language note on what a page or setting does. */
export function HelpNote({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, p: 1.75, pr: 2.25, mb: 3, borderRadius: 4, background: gradients.note, border: `1px solid ${colors.border}` }}>
      <Box sx={{ width: 30, height: 30, borderRadius: 2, bgcolor: colors.white, display: 'grid', placeItems: 'center', flexShrink: 0, boxShadow: '0 2px 6px rgba(110,10,94,.10)' }}>
        <LightbulbRoundedIcon sx={{ fontSize: 18, color: colors.magenta }} />
      </Box>
      <Typography variant="body2" sx={{ color: colors.heading, lineHeight: 1.6, pt: 0.4 }}>
        {children}
      </Typography>
    </Box>
  );
}
