import { Box } from '@mui/material';
import { Button } from '../../../components/common';
import { colors } from '../../../theme/tokens';

/** Design's plum banner gradient ("Received your outfit?"). */
export const PLUM_BANNER = `linear-gradient(160deg,${colors.primaryBright} 0%,${colors.primaryDeep} 70%,${colors.wine} 100%)`;

type Props = {
  title: string;
  text: string;
  action: { label: string; to: string };
  className?: string;
};

/** Plum call-to-action banner with a pink button. */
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
        borderRadius: '22px',
        background: PLUM_BANNER,
        color: colors.white,
      }}
    >
      <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
        <b style={{ fontSize: 20 }}>{title}</b>
        <div style={{ fontSize: 14.5, opacity: 0.9 }}>{text}</div>
      </Box>
      <Button variant="pink" size="lg" to={action.to} endIcon="chevronRight" style={{ height: 52 }}>
        {action.label}
      </Button>
    </Box>
  );
}
