import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { Box, Button, Chip, FormControlLabel, Grid, InputAdornment, Paper, Stack, Switch, TextField, Typography } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { HelpNote, PageHeader, SectionCard } from '../../components/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { saveSettings } from '../../store/slices/settings';
import { notify } from '../../store/slices/ui';
import { colors } from '../../theme';
import type { Settings } from '../../types/models';
import { inr } from '../../utils/format';

type NumKey = 'commissionPct' | 'advancePct' | 'homeVisitFee' | 'freeVisitFrom' | 'fastrackFee' | 'designChangeFrom' | 'withdrawalsPerWeek' | 'defaultDressCommissionPct' | 'serviceRadiusKm';
type BoolKey = 'cashOnDelivery' | 'vendorSelfSignup' | 'dressApproval';

const LIMITS: Record<NumKey, [number, number]> = {
  commissionPct: [0, 50],
  advancePct: [10, 100],
  homeVisitFee: [0, 1000],
  freeVisitFrom: [0, 100000],
  fastrackFee: [0, 5000],
  designChangeFrom: [0, 5000],
  withdrawalsPerWeek: [1, 7],
  defaultDressCommissionPct: [0, 50],
  serviceRadiusKm: [1, 50],
};
const SLOT = /^(1[0-2]|[1-9]):[0-5]\d (AM|PM)$/;

function Row({ title, help, control }: { title: string; help: ReactNode; control: ReactNode }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ py: 1.75, borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 }, alignItems: { sm: 'center' } }}>
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        <Typography variant="body2" color="text.secondary">{help}</Typography>
      </Box>
      <Box sx={{ width: { sm: 200 }, flexShrink: 0 }}>{control}</Box>
    </Stack>
  );
}

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const saved = useAppSelector(s => s.settings);
  const [draft, setDraft] = useState<Settings>(saved);
  const [slot, setSlot] = useState('');
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const errors = (Object.keys(LIMITS) as NumKey[]).filter(k => draft[k] < LIMITS[k][0] || draft[k] > LIMITS[k][1]);
  const err = (k: NumKey) => (errors.includes(k) ? `${LIMITS[k][0]}–${LIMITS[k][1]}` : '');

  const num = (k: NumKey, unit: '%' | '₹' | 'km' | 'times') => (
    <TextField
      fullWidth
      value={draft[k]}
      onChange={e => setDraft(d => ({ ...d, [k]: Number(e.target.value.replace(/\D/g, '').slice(0, 6)) }))}
      error={!!err(k)}
      helperText={err(k) || ' '}
      slotProps={{
        input: unit === '₹' ? { startAdornment: <InputAdornment position="start">₹</InputAdornment> } : { endAdornment: <InputAdornment position="end">{unit === 'times' ? 'a week' : unit}</InputAdornment> },
        htmlInput: { 'aria-label': k },
      }}
    />
  );
  const bool = (k: BoolKey) => (
    <FormControlLabel control={<Switch checked={draft[k]} onChange={(_, on) => setDraft(d => ({ ...d, [k]: on }))} slotProps={{ input: { 'aria-label': k } }} />} label={draft[k] ? 'On' : 'Off'} />
  );

  const example = 1500;
  const advance = Math.round((example * draft.advancePct) / 100);

  const addSlot = () => {
    const t = slot.trim().toUpperCase().replace(/^(\d):/, '$1:');
    if (!SLOT.test(t) || draft.visitSlots.includes(t)) return;
    setDraft(d => ({ ...d, visitSlots: [...d.visitSlots, t] }));
    setSlot('');
  };

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="The rules of the whole platform. Changes apply to the customer app, website and partner app."
        actions={
          <>
            <Button color="inherit" disabled={!dirty} onClick={() => setDraft(saved)}>Undo changes</Button>
            <Button variant="contained" disabled={!dirty || errors.length > 0 || draft.visitSlots.length === 0} onClick={() => { dispatch(saveSettings(draft)); dispatch(notify({ message: 'Settings saved · apps use them from the next order' })); }}>Save settings</Button>
          </>
        }
      />
      <HelpNote>Changes apply to new orders. Orders already booked keep the prices and split they were booked with.</HelpNote>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Stack spacing={2.5}>
            <SectionCard title="Payments & commission">
              <Row title="Advance after measurements" help="Share of the bill the customer pays once the tailor has measured. The rest is paid at delivery." control={num('advancePct', '%')} />
              <Row title="Cash at delivery" help="Let customers pay the balance in cash to the boutique or delivery partner." control={bool('cashOnDelivery')} />
              <Row title="Tailoring commission" help="Our cut of every tailoring order. The boutique’s wallet gets the rest." control={num('commissionPct', '%')} />
              <Row title="Dress commission for new boutiques" help="Added on top of a new boutique’s dress prices. Change it per boutique in its page." control={num('defaultDressCommissionPct', '%')} />
            </SectionCard>
            <SectionCard title="Fees customers see">
              <Row title="Home visit / measurement" help="Charged once per booking." control={num('homeVisitFee', '₹')} />
              <Row title="Free home visit from" help="The visit is free (we pay it) when stitching is this much or more." control={num('freeVisitFrom', '₹')} />
              <Row title="Express delivery (24 hrs)" help="Extra when the customer chooses Fastrack." control={num('fastrackFee', '₹')} />
              <Row title="Design modification (from)" help="Shown as “₹… onwards”; the tailor quotes the exact amount at the visit." control={num('designChangeFrom', '₹')} />
            </SectionCard>
            <SectionCard title="Boutiques">
              <Row title="Boutiques can sign up themselves" help="On: new boutiques sign up in the partner app and wait for your approval. Off: only you can add boutiques." control={bool('vendorSelfSignup')} />
              <Row title="New dresses need approval" help="On: a dress a boutique adds waits in Dresses until you approve it. Off: it goes live straight away." control={bool('dressApproval')} />
              <Row title="Withdrawals per week" help="How many times a boutique can move its wallet to the bank in a week." control={num('withdrawalsPerWeek', 'times')} />
              <Row title="Service area" help="Customers see boutiques within this distance." control={num('serviceRadiusKm', 'km')} />
            </SectionCard>
            <SectionCard title="Home visit time slots" subtitle="Customers pick one of these when booking.">
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {draft.visitSlots.map(t => <Chip key={t} label={t} onDelete={() => setDraft(d => ({ ...d, visitSlots: d.visitSlots.filter(x => x !== t) }))} />)}
              </Stack>
              <Stack direction="row" spacing={1}>
                <TextField label="Add a slot" placeholder="5:00 PM" value={slot} onChange={e => setSlot(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSlot(); } }} helperText="Like 5:00 PM" />
                <Button startIcon={<AddRoundedIcon />} onClick={addSlot} disabled={!SLOT.test(slot.trim().toUpperCase())}>Add</Button>
              </Stack>
            </SectionCard>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper sx={{ p: 2.5, position: { lg: 'sticky' }, top: 88, bgcolor: colors.tint }}>
            <Typography variant="h6" sx={{ mb: 1.5 }}>Example with these settings</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>Tailoring order of {inr(example)}</Typography>
            {[
              ['Booking', 'Free'],
              [`After measurements (${draft.advancePct}%)`, inr(advance)],
              [`At delivery${draft.cashOnDelivery ? ' (online or cash)' : ' (online)'}`, inr(example - advance)],
              [`Our commission (${draft.commissionPct}%)`, inr(Math.round((example * draft.commissionPct) / 100))],
              ['Boutique’s wallet gets', inr(example - Math.round((example * draft.commissionPct) / 100))],
            ].map(([l, v]) => (
              <Stack key={l} direction="row" sx={{ justifyContent: 'space-between', py: 0.5 }}>
                <Typography variant="body2" color="text.secondary">{l}</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{v}</Typography>
              </Stack>
            ))}
            <Typography variant="body2" sx={{ fontWeight: 700, mt: 2, mb: 1 }}>Dress the boutique prices at ₹600</Typography>
            {[
              [`Customer pays (+${draft.defaultDressCommissionPct}%)`, inr(600 + Math.round((600 * draft.defaultDressCommissionPct) / 100))],
              ['Boutique gets', '₹600'],
            ].map(([l, v]) => (
              <Stack key={l} direction="row" sx={{ justifyContent: 'space-between', py: 0.5 }}>
                <Typography variant="body2" color="text.secondary">{l}</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{v}</Typography>
              </Stack>
            ))}
            {dirty && <Typography variant="caption" color="secondary" component="div" sx={{ mt: 2, fontWeight: 700 }}>You have unsaved changes.</Typography>}
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
