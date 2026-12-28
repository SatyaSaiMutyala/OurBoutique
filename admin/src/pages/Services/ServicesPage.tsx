import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { Avatar, Box, Button, Chip, FormControlLabel, Grid, IconButton, MenuItem, Paper, Stack, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { ConfirmDialog, FormDialog, HelpNote, PageHeader, StatusChip, Thumb } from '../../components/common';
import type { DesignKind, DesignLevel } from '../../contract';
import {
  useAddLevelMutation,
  useAddServiceMutation,
  useAddTypeMutation,
  useDeleteServiceMutation,
  useGetServicesQuery,
  useRemoveLevelMutation,
  useRemoveTypeMutation,
  useRenameTypeMutation,
  useReorderServicesMutation,
  useUpdateLevelMutation,
  useUpdateServiceMutation,
} from '../../api';
import { PageLoader } from '../../components/layout/PageLoader';
import { photoSrc } from '../../utils/photos';
import { PhotoPicker } from '../Content/PhotoPicker';
import { useAppSelector } from '../../store/hooks';
import type { ServiceEntry } from '../../types/models';

const KIND_LABEL: Record<DesignKind, string> = { included: 'Included (no extra charge)', extra: 'Extra charge (boutique sets ₹)', quote: 'Custom quotation at the visit' };
const KIND_CHIP: Record<DesignKind, ['green' | 'plum' | 'violet', string]> = { included: ['green', 'Included'], extra: ['plum', 'Extra ₹'], quote: ['violet', 'Quotation'] };

type Dialog =
  | { kind: 'service'; service?: ServiceEntry }
  | { kind: 'sub'; service: ServiceEntry; subId?: string; name?: string; image?: string | null }
  | { kind: 'level'; service: ServiceEntry; level?: DesignLevel }
  | { kind: 'delete'; service: ServiceEntry }
  | null;

export default function ServicesPage() {
  // Fresh from the API each time the page opens; the store keeps them for the other pages.
  const { isLoading } = useGetServicesQuery(undefined, { refetchOnMountOrArgChange: true });
  return isLoading ? <PageLoader /> : <ServicesList />;
}

/** Each change goes to the API; the snackbar shows the server's message (see store/apiFeedback). */
function ServicesList() {
  const services = useAppSelector(s => s.services);
  const [addService, a1] = useAddServiceMutation();
  const [updateService, a2] = useUpdateServiceMutation();
  const [deleteService] = useDeleteServiceMutation();
  const [reorder, a3] = useReorderServicesMutation();
  const [addType, a4] = useAddTypeMutation();
  const [renameType, a5] = useRenameTypeMutation();
  const [removeType] = useRemoveTypeMutation();
  const [addLevel, a6] = useAddLevelMutation();
  const [updateLevel, a7] = useUpdateLevelMutation();
  const [removeLevel] = useRemoveLevelMutation();
  const saving = [a1, a2, a3, a4, a5, a6, a7].some(m => m.isLoading);
  /** Runs a change; the dialog closes only when the server saved it. */
  const run = async (change: { unwrap: () => Promise<unknown> }, after?: () => void) => {
    try {
      await change.unwrap();
      after?.();
    } catch {
      /* the snackbar already shows why */
    }
  };
  const move = (id: string, by: -1 | 1) => {
    const ids = services.map(s => s.id);
    const i = ids.indexOf(id);
    const j = i + by;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    void run(reorder({ ids }));
  };
  const [dialog, setDialog] = useState<Dialog>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [kind, setKind] = useState<DesignKind>('extra');
  /** The photo in the dialog: a new upload, null (no photo of its own) or what it had. */
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoAtOpen, setPhotoAtOpen] = useState<string | null>(null);

  const open = (d: Exclude<Dialog, null>) => {
    setName(d.kind === 'service' ? (d.service?.name ?? '') : d.kind === 'sub' ? (d.name ?? '') : d.kind === 'level' ? (d.level?.name ?? '') : '');
    setDescription(d.kind === 'level' ? (d.level?.description ?? '') : '');
    setKind(d.kind === 'level' ? (d.level?.kind ?? 'extra') : 'extra');
    const had = d.kind === 'service' ? (d.service?.image ?? null) : d.kind === 'sub' ? (d.image ?? null) : null;
    setPhoto(had);
    setPhotoAtOpen(had);
    setDialog(d);
  };
  const close = () => setDialog(null);
  const trimmed = name.trim();
  /** Only a photo the admin uploaded can be removed (the panel's own picture isn't saved anywhere). */
  const uploaded = (src: string | null | undefined) => !!src && /^https?:\/\//.test(src);
  const photoChange = photo !== photoAtOpen ? { image: photo } : {};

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
                  control={<Switch checked={s.active} disabled={a2.isLoading} onChange={(_, on) => void run(updateService({ id: s.id, active: on }))} />}
                  label={s.active ? 'Shown' : 'Hidden'}
                />
                <Tooltip title="Move up"><span><IconButton aria-label={`Move ${s.name} up`} disabled={i === 0 || a3.isLoading} onClick={() => move(s.id, -1)}><ArrowUpwardRoundedIcon fontSize="small" /></IconButton></span></Tooltip>
                <Tooltip title="Move down"><span><IconButton aria-label={`Move ${s.name} down`} disabled={i === services.length - 1 || a3.isLoading} onClick={() => move(s.id, 1)}><ArrowDownwardRoundedIcon fontSize="small" /></IconButton></span></Tooltip>
                <Tooltip title="Edit name and photo"><IconButton aria-label={`Edit ${s.name}`} onClick={() => open({ kind: 'service', service: s })}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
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
                      avatar={sub.image ? <Avatar src={photoSrc(sub.image)} alt="" /> : undefined}
                      onClick={() => open({ kind: 'sub', service: s, subId: sub.id, name: sub.name, image: sub.image ?? null })}
                      onDelete={() => void run(removeType({ serviceId: s.id, typeId: sub.id }))}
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
                      <IconButton size="small" aria-label={`Remove ${l.name}`} onClick={() => void run(removeLevel({ serviceId: s.id, levelId: l.id }))}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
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
        title={dialog?.kind === 'service' ? (dialog.service ? 'Edit service' : 'Add service') : dialog?.kind === 'sub' ? (dialog.subId ? 'Edit type' : `Add a type to ${dialog.service.name}`) : ''}
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={trimmed.length < 2 || saving}
        onClose={close}
        onSubmit={() => {
          if (dialog?.kind === 'service') {
            void run(dialog.service ? updateService({ id: dialog.service.id, name: trimmed, ...photoChange }) : addService({ name: trimmed, ...photoChange }), close);
          } else if (dialog?.kind === 'sub') {
            const serviceId = dialog.service.id;
            void run(dialog.subId ? renameType({ serviceId, typeId: dialog.subId, name: trimmed, ...photoChange }) : addType({ serviceId, name: trimmed, ...photoChange }), close);
          }
        }}
      >
        <TextField label="Name" value={name} onChange={e => setName(e.target.value)} autoFocus helperText={dialog?.kind === 'sub' ? 'e.g. Anarkali Kurthi' : 'e.g. Blouse'} />
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>Photo</Typography>
          <PhotoPicker
            purpose="service-photo"
            src={photo}
            label={photo ? 'Change photo' : 'Upload photo'}
            onChange={setPhoto}
            onClear={uploaded(photo) ? () => setPhoto(null) : undefined}
          />
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            {dialog?.kind === 'sub' ? 'Customers see it when they pick this type. No photo: the service’s photo is shown.' : 'Customers see it on the booking screens. JPG, PNG or WebP, up to 8 MB.'}
          </Typography>
        </Box>
      </FormDialog>

      <FormDialog
        open={dialog?.kind === 'level'}
        title={dialog?.kind === 'level' ? (dialog.level ? 'Edit design level' : `Add a design level to ${dialog.service.name}`) : ''}
        submitLabel="Save"
        submitDisabled={trimmed.length < 2 || saving}
        onClose={close}
        onSubmit={() => {
          if (dialog?.kind !== 'level') return;
          const body = { serviceId: dialog.service.id, name: trimmed, description: description.trim(), kind };
          void run(dialog.level ? updateLevel({ ...body, levelId: dialog.level.id }) : addLevel(body), close);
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
          void run(deleteService({ id: dialog.service.id, name: dialog.service.name }));
        }}
      />
    </>
  );
}
