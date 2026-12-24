import { InputAdornment, TextField } from '@mui/material';
import { useState } from 'react';
import { FormDialog } from '../../components/common';
import type { Boutique } from '../../types/models';
import { EMAIL_PATTERN, PHONE_PATTERN } from '../../utils/format';

export type BoutiqueFields = Pick<Boutique, 'name' | 'owner' | 'phone' | 'email' | 'area' | 'address' | 'since' | 'dressCommissionPct' | 'bank'>;

type Props = {
  open: boolean;
  initial: BoutiqueFields;
  isNew: boolean;
  takenPhones: string[];
  onSave: (f: BoutiqueFields) => void;
  onClose: () => void;
};

const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export function BoutiqueFormDialog({ open, initial, isNew, takenPhones, onSave, onClose }: Props) {
  const [f, setF] = useState(initial);
  const [tried, setTried] = useState(false);
  const errors: Record<string, string> = {
    name: f.name.trim().length < 3 ? 'Enter the boutique name' : '',
    owner: f.owner.trim().length < 2 ? 'Enter the owner’s name' : '',
    phone: !PHONE_PATTERN.test(f.phone) ? 'Enter a 10-digit mobile number' : takenPhones.includes(f.phone) ? 'Another boutique has this number' : '',
    email: f.email && !EMAIL_PATTERN.test(f.email) ? 'Enter a valid email or leave it empty' : '',
    area: f.area.trim() ? '' : 'Enter the area',
    address: f.address.trim().length < 5 ? 'Enter the shop address' : '',
    since: f.since < 1950 || f.since > 2026 ? 'Enter a year between 1950 and 2026' : '',
    pct: f.dressCommissionPct < 0 || f.dressCommissionPct > 50 ? 'Between 0 and 50%' : '',
    account: f.bank.account && !/^\d{9,18}$/.test(f.bank.account) ? '9–18 digits' : '',
    ifsc: f.bank.ifsc && !IFSC.test(f.bank.ifsc) ? 'Like HDFC0001234' : '',
  };
  const valid = !Object.values(errors).some(Boolean);
  const err = (k: string) => (tried ? errors[k] : '');
  const text = (k: 'name' | 'owner' | 'email' | 'area' | 'address') => ({
    value: f[k] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF(p => ({ ...p, [k]: e.target.value })),
    error: !!err(k),
    helperText: err(k),
  });

  return (
    <FormDialog
      open={open}
      title={isNew ? 'Add boutique' : 'Edit boutique'}
      submitLabel={isNew ? 'Add boutique' : 'Save'}
      onClose={onClose}
      onSubmit={() => {
        setTried(true);
        if (valid) onSave({ ...f, name: f.name.trim(), owner: f.owner.trim(), email: f.email?.trim() || undefined });
      }}
    >
      <TextField label="Boutique name" autoFocus {...text('name')} />
      <TextField label="Owner name" {...text('owner')} />
      <TextField
        label="Owner mobile"
        value={f.phone}
        onChange={e => setF(p => ({ ...p, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
        error={!!err('phone')}
        helperText={err('phone') || 'They log in to the partner app with an OTP on this number'}
      />
      <TextField label="Email (optional)" {...text('email')} />
      <TextField label="Area" {...text('area')} />
      <TextField label="Shop address" {...text('address')} />
      <TextField label="Running since (year)" value={f.since} onChange={e => setF(p => ({ ...p, since: Number(e.target.value.replace(/\D/g, '').slice(0, 4)) }))} error={!!err('since')} helperText={err('since')} />
      <TextField
        label="Commission on dresses"
        value={f.dressCommissionPct}
        onChange={e => setF(p => ({ ...p, dressCommissionPct: Number(e.target.value.replace(/\D/g, '').slice(0, 2)) }))}
        error={!!err('pct')}
        helperText={err('pct') || `Added on top of their dress prices: ₹600 → customers pay ₹${600 + Math.round((600 * f.dressCommissionPct) / 100)}`}
        slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
      />
      <TextField label="Bank name" value={f.bank.name} onChange={e => setF(p => ({ ...p, bank: { ...p.bank, name: e.target.value } }))} />
      <TextField label="Account number" value={f.bank.account} onChange={e => setF(p => ({ ...p, bank: { ...p.bank, account: e.target.value.replace(/\D/g, '') } }))} error={!!err('account')} helperText={err('account')} />
      <TextField label="IFSC" value={f.bank.ifsc} onChange={e => setF(p => ({ ...p, bank: { ...p.bank, ifsc: e.target.value.toUpperCase() } }))} error={!!err('ifsc')} helperText={err('ifsc')} />
    </FormDialog>
  );
}
