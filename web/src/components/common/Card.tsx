import { Box, type BoxProps } from '@mui/material';
import { brand, colors } from '../../theme/tokens';

type CardProps = BoxProps & {
  /** Lavender tint (redesign cards) instead of white. */
  tint?: boolean;
};

/** Redesign card: white (or lavender) · 1px brand card border · 18px radius · very light plum shadow. Accepts all Box/sx props. */
export function Card({ sx, tint, ...rest }: CardProps) {
  return (
    <Box
      sx={[
        {
          background: tint ? brand.lavenderCard : colors.white,
          border: `1px solid ${brand.cardBorder}`,
          borderRadius: '18px',
          boxShadow: brand.cardShadow,
          color: colors.text,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}
