import { Box } from '@mui/material';
import { colors } from '../../theme/tokens';

/** Shown while a page chunk loads (design spinner style). */
export function PageLoader() {
  return (
    <Box role="status" aria-label="Loading" sx={{ display: 'flex', justifyContent: 'center', py: 16, minHeight: '60vh' }}>
      <span
        className="spin"
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          border: `3px solid ${colors.border}`,
          borderTopColor: colors.primary,
          display: 'block',
        }}
      />
    </Box>
  );
}
