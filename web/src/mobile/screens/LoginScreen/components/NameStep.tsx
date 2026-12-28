import { useId, useState, type FormEvent } from 'react';
import { useSnackbar } from '../../../../components/feedback';
import { LOGIN_COPY } from '../../../../data/auth';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { fieldLabel } from './authStyles';
import { AuthLayout } from './AuthLayout';

type Props = {
  /** Saves the name; false when it couldn't be saved (the snackbar says why). */
  onSubmit: (name: string) => Promise<boolean>;
};

/** Step 3, first login only: "What should we call you?". */
export function NameStep({ onSubmit }: Props) {
  const id = useId();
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
    <AuthLayout title={LOGIN_COPY.nameTitle} subtitle={LOGIN_COPY.nameSub}>
      <form onSubmit={e => void submit(e)} noValidate style={{ marginTop: 22 }}>
        <div className="fu d1">
          <label htmlFor={id} style={fieldLabel}>
            Your name
          </label>
          <input
            id={id}
            type="text"
            autoComplete="name"
            autoFocus
            maxLength={80}
            placeholder="Priya Sharma"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              height: 56,
              padding: '0 16px',
              borderRadius: 16,
              border: `1.5px solid ${app.brand.plum}`,
              boxShadow: `0 0 0 4px ${app.brand.chipTile}`,
              background: '#fff',
              fontFamily: app.fonts.sans,
              fontSize: 17,
              fontWeight: 600,
              color: app.brand.text,
              outline: 'none',
            }}
          />
        </div>
        <div className="fu d2" style={{ marginTop: 24 }}>
          <PillButton type="submit" size="lg" icon="check" fullWidth disabled={saving}>
            {saving ? 'Saving…' : 'Continue'}
          </PillButton>
        </div>
      </form>
    </AuthLayout>
  );
}
