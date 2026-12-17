import { Box } from '@mui/material';
import { Button } from '../../../components/common';
import { brand, colors, fonts } from '../../../theme/tokens';

/** Redesign banner background ("Received your outfit?"): the lavender promo gradient. */
export const PLUM_BANNER = brand.promoLavender;

type Props = {
  title: string;
  text: string;
  action: { label: string; to: string };
  className?: string;
};

/** Lavender call-to-action banner (serif title, plum pill). */
export function ActionBanner({ title, text, action, className = 'fu d3' }: Props) {
  return (
    <Box
      className={className}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 2,
        alignItems: 'center',
        p: { xs: '20px 18px', sm: '22px 24px' },
        borderRadius: '18px',
        background: PLUM_BANNER,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
        color: brand.heading,
      }}
    >
      <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
        <b style={{ fontSize: 21, fontFamily: fonts.heading }}>{title}</b>
        <div style={{ fontSize: 14.5, color: colors.textBody }}>{text}</div>
      </Box>
      <Button size="lg" to={action.to} endIcon="arrowRight" shine>
        {action.label}
      </Button>
    </Box>
  );
}
