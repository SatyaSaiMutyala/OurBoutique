import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { Box, Chip, IconButton, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCanEditHere } from '../../access/access';
import { colors } from '../../theme';

type Props = {
  title: ReactNode;
  /** One plain sentence: what this page is for. */
  subtitle?: ReactNode;
  /** The page's buttons that change things: hidden from an admin with View only on this page. */
  actions?: ReactNode;
  /** Shows a back arrow to this path. */
  backTo?: string;
};

export function PageHeader({ title, subtitle, actions, backTo }: Props) {
  const navigate = useNavigate();
  const canEdit = useCanEditHere();
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, alignItems: { sm: 'flex-end' }, justifyContent: 'space-between' }}>
      <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center', minWidth: 0 }}>
        {backTo && (
          <IconButton
            aria-label="Back"
            onClick={() => navigate(backTo)}
            sx={{ bgcolor: colors.white, border: `1px solid ${colors.border}`, boxShadow: '0 2px 8px rgba(59,10,54,.06)', '&:hover': { bgcolor: colors.tint } }}
          >
            <ArrowBackRoundedIcon sx={{ color: colors.plum }} />
          </IconButton>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" component="h1">
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontSize: 14.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      </Stack>
      {canEdit
        ? actions && <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>{actions}</Stack>
        : <Chip label="View only" sx={{ fontWeight: 700, bgcolor: colors.greyBg, color: colors.muted, alignSelf: { xs: 'flex-start', sm: 'auto' } }} />}
    </Stack>
  );
}
