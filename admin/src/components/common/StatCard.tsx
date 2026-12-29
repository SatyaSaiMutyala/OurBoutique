import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { Box, Paper, Skeleton, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { colors, shadows } from '../../theme';

type Props = {
  label: string;
  value: ReactNode;
  /** Short explanation under the number ("Paid online by customers"). */
  hint?: ReactNode;
  icon?: ReactNode;
  accent?: string;
  onClick?: () => void;
  /** Shimmer in place of the figure and hint while the number loads. */
  loading?: boolean;
};

export function StatCard({ label, value, hint, icon, accent = colors.plum, onClick, loading }: Props) {
  return (
    <Paper
      component={onClick ? 'button' : 'div'}
      onClick={onClick}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        p: 2.25,
        height: '100%',
        width: '100%',
        textAlign: 'left',
        font: 'inherit',
        color: 'inherit',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform .18s, box-shadow .18s',
        '&::after': {
          content: '""',
          position: 'absolute',
          width: 120,
          height: 120,
          right: -40,
          top: -40,
          borderRadius: '50%',
          background: alpha(accent, 0.07),
        },
        '&:hover': onClick ? { boxShadow: shadows.lift, transform: 'translateY(-2px)' } : undefined,
        '&:hover .stat-go': { opacity: 1, transform: 'translate(0,0)' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Box sx={{ width: 38, height: 38, borderRadius: 2.5, bgcolor: alpha(accent, 0.12), color: accent, display: 'grid', placeItems: 'center' }}>{icon}</Box>
        {onClick && (
          <ArrowOutwardRoundedIcon className="stat-go" fontSize="small" sx={{ color: accent, opacity: 0, transform: 'translate(-4px,4px)', transition: 'all .18s' }} />
        )}
      </Box>
      <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
        {label}
      </Typography>
      {loading ? (
        <Box role="status" aria-busy="true" aria-label={`${label}: loading`}>
          <Skeleton animation="wave" variant="text" width="55%" sx={{ fontSize: 26, mt: 0.25 }} />
          {hint !== undefined && <Skeleton animation="wave" variant="text" width="85%" sx={{ mt: 0.5 }} />}
        </Box>
      ) : (
        <Typography sx={{ fontSize: 26, fontWeight: 800, color: colors.heading, mt: 0.25, lineHeight: 1.2, letterSpacing: -0.3 }}>{value}</Typography>
      )}
      {hint && !loading && (
        <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.75, lineHeight: 1.45 }}>
          {hint}
        </Typography>
      )}
    </Paper>
  );
}
