import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { FormEvent, ReactNode } from 'react';
import { useCanEditHere } from '../../access/access';

type ConfirmProps = {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  /** Extra fields (e.g. a reason). */
  children?: ReactNode;
  confirmDisabled?: boolean;
};

/** Phones: dialogs slide up from the bottom as a sheet (forms go full screen). */
const usePhone = () => useMediaQuery(useTheme().breakpoints.down('sm'));
const SHEET = { '& .MuiDialog-container': { alignItems: 'flex-end' }, '& .MuiDialog-paper': { m: 0, width: '100%', maxWidth: '100%', borderRadius: '22px 22px 0 0' } };

export function ConfirmDialog({ open, title, message, confirmLabel, danger, onConfirm, onClose, children, confirmDisabled }: ConfirmProps) {
  const phone = usePhone();
  // View only on this page: the dialog still shows, its button doesn't change anything.
  const canEdit = useCanEditHere();
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" sx={phone ? SHEET : undefined}>
      <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText component="div">{message}</DialogContentText>
        {children && <Stack spacing={2} sx={{ mt: 2 }}>{children}</Stack>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color={danger ? 'error' : 'primary'}
          disabled={confirmDisabled || !canEdit}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {canEdit ? confirmLabel : 'View only'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

type FormProps = {
  open: boolean;
  title: string;
  submitLabel: string;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
  submitDisabled?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md';
};

/** A form in a dialog. `onSubmit` runs on the button and on Enter; close it from `onSubmit` when valid. */
export function FormDialog({ open, title, submitLabel, onSubmit, onClose, children, submitDisabled, maxWidth = 'sm' }: FormProps) {
  const canEdit = useCanEditHere();
  const blocked = submitDisabled || !canEdit;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!blocked) onSubmit();
  };
  const phone = usePhone();
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={maxWidth} fullScreen={phone} slotProps={{ paper: { sx: phone ? { borderRadius: 0 } : undefined } }}>
      <form onSubmit={submit} noValidate style={phone ? { display: 'flex', flexDirection: 'column', height: '100%' } : undefined}>
        <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
        <DialogContent sx={phone ? { flex: 1 } : undefined}>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {children}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={blocked}>
            {canEdit ? submitLabel : 'View only'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
