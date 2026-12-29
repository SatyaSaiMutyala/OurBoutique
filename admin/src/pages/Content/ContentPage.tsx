import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { Box, Button, Card, CardContent, CardMedia, Chip, Grid, IconButton, MenuItem, Stack, Switch, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGetContentQuery, useListBoutiquesQuery, useSaveContentMutation } from '../../api';
import { useAccess } from '../../access/access';
import type { ApiFailure } from '../../api/baseQuery';
import { ActiveChip, ConfirmDialog, FormDialog, HelpNote, PageHeader, SectionCard } from '../../components/common';
import { PageLoader } from '../../components/layout/PageLoader';
import { CONTENT_LIMITS, SERVICE_ITEMS, type AppContent, type ContentBanner, type ContentFaq, type ContentLook, type ContentSection } from '../../contract';
import { useAppDispatch } from '../../store/hooks';
import { notify } from '../../store/slices/ui';
import { EMAIL_PATTERN, inr } from '../../utils/format';
import { photoSrc } from '../../utils/photos';
import { PhotoPicker } from './PhotoPicker';

type Content = AppContent;
type Banner = ContentBanner;
type Look = ContentLook;
type Faq = ContentFaq;
/** Saves one section; true when the server took it (its message shows in the snackbar). */
type Put = <K extends ContentSection>(section: K, value: AppContent[K]) => Promise<boolean>;
type TabProps = { content: Content; put: Put; saving: boolean };
/** A new item's id: small letters and digits, unique enough for one list. */
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;
const upsert = <T extends { id: string }>(list: T[], item: T) => (list.some(x => x.id === item.id) ? list.map(x => (x.id === item.id ? item : x)) : [item, ...list]);

const TABS = ['banners', 'categories', 'looks', 'searches', 'faqs', 'support'] as const;
type TabId = (typeof TABS)[number];
const TAB_LABEL: Record<TabId, string> = { banners: 'Home banners', categories: 'Shop categories', looks: 'Lookbook', searches: 'Popular searches', faqs: 'Help & FAQ', support: 'Support & policies' };

function Banners({ content, put, saving }: TabProps) {
  const banners = content.banners;
  const [form, setForm] = useState<Banner | null>(null);
  const [del, setDel] = useState<Banner | null>(null);
  return (
    <>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
        <Typography color="text.secondary">Banners at the top of the customer app and website home page, in this order.</Typography>
        <Button variant="contained" startIcon={<AddRoundedIcon />} disabled={banners.length >= CONTENT_LIMITS.banners} onClick={() => setForm({ id: newId('bn'), title: '', subtitle: '', image: null, link: '/', active: true })}>Add banner</Button>
      </Stack>
      <Grid container spacing={2}>
        {banners.map(b => (
          <Grid key={b.id} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card variant="outlined" sx={{ height: '100%', opacity: b.active ? 1 : 0.6 }}>
              <CardMedia component="img" image={photoSrc(b.image)} alt="" sx={{ height: 130, objectFit: 'cover', bgcolor: 'action.hover' }} />
              <CardContent>
                <Typography sx={{ fontWeight: 700 }}>{b.title}</Typography>
                <Typography variant="body2" color="text.secondary">{b.subtitle}</Typography>
                <Typography variant="caption" color="text.secondary">{b.link ? `Opens ${b.link}` : 'No link'}</Typography>
                <Stack direction="row" sx={{ mt: 1, alignItems: 'center', justifyContent: 'space-between' }}>
                  <Switch checked={b.active} disabled={saving} onChange={() => void put('banners', banners.map(x => (x.id === b.id ? { ...x, active: !x.active } : x)))} slotProps={{ input: { 'aria-label': `Show ${b.title}` } }} />
                  <Stack direction="row">
                    <Button size="small" onClick={() => setForm({ ...b })}>Edit</Button>
                    <IconButton size="small" aria-label={`Delete ${b.title}`} onClick={() => setDel(b)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <FormDialog open={!!form} title={form && banners.some(b => b.id === form.id) ? 'Edit banner' : 'Add banner'} submitLabel="Save" submitDisabled={!form || saving || form.title.trim().length < 3 || !form.image} onClose={() => setForm(null)} onSubmit={() => { if (form) void put('banners', upsert(banners, { ...form, title: form.title.trim(), subtitle: form.subtitle.trim() })).then(ok => ok && setForm(null)); }}>
        {form && (
          <>
            <PhotoPicker src={form.image} onChange={image => setForm({ ...form, image })} />
            <TextField label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} autoFocus />
            <TextField label="Subtitle" value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} />
            <TextField select label="Opens" value={form.link ?? '/'} onChange={e => setForm({ ...form, link: e.target.value })}>
              {['/', '/tailoring', '/boutiques', '/shop', '/festive', '/partner'].map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </TextField>
          </>
        )}
      </FormDialog>
      <ConfirmDialog open={!!del} title={del ? `Delete “${del.title}”?` : ''} message="It disappears from the home page. To hide it for a while, switch it off instead." confirmLabel="Delete" danger onClose={() => setDel(null)} onConfirm={() => { if (del) void put('banners', banners.filter(x => x.id !== del.id)); }} />
    </>
  );
}

function Categories({ content, put, saving }: TabProps) {
  const categories = content.shopCategories;
  const change = (id: string, patch: Partial<Content['shopCategories'][number]>) => put('shopCategories', categories.map(c => (c.id === id ? { ...c, ...patch } : c)));
  return (
    <>
      <Typography color="text.secondary" sx={{ mb: 2 }}>“Shop by category” tiles in Shop Now. Boutiques pick one of these for every dress.</Typography>
      <Grid container spacing={2}>
        {categories.map(c => (
          <Grid key={c.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <SectionCard title={c.name} action={<ActiveChip active={c.active} on="Shown" off="Hidden" />}>
              <Stack spacing={1.5}>
                <PhotoPicker src={c.image} onChange={image => void change(c.id, { image })} />
                <Stack direction="row" spacing={1}>
                  <TextField
                    label="Name"
                    defaultValue={c.name}
                    size="small"
                    onBlur={e => { const name = e.target.value.trim(); if (name.length >= 2 && name !== c.name) void change(c.id, { name }); }}
                  />
                  <Switch checked={c.active} disabled={saving} onChange={(_, on) => void change(c.id, { active: on })} slotProps={{ input: { 'aria-label': `Show ${c.name}` } }} />
                </Stack>
              </Stack>
            </SectionCard>
          </Grid>
        ))}
      </Grid>
    </>
  );
}

function Looks({ content, put, saving }: TabProps) {
  const looks = content.looks;
  const canBoutiques = useAccess().can('boutiques');
  const boutiques = useListBoutiquesQuery({ status: 'approved', limit: 100 }, { skip: !canBoutiques }).data?.items ?? [];
  const [form, setForm] = useState<Look | null>(null);
  const [del, setDel] = useState<Look | null>(null);
  return (
    <>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
        <Typography color="text.secondary">Style inspiration. “Get this stitched” starts a booking at that boutique with this photo as the reference.</Typography>
        <Button variant="contained" startIcon={<AddRoundedIcon />} disabled={looks.length >= CONTENT_LIMITS.looks} onClick={() => setForm({ id: newId('look'), title: '', boutiqueId: boutiques[0]?.id ?? '', itemId: 'blouse', price: 700, image: null, active: true })}>Add look</Button>
      </Stack>
      <Grid container spacing={2}>
        {looks.map(l => (
          <Grid key={l.id} size={{ xs: 6, sm: 4, lg: 3 }}>
            <Card variant="outlined" sx={{ opacity: l.active ? 1 : 0.6 }}>
              <CardMedia component="img" image={photoSrc(l.image)} alt="" sx={{ height: 170, objectFit: 'cover', bgcolor: 'action.hover' }} />
              <CardContent>
                <Typography sx={{ fontWeight: 700 }}>{l.title}</Typography>
                <Typography variant="caption" color="text.secondary">{boutiques.find(b => b.id === l.boutiqueId)?.name ?? l.boutiqueId} · from {inr(l.price)}</Typography>
                <Stack direction="row" sx={{ mt: 1, alignItems: 'center', justifyContent: 'space-between' }}>
                  <Switch checked={l.active} disabled={saving} onChange={() => void put('looks', looks.map(x => (x.id === l.id ? { ...x, active: !x.active } : x)))} slotProps={{ input: { 'aria-label': `Show ${l.title}` } }} />
                  <Stack direction="row">
                    <Button size="small" onClick={() => setForm({ ...l })}>Edit</Button>
                    <IconButton size="small" aria-label={`Delete ${l.title}`} onClick={() => setDel(l)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <FormDialog open={!!form} title="Look" submitLabel="Save" submitDisabled={!form || saving || form.title.trim().length < 3 || !form.boutiqueId || !form.image} onClose={() => setForm(null)} onSubmit={() => { if (form) void put('looks', upsert(looks, { ...form, title: form.title.trim() })).then(ok => ok && setForm(null)); }}>
        {form && (
          <>
            <PhotoPicker src={form.image} onChange={image => setForm({ ...form, image })} />
            <TextField label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} autoFocus />
            <TextField select label="Boutique" value={form.boutiqueId} onChange={e => setForm({ ...form, boutiqueId: e.target.value })}>
              {boutiques.map(b => <MenuItem key={b.id} value={b.id}>{b.name}</MenuItem>)}
            </TextField>
            <TextField select label="Service" value={form.itemId} onChange={e => setForm({ ...form, itemId: e.target.value })}>
              {SERVICE_ITEMS.map(i => <MenuItem key={i.id} value={i.id}>{i.name}</MenuItem>)}
            </TextField>
            <TextField label="From price (₹)" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value.replace(/\D/g, '').slice(0, 5)) })} />
          </>
        )}
      </FormDialog>
      <ConfirmDialog open={!!del} title={del ? `Delete “${del.title}”?` : ''} message="It disappears from the lookbook." confirmLabel="Delete" danger onClose={() => setDel(null)} onConfirm={() => { if (del) void put('looks', looks.filter(x => x.id !== del.id)); }} />
    </>
  );
}

function Searches({ content, put, saving }: TabProps) {
  const dispatch = useAppDispatch();
  const searches = content.popularSearches;
  const [text, setText] = useState('');
  const add = () => {
    const t = text.trim();
    if (!t) return;
    if (searches.some(s => s.toLowerCase() === t.toLowerCase())) {
      dispatch(notify({ message: `“${t}” is already in popular searches`, severity: 'warning' }));
      return;
    }
    if (searches.length >= CONTENT_LIMITS.popularSearches) {
      dispatch(notify({ message: `At most ${CONTENT_LIMITS.popularSearches} popular searches · remove one first`, severity: 'warning' }));
      return;
    }
    void put('popularSearches', [...searches, t]).then(ok => ok && setText(''));
  };
  return (
    <SectionCard title="Popular searches" subtitle="Chips customers see in Search before they type.">
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
        {searches.map(s => <Chip key={s} label={s} disabled={saving} onDelete={() => void put('popularSearches', searches.filter(x => x !== s))} />)}
      </Stack>
      <Stack direction="row" spacing={1}>
        <TextField label="Add a search" value={text} onChange={e => setText(e.target.value.slice(0, CONTENT_LIMITS.searchMax))} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <Button variant="contained" onClick={add} disabled={text.trim().length < 2 || saving}>Add</Button>
      </Stack>
    </SectionCard>
  );
}

function Faqs({ content, put, saving }: TabProps) {
  const faqs = content.faqs;
  const [form, setForm] = useState<Faq | null>(null);
  const [del, setDel] = useState<Faq | null>(null);
  const group = (app: Faq['app']) => faqs.filter(f => f.app === app);
  return (
    <Stack spacing={2.5}>
      {(['customer', 'partner'] as const).map(app => (
        <SectionCard key={app} title={app === 'customer' ? 'Customer app & website' : 'Partner app'} action={<Button startIcon={<AddRoundedIcon />} onClick={() => setForm({ id: newId('faq'), app, q: '', a: '' })}>Add question</Button>} padded={false}>
          {group(app).map(f => (
            <Stack key={f.id} direction="row" spacing={2} sx={{ p: 2, borderBottom: 1, borderColor: 'divider', alignItems: 'flex-start' }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 700 }}>{f.q}</Typography>
                <Typography variant="body2" color="text.secondary">{f.a}</Typography>
              </Box>
              <Button size="small" onClick={() => setForm({ ...f })}>Edit</Button>
              <IconButton size="small" aria-label={`Delete ${f.q}`} onClick={() => setDel(f)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
            </Stack>
          ))}
          {!group(app).length && <Typography sx={{ p: 2 }} color="text.secondary">No questions yet.</Typography>}
        </SectionCard>
      ))}
      <FormDialog open={!!form} title="Question" submitLabel="Save" submitDisabled={!form || saving || form.q.trim().length < 5 || form.a.trim().length < 5} onClose={() => setForm(null)} onSubmit={() => { if (form) void put('faqs', upsert(faqs, { ...form, q: form.q.trim(), a: form.a.trim() })).then(ok => ok && setForm(null)); }}>
        {form && (
          <>
            <TextField label="Question" value={form.q} onChange={e => setForm({ ...form, q: e.target.value })} autoFocus />
            <TextField label="Answer" value={form.a} onChange={e => setForm({ ...form, a: e.target.value })} multiline minRows={3} helperText="You can write {advancePct}, {fastrackFee}, {homeVisitFee} or {cashOption} — the apps fill in today’s settings." />
          </>
        )}
      </FormDialog>
      <ConfirmDialog open={!!del} title="Delete this question?" message={del?.q} confirmLabel="Delete" danger onClose={() => setDel(null)} onConfirm={() => { if (del) void put('faqs', faqs.filter(x => x.id !== del.id)); }} />
    </Stack>
  );
}

const POLICY_LABEL: Record<keyof Content['policies'], string> = { terms: 'Terms of use', privacy: 'Privacy policy', refunds: 'Cancellation & refunds' };

/** Phone numbers: 10–13 digits (spaces, + and - allowed, e.g. +91 40 4567 8900 or 1800 123 4567). */
const SUPPORT_PHONE = /^\+?[\d\s-]{10,16}$/;

function supportProblem(s: Content['support']): string {
  if (!SUPPORT_PHONE.test(s.phone.trim())) return 'Customer helpline: enter a valid phone number';
  if (!SUPPORT_PHONE.test(s.whatsapp.trim())) return 'WhatsApp number: enter a valid phone number';
  if (!EMAIL_PATTERN.test(s.email.trim())) return 'Support email: enter a valid email, like help@yourshop.in';
  if (!SUPPORT_PHONE.test(s.partnerPhone.trim())) return 'Partner helpline: enter a valid phone number';
  return '';
}

function Support({ content, put, saving }: TabProps) {
  const dispatch = useAppDispatch();
  const [support, setS] = useState<Content['support']>(content.support);
  const [policies, setP] = useState<Content['policies']>(content.policies);
  return (
    <Stack spacing={2.5}>
      <SectionCard title="Support contacts" subtitle="Shown on Help pages and order screens." action={<Button variant="contained" disabled={saving || JSON.stringify(support) === JSON.stringify(content.support)} onClick={() => {
        const bad = supportProblem(support);
        if (bad) { dispatch(notify({ message: bad, severity: 'error' })); return; }
        void put('support', { phone: support.phone.trim(), whatsapp: support.whatsapp.trim(), email: support.email.trim(), partnerPhone: support.partnerPhone.trim() });
      }}>Save</Button>}>
        <Grid container spacing={2}>
          {([['phone', 'Customer helpline'], ['whatsapp', 'WhatsApp number'], ['email', 'Support email'], ['partnerPhone', 'Partner helpline']] as const).map(([k, label]) => (
            <Grid key={k} size={{ xs: 12, md: 6 }}>
              <TextField fullWidth label={label} value={support[k]} onChange={e => setS({ ...support, [k]: e.target.value })} />
            </Grid>
          ))}
        </Grid>
      </SectionCard>
      <SectionCard title="Policies" subtitle="Terms, privacy and refund policy shown in the apps." action={<Button variant="contained" disabled={saving || JSON.stringify(policies) === JSON.stringify(content.policies)} onClick={() => {
        const empty = (Object.entries(policies) as [keyof Content['policies'], string][]).find(([, v]) => v.trim().length < 20);
        if (empty) { dispatch(notify({ message: `${POLICY_LABEL[empty[0]]} is too short · write at least 20 characters`, severity: 'error' })); return; }
        void put('policies', { terms: policies.terms.trim(), privacy: policies.privacy.trim(), refunds: policies.refunds.trim() });
      }}>Save</Button>}>
        <Stack spacing={2}>
          {([['terms', 'Terms of use'], ['privacy', 'Privacy policy'], ['refunds', 'Cancellation & refunds']] as const).map(([k, label]) => (
            <TextField key={k} label={label} value={policies[k]} onChange={e => setP({ ...policies, [k]: e.target.value })} multiline minRows={3} />
          ))}
        </Stack>
      </SectionCard>
    </Stack>
  );
}

export default function ContentPage() {
  const [sp, setSp] = useSearchParams();
  const tab: TabId = (TABS as readonly string[]).includes(sp.get('tab') ?? '') ? (sp.get('tab') as TabId) : 'banners';
  const query = useGetContentQuery(undefined, { refetchOnMountOrArgChange: true });
  const [save, saving] = useSaveContentMutation();
  const put: Put = (section, value) => save({ section, value }).unwrap().then(() => true, (e: ApiFailure) => e.code === 'no_change');
  const content = query.data;
  const props = content && { content, put, saving: saving.isLoading };
  return (
    <>
      <PageHeader title="App content" subtitle="What customers see in the app and website: banners, categories, lookbook, search chips, help and policies." />
      <HelpNote>Changes here show in the customer app, website and partner app the next time they open — no app update needed.</HelpNote>
      <Tabs value={tab} onChange={(_, v: TabId) => setSp(v === 'banners' ? {} : { tab: v }, { replace: true })} variant="scrollable" sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map(t => <Tab key={t} value={t} label={TAB_LABEL[t]} />)}
      </Tabs>
      {!props ? (
        query.isError ? (
          <SectionCard title="We couldn’t load the app content">
            <Typography color="text.secondary" sx={{ mb: 2 }}>Please check the connection and try again.</Typography>
            <Button variant="contained" onClick={() => void query.refetch()}>Try again</Button>
          </SectionCard>
        ) : (
          <PageLoader kind="formBody" />
        )
      ) : (
        <>
          {tab === 'banners' && <Banners {...props} />}
          {tab === 'categories' && <Categories {...props} />}
          {tab === 'looks' && <Looks {...props} />}
          {tab === 'searches' && <Searches {...props} />}
          {tab === 'faqs' && <Faqs {...props} />}
          {tab === 'support' && <Support {...props} />}
        </>
      )}
    </>
  );
}
