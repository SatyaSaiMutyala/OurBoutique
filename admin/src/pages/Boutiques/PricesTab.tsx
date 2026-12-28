import { Box, Button, Chip, Grid, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpNote, SectionCard, Thumb } from '../../components/common';
import { useSaveBoutiquePricesMutation, type ApiBoutique, type PricesPatch } from '../../api';
import { useAppSelector } from '../../store/hooks';
import { colors } from '../../theme';
import { inr } from '../../utils/format';

const digits = (v: string) => v.replace(/\D/g, '').slice(0, 6);

/**
 * The boutique's "Pricing Details" (same layout as the partner app): starting price per service / sub-service,
 * extra charge per design level, and the platform's additional services. The admin can change any of them.
 */
export function PricesTab({ boutique }: { boutique: ApiBoutique }) {
  const [savePrices, saving] = useSaveBoutiquePricesMutation();
  const services = useAppSelector(s => s.services);
  const settings = useAppSelector(s => s.settings);
  const card = boutique.rateCard;

  const initial = useMemo(
    () => ({
      prices: Object.fromEntries(Object.entries(card.prices).map(([k, v]) => [k, String(v)])),
      designs: Object.fromEntries(
        Object.entries(card.designCharges).flatMap(([sid, levels]) => Object.entries(levels).map(([lid, v]) => [`${sid}:${lid}`, String(v)])),
      ),
    }),
    [card],
  );
  const [draft, setDraft] = useState(initial);
  // A save brings a new card from the API: start again from it.
  const [base, setBase] = useState(initial);
  if (base !== initial) {
    setBase(initial);
    setDraft(initial);
  }
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);

  /** Only what changed goes to the API (an emptied price takes the item off the menu). */
  const save = () => {
    const patch: Required<PricesPatch> = { prices: {}, designCharges: {} };
    for (const s of services.filter(x => x.active)) {
      const items = s.subServices.length ? s.subServices : [{ id: s.id, name: s.name }];
      for (const it of items) {
        const v = draft.prices[it.id];
        const next = v && Number(v) > 0 ? Number(v) : null;
        if ((card.prices[it.id] ?? null) !== next) patch.prices[it.id] = next;
      }
      for (const l of s.designLevels.filter(x => x.kind === 'extra')) {
        const v = Number(draft.designs[`${s.id}:${l.id}`] || 0);
        if ((card.designCharges[s.id]?.[l.id] ?? 0) !== v) (patch.designCharges[s.id] ??= {})[l.id] = v;
      }
    }
    void savePrices({ id: boutique.id, ...patch });
  };

  return (
    <Stack spacing={2.5}>
      <HelpNote>
        The boutique sets these in the partner app (Store → Services & prices). Customers see “starting from” prices; the final bill is fixed at the home visit.
        Leave a price empty to stop offering that item. Services and design levels themselves are managed in <Link to="/services">Services &amp; designs</Link>.
      </HelpNote>

      <SectionCard title="Stitching prices" subtitle="Minimum (starting from) price for each service" action={<Button variant="contained" disabled={!dirty || saving.isLoading} onClick={save}>Save prices</Button>}>
        <Stack spacing={2.5}>
          {services.filter(s => s.active).map(s => {
            const items = s.subServices.length ? s.subServices : [{ id: s.id, name: s.name }];
            return (
              <Box key={s.id}>
                <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 1 }}>
                  <Thumb src={s.image} name={s.name} size={32} />
                  <Typography variant="subtitle2">{s.name}</Typography>
                  {s.subServices.length > 0 && <Chip size="small" label={`${s.subServices.length} types`} />}
                </Stack>
                <Grid container spacing={1.5}>
                  {items.map(it => (
                    <Grid key={it.id} size={{ xs: 12, sm: 6, md: 4 }}>
                      <TextField
                        fullWidth
                        label={it.name}
                        value={draft.prices[it.id] ?? ''}
                        placeholder="Not offered"
                        onChange={e => setDraft(d => ({ ...d, prices: { ...d.prices, [it.id]: digits(e.target.value) } }))}
                        slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            );
          })}
        </Stack>
      </SectionCard>

      <SectionCard title="Design-based additional charges" subtitle="Extra charge on top of the starting price, per service and design level">
        <Stack spacing={2}>
          {services.filter(s => s.active && s.designLevels.length).map(s => (
            <Box key={s.id}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>{s.name}</Typography>
              <Grid container spacing={1.5}>
                {s.designLevels.map(l => (
                  <Grid key={l.id} size={{ xs: 6, md: 3 }}>
                    {l.kind === 'extra' ? (
                      <TextField
                        fullWidth
                        label={l.name}
                        value={draft.designs[`${s.id}:${l.id}`] ?? '0'}
                        onChange={e => setDraft(d => ({ ...d, designs: { ...d.designs, [`${s.id}:${l.id}`]: digits(e.target.value) } }))}
                        slotProps={{ input: { startAdornment: <InputAdornment position="start">+ ₹</InputAdornment> } }}
                      />
                    ) : (
                      <Box sx={{ p: 1.1, px: 1.5, borderRadius: 2, border: `1px dashed ${colors.border}`, height: '100%' }}>
                        <Typography variant="caption" color="text.secondary">{l.name}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: l.kind === 'included' ? colors.success : colors.violet }}>
                          {l.kind === 'included' ? 'Included' : 'Custom quotation at visit'}
                        </Typography>
                      </Box>
                    )}
                  </Grid>
                ))}
              </Grid>
            </Box>
          ))}
          {services.every(s => !s.designLevels.length) && <Typography color="text.secondary">No service has design levels.</Typography>}
        </Stack>
        <Stack direction="row" sx={{ mt: 2, justifyContent: 'flex-end' }}>
          <Button variant="contained" disabled={!dirty || saving.isLoading} onClick={save}>Save prices</Button>
        </Stack>
      </SectionCard>

      <SectionCard title="Additional services" subtitle="Same for every boutique · change in Settings">
        <Grid container spacing={2}>
          {[
            ['Home visit / measurement', inr(settings.homeVisitFee), `Free for the customer when stitching is ${inr(settings.freeVisitFrom)} or more`],
            ['Express delivery (24 hrs)', `${inr(settings.fastrackFee)} extra`, 'Customer picks it while booking'],
            ['Design modification', `${inr(settings.designChangeFrom)} onwards`, 'The tailor quotes it at the visit'],
          ].map(([t, v, h]) => (
            <Grid key={t} size={{ xs: 12, md: 4 }}>
              <Typography variant="body2" color="text.secondary">{t}</Typography>
              <Typography sx={{ fontWeight: 800, fontSize: 18 }}>{v}</Typography>
              <Typography variant="caption" color="text.secondary">{h}</Typography>
            </Grid>
          ))}
        </Grid>
      </SectionCard>
    </Stack>
  );
}
