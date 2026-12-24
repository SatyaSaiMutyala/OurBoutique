import { Box, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

type Props = { title?: ReactNode; subtitle?: ReactNode; action?: ReactNode; children: ReactNode; padded?: boolean };

export function SectionCard({ title, subtitle, action, children, padded = true }: Props) {
  return (
    <Paper sx={{ overflow: 'hidden', height: '100%' }}>
      {(title || action) && (
        <Stack direction="row" spacing={2} sx={{ px: 2.75, pt: 2.25, pb: 1.75, alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
          <Box sx={{ minWidth: 0 }}>
            {title && (
              <Typography variant="h6" sx={{ fontSize: 16.5 }}>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {action}
        </Stack>
      )}
      <Box sx={padded ? { p: 2.75 } : undefined}>{children}</Box>
    </Paper>
  );
}

/** Label/value row in detail cards. */
export function InfoRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <Stack direction="row" spacing={2} sx={{ py: 1.1, justifyContent: 'space-between', borderBottom: '1px dashed', borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
      <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography variant="body2" component="div" sx={{ fontWeight: 700, textAlign: 'right', minWidth: 0, overflowWrap: 'anywhere', color: 'text.primary' }}>
        {value}
      </Typography>
    </Stack>
  );
}
