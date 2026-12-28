import { useState, type FormEvent } from 'react';
import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { LOGIN_COPY } from '../../../data/auth';
import { brand, colors, fonts } from '../../../theme/tokens';

type Props = {
  /** Saves the name; false when it couldn't be saved (the snackbar says why). */
  onSubmit: (name: string) => Promise<boolean>;
};

/** Step 3, first login only: "What should we call you?" (the tailor and boutique see this name). */
export function NameStep({ onSubmit }: Props) {
  const { showError } = useSnackbar();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (name.trim().length < 2) {
      showError(LOGIN_COPY.nameError);
      return;
    }
    setSaving(true);
    const ok = await onSubmit(name.trim());
    if (!ok) setSaving(false);
  };

  return (
    <Box component="form" onSubmit={submit} noValidate className="fade" sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <div>
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: colors.accent }}>ALMOST DONE</span>
        <h2 style={{ margin: '6px 0 0', fontFamily: fonts.heading, fontSize: 30, fontWeight: 700, color: brand.heading, lineHeight: 1.2 }}>
          {LOGIN_COPY.nameTitle}
        </h2>
        <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: colors.textMuted }}>{LOGIN_COPY.nameSub}</p>
      </div>
      <Box component="label" sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        <span style={{ fontSize: 13, color: colors.textMuted, fontWeight: 600 }}>Your name</span>
        <Box
          component="input"
          type="text"
          autoComplete="name"
          maxLength={80}
          placeholder="Priya Sharma"
          value={name}
          onChange={e => setName((e.target as HTMLInputElement).value)}
          autoFocus
          sx={{
            height: 56,
            borderRadius: '14px',
            border: `1.5px solid ${colors.borderStrong}`,
            background: colors.white,
            padding: '0 14px',
            fontSize: 17,
            fontWeight: 700,
            color: colors.text,
            transition: 'border-color .2s ease, box-shadow .2s ease',
            '&:focus': { outline: 'none', borderColor: colors.primary, boxShadow: '0 0 0 3px rgba(194,24,126,0.18)' },
          }}
        />
      </Box>
      <Button type="submit" size="xl" fullWidth shine disabled={saving} endIcon={saving ? undefined : 'chevronRight'}>
        {saving ? (
          <>
            <Icon name="loader" size={20} color={colors.white} className="spin" />
            Saving…
          </>
        ) : (
          'Continue'
        )}
      </Button>
    </Box>
  );
}
