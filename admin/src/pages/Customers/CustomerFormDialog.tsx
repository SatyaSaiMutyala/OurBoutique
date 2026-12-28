import { TextField } from '@mui/material';
import { useState } from 'react';
import type { CustomerBody } from '../../api';
import { FormDialog } from '../../components/common';
import { EMAIL_PATTERN, PHONE_PATTERN } from '../../utils/format';

export type CustomerFields = CustomerBody;

type Props = {
  open: boolean;
  initial?: CustomerFields;
  /** A number the API said another customer already has. */
  takenPhone?: string;
  saving?: boolean;
  onSave: (fields: CustomerFields) => void;
  onClose: () => void;
};

export function CustomerFormDialog({ open, initial, takenPhone, saving = false, onSave, onClose }: Props) {
  const [f, setF] = useState<CustomerFields>(initial ?? { name: '', phone: '', email: '', area: '', city: 'Hyderabad' });
  const [tried, setTried] = useState(false);
  const errors = {
    name: f.name.trim().length < 2 ? 'Enter the customer’s name' : '',
    phone: !PHONE_PATTERN.test(f.phone) ? 'Enter a 10-digit mobile number' : takenPhone === f.phone ? 'Another customer has this number' : '',
    email: f.email && !EMAIL_PATTERN.test(f.email.trim()) ? 'Enter a valid email or leave it empty' : '',
    area: f.area.trim().length >= 2 ? '' : 'Enter the area',
    city: f.city.trim().length >= 2 ? '' : 'Enter the city',
  };
  const valid = !Object.values(errors).some(Boolean);
  const set = (k: keyof CustomerFields) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF(prev => ({ ...prev, [k]: k === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value }));
  const show = (k: keyof typeof errors) => (tried || (k === 'phone' && takenPhone === f.phone) ? errors[k] : '');

  return (
    <FormDialog
      open={open}
      title={initial ? 'Edit customer' : 'Add customer'}
      submitLabel={initial ? 'Save' : 'Add customer'}
      submitDisabled={saving}
      onClose={onClose}
      onSubmit={() => {
        setTried(true);
        if (valid) onSave({ name: f.name.trim(), phone: f.phone, email: f.email.trim(), area: f.area.trim(), city: f.city.trim() });
      }}
    >
      <TextField label="Full name" value={f.name} onChange={set('name')} error={!!show('name')} helperText={show('name')} autoFocus />
      <TextField label="Mobile number" value={f.phone} onChange={set('phone')} error={!!show('phone')} helperText={show('phone') || 'They log in with an OTP on this number'} inputMode="numeric" />
      <TextField label="Email (optional)" value={f.email} onChange={set('email')} error={!!show('email')} helperText={show('email')} />
      <TextField label="Area" value={f.area} onChange={set('area')} error={!!show('area')} helperText={show('area')} />
      <TextField label="City" value={f.city} onChange={set('city')} error={!!show('city')} helperText={show('city')} />
    </FormDialog>
  );
}
