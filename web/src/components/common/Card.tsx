import { Box, type BoxProps } from '@mui/material';
import { colors } from '../../theme/tokens';

/** White card: 1px #F1D9E4 border, 22px radius (design default). Accepts all Box/sx props. */
export function Card({ sx, ...rest }: BoxProps) {
  return (
    <Box
      sx={[
        { background: colors.white, border: `1px solid ${colors.border}`, borderRadius: '22px', color: colors.text },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}
