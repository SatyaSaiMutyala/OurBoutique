import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { Button, FormControlLabel, Stack, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useAddRedirectMutation, useDeleteRedirectMutation, useListRedirectsQuery, useUpdateRedirectMutation } from '../../api';
import type { ApiFailure } from '../../api/baseQuery';
import { useCanEditHere } from '../../access/access';
import { ConfirmDialog, DataTable, FormDialog, ListToolbar, StatusChip, type Column } from '../../components/common';
import type { SeoRedirect } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { dateLabel } from '../../utils/format';

type Form = { id?: string; from: string; to: string; permanent: boolean };

/** Old website addresses sent on to new ones (a renamed boutique, the old website's pages). */
export function RedirectsTab() {
  const canEdit = useCanEditHere();
  const list = useListParams();
  const { params } = list;
  const redirects = useListRedirectsQuery({ search: params.search, page: params.page, limit: params.limit }, { refetchOnMountOrArgChange: true });
  const [add, adding] = useAddRedirectMutation();
  const [update, updating] = useUpdateRedirectMutation();
  const [remove] = useDeleteRedirectMutation();
  const [form, setForm] = useState<Form | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<SeoRedirect | null>(null);
  const rows = redirects.data?.items ?? [];

  const columns: Column<SeoRedirect>[] = [
    { key: 'from', label: 'Old address', render: r => <b>{r.from}</b> },
    { key: 'to', label: 'Goes to', render: r => <span style={{ overflowWrap: 'anywhere' }}>{r.to}</span> },
    { key: 'type', label: 'Type', render: r => <StatusChip label={r.permanent ? 'Moved for good (301)' : 'For now (302)'} tone={r.permanent ? 'plum' : 'amber'} /> },
    { key: 'hits', label: 'Visits', align: 'right', render: r => r.hits.toLocaleString('en-IN') },
    { key: 'added', label: 'Added', render: r => dateLabel(r.createdAt.slice(0, 10)) },
  ];

  const formError = !form ? '' : !form.from.trim().startsWith('/') && !/^https?:\/\//.test(form.from.trim()) ? 'The old address starts with /' : !form.to.trim() ? 'Enter where it goes' : '';
  const submit = () => {
    if (!form) return;
    const body = { from: form.from.trim(), to: form.to.trim(), permanent: form.permanent };
    const done = form.id ? update({ id: form.id, ...body }).unwrap() : add(body).unwrap();
    void done.then(
      () => setForm(null),
      (e: ApiFailure) => setErrors(e.fields ?? (e.code === 'redirect_taken' ? { from: e.message } : e.code?.startsWith('redirect_') ? { to: e.message } : {})),
    );
  };
  const open = (f: Form) => {
    setErrors({});
    setForm(f);
  };

  return (
    <>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 2 }}>
        <Typography color="text.secondary">When an address changes, send the old one on so Google and saved links still work.</Typography>
        {canEdit && (
          <Button variant="contained" startIcon={<AddRoundedIcon />} sx={{ flexShrink: 0 }} onClick={() => open({ from: '', to: '', permanent: true })}>
            Add redirect
          </Button>
        )}
      </Stack>
      <ListToolbar {...list} total={redirects.data?.meta.total ?? 0} noun="redirects" searchPlaceholder="Search an address…" />
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={r => r.id}
        total={redirects.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={r => open({ id: r.id, from: r.from, to: r.to, permanent: r.permanent })}
        empty={list.active ? 'No redirects match.' : 'No redirects yet.'}
        loading={redirects.isFetching && !redirects.currentData}
      />
      <FormDialog open={!!form} title={form?.id ? 'Edit redirect' : 'Add redirect'} submitLabel="Save" submitDisabled={!!formError || adding.isLoading || updating.isLoading} onClose={() => setForm(null)} onSubmit={submit}>
        {form && (
          <>
            <TextField label="Old address" placeholder="/old-page" value={form.from} onChange={e => { setForm({ ...form, from: e.target.value }); setErrors({ ...errors, from: '' }); }} error={!!errors.from} helperText={errors.from || 'A page on this website, like /sri-vani-boutique'} autoFocus />
            <TextField label="Goes to" placeholder="/boutiques/sri-vani" value={form.to} onChange={e => { setForm({ ...form, to: e.target.value }); setErrors({ ...errors, to: '' }); }} error={!!errors.to} helperText={errors.to || 'A page like /boutiques/sri-vani, or a full https:// address'} />
            <FormControlLabel control={<Switch checked={form.permanent} onChange={(_, on) => setForm({ ...form, permanent: on })} />} label={form.permanent ? 'Moved for good (301) · Google moves the page’s ranking to the new address' : 'For now (302) · Google keeps the old address'} />
            {formError && <Typography variant="body2" color="error">{formError}</Typography>}
            {form.id && canEdit && (
              <Button color="error" sx={{ alignSelf: 'flex-start' }} onClick={() => { setDeleting(rows.find(r => r.id === form.id) ?? null); setForm(null); }}>
                Delete redirect
              </Button>
            )}
          </>
        )}
      </FormDialog>
      <ConfirmDialog
        open={!!deleting}
        title={deleting ? `Delete the redirect for ${deleting.from}?` : ''}
        message="People opening the old address will see “page not found”."
        confirmLabel="Delete"
        danger
        onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) void remove({ id: deleting.id }).unwrap().catch(() => undefined); }}
      />
    </>
  );
}
