import { Button, FormControlLabel, Grid, Stack, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useSaveSeoMutation } from '../../api';
import { useCanEditHere } from '../../access/access';
import { SectionCard } from '../../components/common';
import { SEO_LIMITS, SEO_PAGES, SEO_PAGE_DEFAULTS, seoHead, type SeoConfig, type SeoPageKey, type SeoPageMeta } from '../../contract';
import { PhotoPicker } from '../Content/PhotoPicker';
import { GooglePreview } from './GooglePreview';
import { letters } from './letters';

function PageCard({ config, pageKey }: { config: SeoConfig; pageKey: SeoPageKey }) {
  const canEdit = useCanEditHere();
  const [save, saving] = useSaveSeoMutation();
  const page = SEO_PAGES.find(p => p.key === pageKey)!;
  const saved = config.pages[pageKey];
  const [draft, setDraft] = useState<SeoPageMeta>(saved);
  const [synced, setSynced] = useState(JSON.stringify(saved));
  if (synced !== JSON.stringify(saved)) {
    setSynced(JSON.stringify(saved));
    setDraft(saved);
  }
  const clean = { ...draft, title: draft.title.trim(), description: draft.description.trim() };
  const dirty = JSON.stringify(clean) !== JSON.stringify(saved);
  const head = seoHead(page.path, { config: { ...config, pages: { ...config.pages, [pageKey]: clean } } });
  const t = letters(head.title, SEO_LIMITS.title, 'With the site name');
  const d = letters(draft.description || head.description, SEO_LIMITS.description);
  const builtIn = SEO_PAGE_DEFAULTS[pageKey];

  return (
    <SectionCard
      title={page.label}
      subtitle={page.path}
      action={
        <Stack direction="row" spacing={1}>
          {(saved.title || saved.description || saved.image) && (
            <Button color="inherit" disabled={!canEdit || saving.isLoading} onClick={() => void save({ pages: { [pageKey]: { title: '', description: '', image: '', noindex: saved.noindex } } })}>
              Use built-in text
            </Button>
          )}
          <Button variant="contained" disabled={!canEdit || !dirty} loading={saving.isLoading} onClick={() => void save({ pages: { [pageKey]: clean } })}>
            Save
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2}>
            <TextField label="Title" value={draft.title} placeholder={builtIn.title} onChange={e => setDraft({ ...draft, title: e.target.value })} color={t.over ? 'warning' : undefined} helperText={t.text} slotProps={{ htmlInput: { maxLength: SEO_LIMITS.titleMax } }} />
            <TextField
              label="Description"
              multiline
              minRows={2}
              value={draft.description}
              placeholder={pageKey === 'home' ? config.settings.defaultDescription : builtIn.description}
              onChange={e => setDraft({ ...draft, description: e.target.value })}
              color={d.over ? 'warning' : undefined}
              helperText={d.text}
              slotProps={{ htmlInput: { maxLength: SEO_LIMITS.descriptionMax } }}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
              <PhotoPicker src={draft.image || null} label={draft.image ? 'Change share picture' : 'Share picture (optional)'} onChange={image => setDraft({ ...draft, image })} onClear={draft.image ? () => setDraft({ ...draft, image: '' }) : undefined} />
              <FormControlLabel control={<Switch checked={!draft.noindex} onChange={(_, on) => setDraft({ ...draft, noindex: !on })} />} label="Show in Google" />
            </Stack>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>In Google</Typography>
          <GooglePreview title={head.title} description={head.description} url={`${config.settings.siteUrl || 'https://your-website'}${page.path === '/' ? '' : page.path}`} hidden={head.robots !== 'index,follow'} />
          {!draft.title && !draft.description && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
              Empty fields use the built-in text shown in grey.
            </Typography>
          )}
        </Grid>
      </Grid>
    </SectionCard>
  );
}

export function PagesTab({ config }: { config: SeoConfig }) {
  return (
    <Stack spacing={3}>
      {SEO_PAGES.map(p => (
        <PageCard key={p.key} config={config} pageKey={p.key} />
      ))}
    </Stack>
  );
}
