import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { Button, FormControlLabel, Grid, InputAdornment, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { ActiveChip, ConfirmDialog, DataTable, FormDialog, ListToolbar, PageHeader, SectionCard, type Column } from '../../components/common';
import { useAddCouponMutation, useDeleteCouponMutation, useListCouponsQuery, useSaveSettingsMutation, useUpdateCouponMutation } from '../../api';
import type { ApiFailure } from '../../api/baseQuery';
import { COUPON_LIMITS, type CouponBody, type CouponView } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { useAppSelector } from '../../store/hooks';
import { dateLabel, inr, isoDay } from '../../utils/format';

type Form = { original?: string; code: string; title: string; description: string; type: 'flat' | 'percent'; value: string; maxOff: string; minOrder: string; firstOrderOnly: boolean; validTill: string };

const toForm = (c?: CouponView): Form => ({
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
  const settings = useAppSelector(s => s.settings);
  const list = useListParams(['active']);
  const { params } = list;
  const coupons = useListCouponsQuery({ search: params.search, active: params.filters.active === 'yes' ? 'true' : params.filters.active === 'no' ? 'false' : undefined, page: params.page, limit: params.limit }, { refetchOnMountOrArgChange: true });
  const [addCoupon, adding] = useAddCouponMutation();
  const [updateCoupon, updating] = useUpdateCouponMutation();
  const [deleteCoupon] = useDeleteCouponMutation();
  const rows = coupons.data?.items ?? [];
  const [form, setForm] = useState<Form | null>(null);
  const [deleting, setDeleting] = useState<CouponView | null>(null);
  // A code the server said is taken (another coupon, or a customer's referral code).
  const [takenCode, setTakenCode] = useState('');
  // "Expired" is checked against the day the page opened.
  const [today] = useState(() => isoDay(new Date()));
  const [saveSettings, saving] = useSaveSettingsMutation();
  const savedRewards = { referralReward: String(settings.referralReward), scratchMin: String(settings.scratchMin), scratchMax: String(settings.scratchMax) };
  const [rewards, setRewards] = useState(savedRewards);
  // When the saved values arrive from the API (or change), show them.
  const [syncedRewards, setSyncedRewards] = useState(JSON.stringify(savedRewards));
  if (syncedRewards !== JSON.stringify(savedRewards)) {
    setSyncedRewards(JSON.stringify(savedRewards));
    setRewards(savedRewards);
  }
  const rewardsDirty = JSON.stringify(rewards) !== JSON.stringify(savedRewards);

  const codeTaken = !!form && !form.original && (form.code === takenCode || rows.some(c => c.code === form.code));
  const v = Number(form?.value);
  const formError = !form
    ? ''
    : !COUPON_LIMITS.code.test(form.code)
      ? 'Code: 4–15 capital letters or digits'
      : codeTaken
        ? 'This code already exists'
        : form.title.trim().length < 3
          ? 'Enter a short title'
          : !v || (form.type === 'percent' && v > COUPON_LIMITS.percentMax) || (form.type === 'flat' && v > COUPON_LIMITS.flatMax)
            ? form.type === 'percent' ? 'Percent between 1 and 90' : `Enter the ₹ off (at most ₹${COUPON_LIMITS.flatMax.toLocaleString('en-IN')})`
            : '';
  const save = async () => {
    if (!form) return;
    const body: CouponBody = {
      code: form.code,
      title: form.title.trim(),
      description: form.description.trim(),
      flat: form.type === 'flat' ? v : null,
      percent: form.type === 'percent' ? v : null,
      maxOff: form.type === 'percent' && form.maxOff ? Number(form.maxOff) : null,
      minOrder: form.minOrder ? Number(form.minOrder) : null,
      firstOrderOnly: form.firstOrderOnly,
      validTill: form.validTill || null,
    };
    try {
      if (form.original) {
        const { code: _code, ...patch } = body;
        await updateCoupon({ code: form.original, ...patch }).unwrap();
      } else await addCoupon(body).unwrap();
      setForm(null);
    } catch (e) {
      const code = (e as ApiFailure).code;
      if (code === 'coupon_exists' || code === 'coupon_is_referral') setTakenCode(form.code);
    }
  };
  const r = { a: Number(rewards.referralReward), min: Number(rewards.scratchMin), max: Number(rewards.scratchMax) };
  const rewardsError = r.min > r.max ? 'Scratch card minimum can’t be more than the maximum' : '';

  const columns: Column<CouponView>[] = [
    { key: 'code', label: 'Code', render: c => <b>{c.code}</b> },
    { key: 'offer', label: 'Offer', render: c => <div><Typography variant="body2" sx={{ fontWeight: 700 }}>{c.title}</Typography><Typography variant="caption" color="text.secondary">{c.description}</Typography></div> },
    { key: 'rules', label: 'Rules', render: c => [c.minOrder ? `Min ${inr(c.minOrder)}` : '', c.maxOff ? `Max ${inr(c.maxOff)} off` : '', c.firstOrderOnly ? 'First order only' : '', c.validTill ? `Till ${dateLabel(c.validTill)}` : ''].filter(Boolean).join(' · ') || '–' },
    { key: 'uses', label: 'Used', align: 'right', render: c => c.uses },
    { key: 'status', label: 'Status', render: c => <ActiveChip active={c.active && (!c.validTill || c.validTill >= today)} off={c.validTill && c.validTill < today ? 'Expired' : 'Off'} /> },
    {
      key: 'on',
      label: 'On',
      align: 'right',
      render: c => <Switch checked={c.active} disabled={updating.isLoading} onClick={e => e.stopPropagation()} onChange={() => void updateCoupon({ code: c.code, active: !c.active }).unwrap().catch(() => undefined)} slotProps={{ input: { 'aria-label': `${c.code} on` } }} />,
    },
  ];

  return (
    <>
      <PageHeader title="Offers & rewards" subtitle="Coupon codes customers apply while booking, and the referral and scratch-card rewards." actions={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setTakenCode(''); setForm(toForm()); }}>Add coupon</Button>} />
      <Stack spacing={3}>
        <div>
          <ListToolbar {...list} total={coupons.data?.meta.total ?? 0} noun="coupons" searchPlaceholder="Search code or offer…" filters={[{ name: 'active', label: 'Status', options: [{ value: 'yes', label: 'On' }, { value: 'no', label: 'Off' }] }]} />
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={c => c.code}
            total={coupons.data?.meta.total ?? 0}
            page={params.page}
            limit={params.limit}
            onPage={page => list.set({ page })}
            onLimit={limit => list.set({ limit })}
            onRowClick={c => { setTakenCode(''); setForm(toForm(c)); }}
            empty={list.active ? 'No coupons match.' : 'No coupons yet. Add the first one.'}
            loading={coupons.isFetching && !coupons.currentData}
          />
        </div>
        <SectionCard
          title="Rewards"
          subtitle="Coupons and rewards are paid by us — they never reduce the boutique’s earning."
          action={
            <Button
              variant="contained"
              disabled={!!rewardsError || !rewardsDirty}
              loading={saving.isLoading}
              onClick={() => void saveSettings({ referralReward: r.a, scratchMin: r.min, scratchMax: r.max })}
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
        submitDisabled={!!formError || adding.isLoading || updating.isLoading}
        onClose={() => setForm(null)}
        onSubmit={() => void save()}
      >
        {form && (
          <>
            <TextField label="Code" value={form.code} disabled={!!form.original} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase().replace(/\s/g, '') })} helperText={form.original ? 'A code can’t change · add a new coupon instead' : ' '} autoFocus />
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
            {form.original && <Button color="error" sx={{ alignSelf: 'flex-start' }} onClick={() => { setDeleting(rows.find(c => c.code === form.original) ?? null); setForm(null); }}>Delete coupon</Button>}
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
        onConfirm={() => { if (deleting) void deleteCoupon({ code: deleting.code }).unwrap().catch(() => undefined); }}
      />
    </>
  );
}
