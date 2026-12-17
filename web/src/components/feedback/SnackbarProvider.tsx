import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { Box, Snackbar } from '@mui/material';
import { brand, colors } from '../../theme/tokens';
import { Icon, type IconName } from '../common/Icon';

import { SnackbarContext, type SnackbarApi, type SnackbarTone } from './snackbarContext';

const TONE: Record<SnackbarTone, { bg: string; icon: IconName; iconColor: string }> = {
  error: { bg: colors.accentDeep, icon: 'info', iconColor: colors.white },
  success: { bg: brand.heading, icon: 'check', iconColor: colors.successBright },
  info: { bg: brand.heading, icon: 'info', iconColor: brand.navPill },
};

type Message = { key: number; text: string; tone: SnackbarTone };

/** Single bottom-centre snackbar (same rule as the mobile apps: errors are never alerts). */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Message | null>(null);
  const [open, setOpen] = useState(false);
  const seq = useRef(0);

  const show = useCallback((text: string, tone: SnackbarTone = 'info') => {
    seq.current += 1;
    setCurrent({ key: seq.current, text, tone });
    setOpen(true);
  }, []);

  const api = useMemo<SnackbarApi>(
    () => ({ show, showError: t => show(t, 'error'), showSuccess: t => show(t, 'success'), showInfo: t => show(t, 'info') }),
    [show],
  );

  const tone = TONE[current?.tone ?? 'info'];

  return (
    <SnackbarContext.Provider value={api}>
      {children}
      <Snackbar
        key={current?.key}
        open={open}
        autoHideDuration={4000}
        onClose={(_, reason) => reason !== 'clickaway' && setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        // Clear the fixed bottom CTA bars used on phones.
        sx={{ bottom: { xs: 96, sm: 24 } }}
      >
        <Box
          role={current?.tone === 'error' ? 'alert' : 'status'}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            maxWidth: 520,
            px: 2.25,
            py: 1.5,
            borderRadius: '999px',
            bgcolor: tone.bg,
            color: colors.white,
            fontSize: 14.5,
            fontWeight: 600,
            boxShadow: '0 14px 34px rgba(110,10,94,0.28)',
          }}
        >
          <Icon name={tone.icon} size={18} color={tone.iconColor} />
          {current?.text}
        </Box>
      </Snackbar>
    </SnackbarContext.Provider>
  );
}
