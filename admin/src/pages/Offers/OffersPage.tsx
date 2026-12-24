import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { Button, FormControlLabel, Grid, InputAdornment, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { ActiveChip, ConfirmDialog, DataTable, FormDialog, ListToolbar, PageHeader, SectionCard, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { removeCoupon, saveCoupon, toggleCoupon } from '../../store/slices/offers';
import { saveSettings } from '../../store/slices/settings';
import { notify } from '../../store/slices/ui';
import type { Coupon } from '../../types/models';
import { DEMO_TODAY, dateLabel, inr } from '../../utils/format';

type Form = { original?: string; code: string; title: string; description: string; type: 'flat' | 'percent'; value: string; maxOff: string; minOrder: string; firstOrderOnly: boolean; validTill: string };

const toForm = (c?: Coupon): Form => ({
  original: c?.code,
  code: c?.code ?? '',
  title: c?.title ?? '',
  description: c?.description ?? '',
  type: c?.percent ? 'percent' : 'flat',
  value: String(c?.percent ?? c?.flat ?? ''),
  maxOff: c?.maxOff ? String(c.maxOff) : '',
  minOrder: c?.minOrder ? String(c.minOrder) : '',
  firstOrderOnly: c?.firstOrderOnly ?? false,
  validTill: c?.validTill ?? '',
});
const num = (v: string) => v.replace(/\D/g, '').slice(0, 5);

export default function OffersPage() {
  const dispatch = useAppDispatch();
  const coupons = useAppSelector(s => s.offers);
  const settings = useAppSelector(s => s.settings);
  const [form, setForm] = useState<Form | null>(null);
  const [deleting, setDeleting] = useState<Coupon | null>(null);
  const [rewards, setRewards] = useState({ referralReward: String(settings.referralReward), scratchMin: String(settings.scratchMin), scratchMax: String(settings.scratchMax) });
  const list = useList(coupons, { search: c => [c.code, c.title, c.description], filters: { active: (c, v) => (v === 'yes' ? c.active : !c.active) } }, ['active']);

  const codeTaken = !!form && coupons.some(c => c.code === form.code && c.code !== form.original);
  const v = Number(form?.value);
  const formError = !form
    ? ''
    : !/^[A-Z0-9]{4,15}$/.test(form.code)
      ? 'Code: 4–15 capital letters or digits'
      : codeTaken
        ? 'This code already exists'
        : form.title.trim().length < 3
          ? 'Enter a short title'
          : !v || (form.type === 'percent' && v > 90)
            ? form.type === 'percent' ? 'Percent between 1 and 90' : 'Enter the ₹ off'
            : '';
  const r = { a: Number(rewards.referralReward), min: Number(rewards.scratchMin), max: Number(rewards.scratchMax) };
  const rewardsError = r.min > r.max ? 'Scratch card minimum can’t be more than the maximum' : '';

  const columns: Column<Coupon>[] = [
    { key: 'code', label: 'Code', render: c => <b>{c.code}</b> },
    { key: 'offer', label: 'Offer', render: c => <div><Typography variant="body2" sx={{ fontWeight: 700 }}>{c.title}</Typography><Typography variant="caption" color="text.secondary">{c.description}</Typography></div> },
    { key: 'rules', label: 'Rules', render: c => [c.minOrder ? `Min ${inr(c.minOrder)}` : '', c.maxOff ? `Max ${inr(c.maxOff)} off` : '', c.firstOrderOnly ? 'First order only' : '', c.validTill ? `Till ${dateLabel(c.validTill)}` : ''].filter(Boolean).join(' · ') || '–' },
    { key: 'uses', label: 'Used', align: 'right', render: c => c.uses },
    { key: 'status', label: 'Status', render: c => <ActiveChip active={c.active && (!c.validTill || c.validTill >= DEMO_TODAY)} off={c.validTill && c.validTill < DEMO_TODAY ? 'Expired' : 'Off'} /> },
    {
      key: 'on',
      label: 'On',
      align: 'right',
      render: c => <Switch checked={c.active} onClick={e => e.stopPropagation()} onChange={() => { dispatch(toggleCoupon(c.code)); dispatch(notify({ message: c.active ? `Coupon ${c.code} turned off · customers can’t use it now` : `Coupon ${c.code} turned on · customers can use it now`, severity: c.active ? 'info' : 'success' })); }} slotProps={{ input: { 'aria-label': `${c.code} on` } }} />,
    },
  ];

  return (
    <>
      <PageHeader title="Offers & rewards" subtitle="Coupon codes customers apply while booking, and the referral and scratch-card rewards." actions={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setForm(toForm())}>Add coupon</Button>} />
      <Stack spacing={3}>
        <div>
          <ListToolbar {...list} noun="coupons" searchPlaceholder="Search code or offer…" filters={[{ name: 'active', label: 'Status', options: [{ value: 'yes', label: 'On' }, { value: 'no', label: 'Off' }] }]} />
          <DataTable columns={columns} rows={list.rows} rowKey={c => c.code} total={list.total} page={list.params.page} limit={list.params.limit} onPage={page => list.set({ page })} onLimit={limit => list.set({ limit })} onRowClick={c => setForm(toForm(c))} />
        </div>
        <SectionCard
          title="Rewards"
          subtitle="Coupons and rewards are paid by us — they never reduce the boutique’s earning."
          action={
            <Button
              variant="contained"
              disabled={!!rewardsError}
              onClick={() => { dispatch(saveSettings({ referralReward: r.a, scratchMin: r.min, scratchMax: r.max })); dispatch(notify({ message: 'Rewards saved · new referrals and scratch cards use them' })); }}
            >
              Save rewards
            </Button>
          }
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField fullWidth label="Referral reward (each side)" value={rewards.referralReward} onChange={e => setRewards(x => ({ ...x, referralReward: num(e.target.value) }))} helperText="The friend gets this off their first order; the customer gets it after that order is delivered" slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }} />
            </Grid>
            <Grid size={{ xs: 6, md: 4 }}>
              <TextField fullWidth label="Scratch card — lowest" value={rewards.scratchMin} onChange={e => setRewards(x => ({ ...x, scratchMin: num(e.target.value) }))} helperText="Given after a delivered order is rated" slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }} />
            </Grid>
            <Grid size={{ xs: 6, md: 4 }}>
              <TextField fullWidth label="Scratch card — highest" value={rewards.scratchMax} onChange={e => setRewards(x => ({ ...x, scratchMax: num(e.target.value) }))} error={!!rewardsError} helperText={rewardsError || ' '} slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }} />
            </Grid>
          </Grid>
        </SectionCard>
      </Stack>

      <FormDialog
        open={!!form}
        title={form?.original ? `Edit ${form.original}` : 'Add coupon'}
        submitLabel="Save coupon"
        submitDisabled={!!formError}
        onClose={() => setForm(null)}
        onSubmit={() => {
          if (!form) return;
          const existing = coupons.find(c => c.code === form.original);
          dispatch(
            saveCoupon({
              original: form.original,
              coupon: {
                code: form.code,
                title: form.title.trim(),
                description: form.description.trim(),
                flat: form.type === 'flat' ? v : undefined,
                percent: form.type === 'percent' ? v : undefined,
                maxOff: form.type === 'percent' && form.maxOff ? Number(form.maxOff) : undefined,
                minOrder: form.minOrder ? Number(form.minOrder) : undefined,
                firstOrderOnly: form.firstOrderOnly,
                validTill: form.validTill || undefined,
                active: existing?.active ?? true,
                uses: existing?.uses ?? 0,
              },
            }),
          );
          dispatch(notify({ message: `Coupon ${form.code} saved` }));
          setForm(null);
        }}
      >
        {form && (
          <>
            <TextField label="Code" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase().replace(/\s/g, '') })} autoFocus />
            <TextField label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} helperText="e.g. ₹100 off" />
            <TextField label="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField select label="Discount" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Form['type'] })} sx={{ minWidth: 150 }}>
                <MenuItem value="flat">Flat ₹ off</MenuItem>
                <MenuItem value="percent">% off</MenuItem>
              </TextField>
              <TextField label={form.type === 'flat' ? '₹ off' : '% off'} value={form.value} onChange={e => setForm({ ...form, value: num(e.target.value) })} fullWidth />
            </Stack>
            {form.type === 'percent' && <TextField label="Maximum ₹ off (optional)" value={form.maxOff} onChange={e => setForm({ ...form, maxOff: num(e.target.value) })} />}
            <TextField label="Minimum stitching amount (optional)" value={form.minOrder} onChange={e => setForm({ ...form, minOrder: num(e.target.value) })} />
            <TextField type="date" label="Valid till (optional)" value={form.validTill} onChange={e => setForm({ ...form, validTill: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
            <FormControlLabel control={<Switch checked={form.firstOrderOnly} onChange={(_, on) => setForm({ ...form, firstOrderOnly: on })} />} label="Only for a customer’s first order" />
            {formError && <Typography variant="body2" color="error">{formError}</Typography>}
            {form.original && <Button color="error" sx={{ alignSelf: 'flex-start' }} onClick={() => { setDeleting(coupons.find(c => c.code === form.original) ?? null); setForm(null); }}>Delete coupon</Button>}
          </>
        )}
      </FormDialog>
      <ConfirmDialog
        open={!!deleting}
        title={deleting ? `Delete ${deleting.code}?` : ''}
        message="Customers can’t use it any more. To pause it, switch it off instead."
        confirmLabel="Delete"
        danger
        onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { dispatch(removeCoupon(deleting.code)); dispatch(notify({ message: `Coupon ${deleting.code} deleted`, severity: 'info' })); } }}
      />
    </>
  );
}
