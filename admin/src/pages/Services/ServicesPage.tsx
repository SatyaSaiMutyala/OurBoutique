import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { Box, Button, Chip, FormControlLabel, Grid, IconButton, MenuItem, Paper, Stack, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { ConfirmDialog, FormDialog, HelpNote, PageHeader, StatusChip, Thumb } from '../../components/common';
import type { DesignKind, DesignLevel } from '../../contract';
import { images } from '../../data/images';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  addDesignLevel,
  addService,
  addSubService,
  moveService,
  removeDesignLevel,
  removeService,
  removeSubService,
  updateDesignLevel,
  updateService,
  updateSubService,
} from '../../store/slices/services';
import { notify } from '../../store/slices/ui';
import type { ServiceEntry } from '../../types/models';

const KIND_LABEL: Record<DesignKind, string> = { included: 'Included (no extra charge)', extra: 'Extra charge (boutique sets ₹)', quote: 'Custom quotation at the visit' };
const KIND_CHIP: Record<DesignKind, ['green' | 'plum' | 'violet', string]> = { included: ['green', 'Included'], extra: ['plum', 'Extra ₹'], quote: ['violet', 'Quotation'] };

const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

type Dialog =
  | { kind: 'service'; service?: ServiceEntry }
  | { kind: 'sub'; service: ServiceEntry; subId?: string; name?: string }
  | { kind: 'level'; service: ServiceEntry; level?: DesignLevel }
  | { kind: 'delete'; service: ServiceEntry }
  | null;

export default function ServicesPage() {
  const dispatch = useAppDispatch();
  const services = useAppSelector(s => s.services);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [kind, setKind] = useState<DesignKind>('extra');

  const open = (d: Exclude<Dialog, null>) => {
    setName(d.kind === 'service' ? (d.service?.name ?? '') : d.kind === 'sub' ? (d.name ?? '') : d.kind === 'level' ? (d.level?.name ?? '') : '');
    setDescription(d.kind === 'level' ? (d.level?.description ?? '') : '');
    setKind(d.kind === 'level' ? (d.level?.kind ?? 'extra') : 'extra');
    setDialog(d);
  };
  const close = () => setDialog(null);
  const trimmed = name.trim();
  const allIds = new Set(services.flatMap(s => [s.id, ...s.subServices.map(x => x.id)]));

  return (
    <>
      <PageHeader
        title="Services & designs"
        subtitle="What customers can book. Every boutique sets its own price for each one in the partner app."
        actions={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => open({ kind: 'service' })}>Add service</Button>}
      />
      <HelpNote>
        A service can have <b>types</b> (e.g. Kurthi → Anarkali, Straight, Printed) — customers then pick a type. Add <b>design levels</b> only to services that need them;
        each boutique sets the extra charge for each level. Turning a service off hides it from customers and boutiques.
      </HelpNote>
      <Stack spacing={2}>
        {services.map((s, i) => (
          <Paper key={s.id} sx={{ p: 2.5, opacity: s.active ? 1 : 0.65 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Thumb src={s.image} name={s.name} size={52} />
                <Box>
                  <Typography variant="h6">{s.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {s.subServices.length ? `${s.subServices.length} types` : 'No types'} · {s.designLevels.length ? `${s.designLevels.length} design levels` : 'No design levels'}
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <FormControlLabel
                  control={<Switch checked={s.active} onChange={(_, on) => { dispatch(updateService({ id: s.id, patch: { active: on } })); dispatch(notify({ message: `${s.name} ${on ? 'shown to' : 'hidden from'} customers`, severity: on ? 'success' : 'info' })); }} />}
                  label={s.active ? 'Shown' : 'Hidden'}
                />
                <Tooltip title="Move up"><span><IconButton aria-label={`Move ${s.name} up`} disabled={i === 0} onClick={() => dispatch(moveService({ id: s.id, by: -1 }))}><ArrowUpwardRoundedIcon fontSize="small" /></IconButton></span></Tooltip>
                <Tooltip title="Move down"><span><IconButton aria-label={`Move ${s.name} down`} disabled={i === services.length - 1} onClick={() => dispatch(moveService({ id: s.id, by: 1 }))}><ArrowDownwardRoundedIcon fontSize="small" /></IconButton></span></Tooltip>
                <Tooltip title="Rename"><IconButton aria-label={`Rename ${s.name}`} onClick={() => open({ kind: 'service', service: s })}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                <Tooltip title="Delete"><IconButton aria-label={`Delete ${s.name}`} onClick={() => setDialog({ kind: 'delete', service: s })}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
              </Stack>
            </Stack>

            <Grid container spacing={2.5} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, md: 5 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Types</Typography>
                <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                  {s.subServices.map(sub => (
                    <Chip
                      key={sub.id}
                      label={sub.name}
                      onClick={() => open({ kind: 'sub', service: s, subId: sub.id, name: sub.name })}
                      onDelete={() => { dispatch(removeSubService({ serviceId: s.id, subId: sub.id })); dispatch(notify({ message: `${sub.name} removed from ${s.name}`, severity: 'info' })); }}
                    />
                  ))}
                  <Chip icon={<AddRoundedIcon />} label="Add type" variant="outlined" color="secondary" onClick={() => open({ kind: 'sub', service: s })} />
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 7 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Design levels</Typography>
                <Stack spacing={1}>
                  {s.designLevels.map(l => (
                    <Stack key={l.id} direction="row" spacing={1.5} sx={{ alignItems: 'center', p: 1, px: 1.5, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{l.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{l.description}</Typography>
                      </Box>
                      <StatusChip tone={KIND_CHIP[l.kind][0]} label={KIND_CHIP[l.kind][1]} />
                      <IconButton size="small" aria-label={`Edit ${l.name}`} onClick={() => open({ kind: 'level', service: s, level: l })}><EditRoundedIcon fontSize="small" /></IconButton>
                      <IconButton size="small" aria-label={`Remove ${l.name}`} onClick={() => { dispatch(removeDesignLevel({ serviceId: s.id, levelId: l.id })); dispatch(notify({ message: `${l.name} design removed from ${s.name}`, severity: 'info' })); }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
                    </Stack>
                  ))}
                  <Box>
                    <Button size="small" startIcon={<AddRoundedIcon />} onClick={() => open({ kind: 'level', service: s })}>Add design level</Button>
                  </Box>
                </Stack>
              </Grid>
            </Grid>
          </Paper>
        ))}
      </Stack>

      <FormDialog
        open={dialog?.kind === 'service' || dialog?.kind === 'sub'}
        title={dialog?.kind === 'service' ? (dialog.service ? 'Rename service' : 'Add service') : dialog?.kind === 'sub' ? (dialog.subId ? 'Rename type' : `Add a type to ${dialog.service.name}`) : ''}
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={trimmed.length < 2}
        onClose={close}
        onSubmit={() => {
          if (dialog?.kind === 'service') {
            if (dialog.service) {
              dispatch(updateService({ id: dialog.service.id, patch: { name: trimmed } }));
              dispatch(notify({ message: `Service renamed to ${trimmed}` }));
            } else {
              const id = allIds.has(slug(trimmed)) ? `${slug(trimmed)}-${services.length + 1}` : slug(trimmed);
              dispatch(addService({ id, name: trimmed, subServices: [], designLevels: [], active: true, image: images.services.blouse }));
              dispatch(notify({ message: `Service ${trimmed} added · boutiques can now set a price for it` }));
            }
          } else if (dialog?.kind === 'sub') {
            if (dialog.subId) {
              dispatch(updateSubService({ serviceId: dialog.service.id, subId: dialog.subId, name: trimmed }));
              dispatch(notify({ message: `Type renamed to ${trimmed}` }));
            } else {
              const id = allIds.has(slug(trimmed)) ? `${slug(trimmed)}-${dialog.service.id}` : slug(trimmed);
              dispatch(addSubService({ serviceId: dialog.service.id, sub: { id, name: trimmed } }));
              dispatch(notify({ message: `${trimmed} added to ${dialog.service.name}` }));
            }
          }
          close();
        }}
      >
        <TextField label="Name" value={name} onChange={e => setName(e.target.value)} autoFocus helperText={dialog?.kind === 'sub' ? 'e.g. Anarkali Kurthi' : 'e.g. Blouse'} />
      </FormDialog>

      <FormDialog
        open={dialog?.kind === 'level'}
        title={dialog?.kind === 'level' ? (dialog.level ? 'Edit design level' : `Add a design level to ${dialog.service.name}`) : ''}
        submitLabel="Save"
        submitDisabled={trimmed.length < 2}
        onClose={close}
        onSubmit={() => {
          if (dialog?.kind !== 'level') return;
          const level: DesignLevel = { id: dialog.level?.id ?? (slug(trimmed) || `level-${dialog.service.designLevels.length + 1}`), name: trimmed, description: description.trim(), kind };
          if (dialog.level) dispatch(updateDesignLevel({ serviceId: dialog.service.id, level }));
          else dispatch(addDesignLevel({ serviceId: dialog.service.id, level }));
          dispatch(notify({ message: `${dialog.service.name}: design level “${trimmed}” saved` }));
          close();
        }}
      >
        <TextField label="Name" value={name} onChange={e => setName(e.target.value)} autoFocus helperText="e.g. Heavy Design" />
        <TextField label="Short description" value={description} onChange={e => setDescription(e.target.value)} helperText="e.g. Heavy patterns, detailed work" />
        <TextField select label="Price" value={kind} onChange={e => setKind(e.target.value as DesignKind)}>
          {(Object.keys(KIND_LABEL) as DesignKind[]).map(k => <MenuItem key={k} value={k}>{KIND_LABEL[k]}</MenuItem>)}
        </TextField>
      </FormDialog>

      <ConfirmDialog
        open={dialog?.kind === 'delete'}
        title={dialog?.kind === 'delete' ? `Delete ${dialog.service.name}?` : ''}
        message="Customers can’t book it any more and boutiques lose its prices. Orders already booked are not changed. To hide it for a while, switch it off instead."
        confirmLabel="Delete"
        danger
        onClose={close}
        onConfirm={() => {
          if (dialog?.kind !== 'delete') return;
          dispatch(removeService(dialog.service.id));
          dispatch(notify({ message: `Service ${dialog.service.name} deleted`, severity: 'info' }));
        }}
      />
    </>
  );
}
