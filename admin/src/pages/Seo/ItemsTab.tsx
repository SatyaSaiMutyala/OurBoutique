import { Box, Button, FormControlLabel, Stack, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useListSeoItemsQuery, useSaveSeoItemMutation, type SeoItem } from '../../api';
import { DataTable, FormDialog, ListToolbar, StatusChip, type Column } from '../../components/common';
import { SEO_LIMITS, type SeoConfig } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { GooglePreview } from './GooglePreview';
import { letters } from './letters';

type Kind = 'boutiques' | 'dresses';
type Form = { item: SeoItem; title: string; description: string; noindex: boolean };

function ItemChip({ item }: { item: SeoItem }) {
  if (!item.visible) return <StatusChip label="Not live" tone="grey" />;
  if (item.noindex) return <StatusChip label="Kept out of Google" tone="red" />;
  if (item.seoTitle || item.seoDescription) return <StatusChip label="Own text" tone="green" />;
  return <StatusChip label="Built-in text" tone="blue" />;
}

/** Each boutique's or dress's Google text: built from its details until the admin writes their own. */
export function ItemsTab({ kind, config }: { kind: Kind; config: SeoConfig }) {
  const list = useListParams(['status']);
  const { params } = list;
  const items = useListSeoItemsQuery({ kind, search: params.search, status: params.filters.status || undefined, page: params.page, limit: params.limit }, { refetchOnMountOrArgChange: true });
  const [saveItem, saving] = useSaveSeoItemMutation();
  const [form, setForm] = useState<Form | null>(null);
  const rows = items.data?.items ?? [];
  const noun = kind === 'boutiques' ? 'boutiques' : 'dresses';
  const base = config.settings.siteUrl || 'https://your-website';

  const columns: Column<SeoItem>[] = [
    {
      key: 'name',
      label: kind === 'boutiques' ? 'Boutique' : 'Dress',
      render: r => (
        <div>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{r.name}</Typography>
          <Typography variant="caption" color="text.secondary">{r.subtitle}</Typography>
        </div>
      ),
    },
    {
      key: 'google',
      label: 'In Google',
      render: r => (
        <Box sx={{ maxWidth: 520 }}>
          <Typography variant="body2" sx={{ color: '#1a0dab' }} noWrap>{r.google.title}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.google.description}</Typography>
        </Box>
      ),
    },
    { key: 'photo', label: 'Photo', render: r => (r.hasPhoto ? 'Yes' : <Typography variant="body2" color="warning.main">None</Typography>) },
    { key: 'status', label: 'Status', render: r => <ItemChip item={r} /> },
  ];

  const open = (item: SeoItem) => setForm({ item, title: item.seoTitle ?? '', description: item.seoDescription ?? '', noindex: item.noindex });
  const fullTitle = form ? (form.title.trim() ? `${form.title.trim()}${config.settings.titleSeparator}${config.settings.siteName}` : form.item.auto.title) : '';
  const t = letters(fullTitle, SEO_LIMITS.title, 'With the site name');
  const d = letters(form?.description || form?.item.auto.description || '', SEO_LIMITS.description);
  const dirty = !!form && (form.title.trim() !== (form.item.seoTitle ?? '') || form.description.trim() !== (form.item.seoDescription ?? '') || form.noindex !== form.item.noindex);

  const submit = () => {
    if (!form) return;
    const { item } = form;
    const body = {
      kind,
      id: item.id,
      ...(form.title.trim() !== (item.seoTitle ?? '') ? { seoTitle: form.title.trim() || null } : {}),
      ...(form.description.trim() !== (item.seoDescription ?? '') ? { seoDescription: form.description.trim() || null } : {}),
      ...(form.noindex !== item.noindex ? { noindex: form.noindex } : {}),
    };
    void saveItem(body)
      .unwrap()
      .then(() => setForm(null), () => undefined);
  };

  return (
    <>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {kind === 'boutiques'
          ? 'Each boutique’s page is described from its name, area, tagline, specialities and rating. Write your own text only where you want something different.'
          : 'Each dress’s page is described from its name, fabric, price and boutique. Write your own text only where you want something different.'}
      </Typography>
      <ListToolbar
        {...list}
        total={items.data?.meta.total ?? 0}
        noun={noun}
        searchPlaceholder={kind === 'boutiques' ? 'Search boutique or area…' : 'Search dress or boutique…'}
        filters={[{ name: 'status', label: 'Text', options: [{ value: 'custom', label: 'Own text' }, { value: 'auto', label: 'Built-in text' }, { value: 'hidden', label: 'Kept out of Google' }] }]}
      />
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={r => r.id}
        total={items.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={open}
        empty={list.active ? `No ${noun} match.` : `No ${noun} yet.`}
        loading={items.isFetching && !items.currentData}
      />
      <FormDialog open={!!form} title={form ? `${form.item.name} in Google` : ''} submitLabel="Save" submitDisabled={!dirty || saving.isLoading} onClose={() => setForm(null)} onSubmit={submit} maxWidth="md">
        {form && (
          <>
            {!form.item.visible && (
              <Typography variant="body2" color="warning.main">
                {kind === 'boutiques' ? 'This boutique isn’t live yet · Google sees its page once it is approved.' : 'This dress isn’t in the shop now · Google sees its page once it is approved and shown.'}
              </Typography>
            )}
            <TextField label="Title" value={form.title} placeholder={form.item.auto.title.replace(`${config.settings.titleSeparator}${config.settings.siteName}`, '')} onChange={e => setForm({ ...form, title: e.target.value })} color={t.over ? 'warning' : undefined} helperText={t.text} slotProps={{ htmlInput: { maxLength: SEO_LIMITS.titleMax } }} autoFocus />
            <TextField label="Description" multiline minRows={3} value={form.description} placeholder={form.item.auto.description} onChange={e => setForm({ ...form, description: e.target.value })} color={d.over ? 'warning' : undefined} helperText={d.text} slotProps={{ htmlInput: { maxLength: SEO_LIMITS.descriptionMax } }} />
            <FormControlLabel control={<Switch checked={!form.noindex} onChange={(_, on) => setForm({ ...form, noindex: !on })} />} label="Show in Google" />
            <GooglePreview title={fullTitle} description={form.description.trim() || form.item.auto.description} url={`${base}${form.item.path}`} hidden={form.noindex || !config.settings.allowIndexing} />
            {(form.title || form.description) && (
              <Stack direction="row">
                <Button color="inherit" onClick={() => setForm({ ...form, title: '', description: '' })}>Use built-in text</Button>
              </Stack>
            )}
          </>
        )}
      </FormDialog>
    </>
  );
}
