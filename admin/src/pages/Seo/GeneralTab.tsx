import { Button, FormControlLabel, Grid, Link, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useSaveSeoMutation } from '../../api';
import type { ApiFailure } from '../../api/baseQuery';
import { useCanEditHere } from '../../access/access';
import { SectionCard } from '../../components/common';
import { SEO_LIMITS, seoHead, type SeoConfig, type SeoSettings } from '../../contract';
import { PhotoPicker } from '../Content/PhotoPicker';
import { GooglePreview } from './GooglePreview';
import { letters } from './letters';

const SEPARATORS = [' · ', ' | ', ' - ', ' — '];

export function GeneralTab({ config }: { config: SeoConfig }) {
  const canEdit = useCanEditHere();
  const [save, saving] = useSaveSeoMutation();
  const [draft, setDraft] = useState<SeoSettings>(config.settings);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // A save (or a fresh load) replaces the form with what the server kept.
  const [synced, setSynced] = useState(JSON.stringify(config.settings));
  if (synced !== JSON.stringify(config.settings)) {
    setSynced(JSON.stringify(config.settings));
    setDraft(config.settings);
  }
  const set = <K extends keyof SeoSettings>(k: K, v: SeoSettings[K]) => {
    setDraft(d => ({ ...d, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };
  const changed = (Object.keys(draft) as (keyof SeoSettings)[]).filter(k => draft[k] !== config.settings[k]);
  const desc = letters(draft.defaultDescription, SEO_LIMITS.description);
  const home = seoHead('/', { config: { ...config, settings: draft } });
  const err = (k: keyof SeoSettings) => errors[k] || '';

  const submit = () =>
    void save({ settings: Object.fromEntries(changed.map(k => [k, typeof draft[k] === 'string' ? (draft[k] as string).trim() : draft[k]])) as Partial<SeoSettings> })
      .unwrap()
      .then(
        () => setErrors({}),
        (e: ApiFailure) => setErrors(Object.fromEntries(Object.entries(e.fields ?? {}).map(([k, v]) => [k.replace(/^settings\./, ''), v]))),
      );

  const saveButton = (
    <Button variant="contained" disabled={!canEdit || !changed.length} loading={saving.isLoading} onClick={submit}>
      Save
    </Button>
  );

  return (
    <Stack spacing={3}>
      <SectionCard title="Website" subtitle="The name and text Google and shared links use when a page has none of its own." action={saveButton}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Site name" value={draft.siteName} onChange={e => set('siteName', e.target.value)} error={!!err('siteName')} helperText={err('siteName') || 'Ends every title: “Sri Vani Boutique · My Style Boutique”'} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Between the title and the site name" value={draft.titleSeparator} onChange={e => set('titleSeparator', e.target.value)}>
              {SEPARATORS.map(s => (
                <MenuItem key={s} value={s}>{`Page${s}${draft.siteName || 'Site'}`}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={12}>
            <TextField
              fullWidth
              label="Website address"
              placeholder="https://www.mystyleboutique.in"
              value={draft.siteUrl}
              onChange={e => set('siteUrl', e.target.value)}
              error={!!err('siteUrl')}
              helperText={err('siteUrl') || 'The address customers open. Needed for the sitemap and for shared links.'}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Default description"
              value={draft.defaultDescription}
              onChange={e => set('defaultDescription', e.target.value)}
              error={!!err('defaultDescription')}
              color={desc.over ? 'warning' : undefined}
              helperText={err('defaultDescription') || desc.text}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>Share picture</Typography>
            <PhotoPicker src={draft.shareImage || null} label={draft.shareImage ? 'Change picture' : 'Upload picture'} onChange={url => set('shareImage', url)} onClear={draft.shareImage ? () => set('shareImage', '') : undefined} />
            <Typography variant="caption" color={err('shareImage') ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 1 }}>
              {err('shareImage') || 'Shown on WhatsApp / Facebook when a page has no photo. 1200 × 630 looks best.'}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControlLabel control={<Switch checked={draft.allowIndexing} onChange={(_, on) => set('allowIndexing', on)} />} label="Show the website in Google" />
            <Typography variant="caption" color={draft.allowIndexing ? 'text.secondary' : 'error'} sx={{ display: 'block' }}>
              {draft.allowIndexing ? 'Search engines may list every public page.' : 'Off: search engines are asked not to list any page (for a test site).'}
            </Typography>
          </Grid>
          <Grid size={12}>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>Home page in Google</Typography>
            <GooglePreview title={home.title} description={home.description} url={draft.siteUrl || 'https://your-website'} hidden={!draft.allowIndexing} />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard title="Google tools" subtitle="Codes from Google Search Console, Bing and Google Analytics. Paste the whole HTML tag or only its code." action={saveButton}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Google Search Console code" value={draft.googleVerification} onChange={e => set('googleVerification', e.target.value)} error={!!err('googleVerification')} helperText={err('googleVerification') || 'Search Console → Add property → HTML tag'} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Bing Webmaster code" value={draft.bingVerification} onChange={e => set('bingVerification', e.target.value)} error={!!err('bingVerification')} helperText={err('bingVerification') || 'Bing Webmaster Tools → HTML meta tag'} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Google Analytics ID" placeholder="G-AB12CD34EF" value={draft.analyticsId} onChange={e => set('analyticsId', e.target.value.toUpperCase())} error={!!err('analyticsId')} helperText={err('analyticsId') || 'Counts visitors on the website (empty: no analytics)'} />
          </Grid>
          <Grid size={12}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Extra robots.txt lines (optional)"
              placeholder="Disallow: /festive"
              value={draft.robotsExtra}
              onChange={e => set('robotsExtra', e.target.value)}
              error={!!err('robotsExtra')}
              helperText={err('robotsExtra') || 'Account, orders and cart pages are always kept out; add more only if needed.'}
            />
          </Grid>
          {config.settings.siteUrl && (
            <Grid size={12}>
              <Typography variant="body2" color="text.secondary">
                Send Google the sitemap: <Link href={`${config.settings.siteUrl}/sitemap.xml`} target="_blank" rel="noreferrer">{`${config.settings.siteUrl}/sitemap.xml`}</Link> · robots: <Link href={`${config.settings.siteUrl}/robots.txt`} target="_blank" rel="noreferrer">{`${config.settings.siteUrl}/robots.txt`}</Link>
              </Typography>
            </Grid>
          )}
        </Grid>
      </SectionCard>
    </Stack>
  );
}
