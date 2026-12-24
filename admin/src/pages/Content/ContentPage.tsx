import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { Box, Button, Card, CardContent, CardMedia, Chip, Grid, IconButton, MenuItem, Stack, Switch, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ActiveChip, ConfirmDialog, FormDialog, HelpNote, PageHeader, SectionCard } from '../../components/common';
import { SERVICE_ITEMS } from '../../contract';
import { images } from '../../data/images';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { removeItem, saveItem, setPolicies, setPopularSearches, setSupport, toggleItem, updateShopCategory } from '../../store/slices/content';
import { notify } from '../../store/slices/ui';
import type { Banner, Content, Faq, Look } from '../../types/models';
import { EMAIL_PATTERN, inr } from '../../utils/format';
import { PhotoPicker } from './PhotoPicker';

const TABS = ['banners', 'categories', 'looks', 'searches', 'faqs', 'support'] as const;
type TabId = (typeof TABS)[number];
const TAB_LABEL: Record<TabId, string> = { banners: 'Home banners', categories: 'Shop categories', looks: 'Lookbook', searches: 'Popular searches', faqs: 'Help & FAQ', support: 'Support & policies' };

function Banners() {
  const dispatch = useAppDispatch();
  const banners = useAppSelector(s => s.content.banners);
  const [form, setForm] = useState<Banner | null>(null);
  const [del, setDel] = useState<Banner | null>(null);
  return (
    <>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
        <Typography color="text.secondary">Banners at the top of the customer app and website home page, in this order.</Typography>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setForm({ id: `bn-${banners.length + 1}`, title: '', subtitle: '', image: images.banners.hero, link: '/', active: true })}>Add banner</Button>
      </Stack>
      <Grid container spacing={2}>
        {banners.map(b => (
          <Grid key={b.id} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card variant="outlined" sx={{ height: '100%', opacity: b.active ? 1 : 0.6 }}>
              <CardMedia component="img" image={b.image} alt="" sx={{ height: 130, objectFit: 'cover' }} />
              <CardContent>
                <Typography sx={{ fontWeight: 700 }}>{b.title}</Typography>
                <Typography variant="body2" color="text.secondary">{b.subtitle}</Typography>
                <Typography variant="caption" color="text.secondary">Opens {b.link}</Typography>
                <Stack direction="row" sx={{ mt: 1, alignItems: 'center', justifyContent: 'space-between' }}>
                  <Switch checked={b.active} onChange={() => { dispatch(toggleItem({ list: 'banners', id: b.id })); dispatch(notify({ message: `Banner “${b.title}” ${b.active ? 'hidden from' : 'shown on'} the home page`, severity: b.active ? 'info' : 'success' })); }} slotProps={{ input: { 'aria-label': `Show ${b.title}` } }} />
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
      <FormDialog open={!!form} title={form && banners.some(b => b.id === form.id) ? 'Edit banner' : 'Add banner'} submitLabel="Save" submitDisabled={!form || form.title.trim().length < 3 || !form.link.startsWith('/')} onClose={() => setForm(null)} onSubmit={() => { if (form) { dispatch(saveItem({ list: 'banners', item: { ...form, title: form.title.trim() } })); dispatch(notify({ message: `Banner “${form.title.trim()}” saved` })); setForm(null); } }}>
        {form && (
          <>
            <PhotoPicker src={form.image} onChange={image => setForm({ ...form, image })} />
            <TextField label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} autoFocus />
            <TextField label="Subtitle" value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} />
            <TextField select label="Opens" value={form.link} onChange={e => setForm({ ...form, link: e.target.value })}>
              {['/', '/tailoring', '/boutiques', '/shop', '/festive', '/partner'].map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </TextField>
          </>
        )}
      </FormDialog>
      <ConfirmDialog open={!!del} title={del ? `Delete “${del.title}”?` : ''} message="It disappears from the home page. To hide it for a while, switch it off instead." confirmLabel="Delete" danger onClose={() => setDel(null)} onConfirm={() => { if (del) { dispatch(removeItem({ list: 'banners', id: del.id })); dispatch(notify({ message: `Banner “${del.title}” deleted`, severity: 'info' })); } }} />
    </>
  );
}

function Categories() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(s => s.content.shopCategories);
  return (
    <>
      <Typography color="text.secondary" sx={{ mb: 2 }}>“Shop by category” tiles in Shop Now. Boutiques pick one of these for every dress.</Typography>
      <Grid container spacing={2}>
        {categories.map(c => (
          <Grid key={c.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <SectionCard title={c.name} action={<ActiveChip active={c.active} on="Shown" off="Hidden" />}>
              <Stack spacing={1.5}>
                <PhotoPicker src={c.image} onChange={image => { dispatch(updateShopCategory({ id: c.id, patch: { image } })); dispatch(notify({ message: `${c.name}: photo changed` })); }} />
                <Stack direction="row" spacing={1}>
                  <TextField
                    label="Name"
                    defaultValue={c.name}
                    size="small"
                    onBlur={e => { const name = e.target.value.trim(); if (name.length >= 3 && name !== c.name) { dispatch(updateShopCategory({ id: c.id, patch: { name } })); dispatch(notify({ message: `Category renamed to ${name}` })); } }}
                  />
                  <Switch checked={c.active} onChange={(_, on) => { dispatch(updateShopCategory({ id: c.id, patch: { active: on } })); dispatch(notify({ message: `${c.name} ${on ? 'shown in' : 'hidden from'} the shop`, severity: on ? 'success' : 'info' })); }} slotProps={{ input: { 'aria-label': `Show ${c.name}` } }} />
                </Stack>
              </Stack>
            </SectionCard>
          </Grid>
        ))}
      </Grid>
    </>
  );
}

function Looks() {
  const dispatch = useAppDispatch();
  const looks = useAppSelector(s => s.content.looks);
  const allBoutiques = useAppSelector(s => s.boutiques);
  const boutiques = useMemo(() => allBoutiques.filter(b => b.status === 'approved'), [allBoutiques]);
  const [form, setForm] = useState<Look | null>(null);
  const [del, setDel] = useState<Look | null>(null);
  return (
    <>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
        <Typography color="text.secondary">Style inspiration. “Get this stitched” starts a booking at that boutique with this photo as the reference.</Typography>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setForm({ id: `look-${looks.length + 1}`, title: '', boutiqueId: boutiques[0]?.id ?? '', itemId: 'blouse', price: 700, image: images.looks.greenSilk, active: true })}>Add look</Button>
      </Stack>
      <Grid container spacing={2}>
        {looks.map(l => (
          <Grid key={l.id} size={{ xs: 6, sm: 4, lg: 3 }}>
            <Card variant="outlined" sx={{ opacity: l.active ? 1 : 0.6 }}>
              <CardMedia component="img" image={l.image} alt="" sx={{ height: 170, objectFit: 'cover' }} />
              <CardContent>
                <Typography sx={{ fontWeight: 700 }}>{l.title}</Typography>
                <Typography variant="caption" color="text.secondary">{boutiques.find(b => b.id === l.boutiqueId)?.name} · from {inr(l.price)}</Typography>
                <Stack direction="row" sx={{ mt: 1, alignItems: 'center', justifyContent: 'space-between' }}>
                  <Switch checked={l.active} onChange={() => { dispatch(toggleItem({ list: 'looks', id: l.id })); dispatch(notify({ message: `Look “${l.title}” ${l.active ? 'hidden from' : 'shown in'} the lookbook`, severity: l.active ? 'info' : 'success' })); }} slotProps={{ input: { 'aria-label': `Show ${l.title}` } }} />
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
      <FormDialog open={!!form} title="Look" submitLabel="Save" submitDisabled={!form || form.title.trim().length < 3 || !form.boutiqueId} onClose={() => setForm(null)} onSubmit={() => { if (form) { dispatch(saveItem({ list: 'looks', item: { ...form, title: form.title.trim() } })); dispatch(notify({ message: `Look “${form.title.trim()}” saved` })); setForm(null); } }}>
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
      <ConfirmDialog open={!!del} title={del ? `Delete “${del.title}”?` : ''} message="It disappears from the lookbook." confirmLabel="Delete" danger onClose={() => setDel(null)} onConfirm={() => { if (del) { dispatch(removeItem({ list: 'looks', id: del.id })); dispatch(notify({ message: `Look “${del.title}” deleted`, severity: 'info' })); } }} />
    </>
  );
}

function Searches() {
  const dispatch = useAppDispatch();
  const searches = useAppSelector(s => s.content.popularSearches);
  const [text, setText] = useState('');
  const add = () => {
    const t = text.trim();
    if (!t) return;
    if (searches.some(s => s.toLowerCase() === t.toLowerCase())) {
      dispatch(notify({ message: `“${t}” is already in popular searches`, severity: 'warning' }));
      return;
    }
    dispatch(setPopularSearches([...searches, t]));
    dispatch(notify({ message: `“${t}” added to popular searches` }));
    setText('');
  };
  return (
    <SectionCard title="Popular searches" subtitle="Chips customers see in Search before they type.">
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
        {searches.map(s => <Chip key={s} label={s} onDelete={() => { dispatch(setPopularSearches(searches.filter(x => x !== s))); dispatch(notify({ message: `“${s}” removed from popular searches`, severity: 'info' })); }} />)}
      </Stack>
      <Stack direction="row" spacing={1}>
        <TextField label="Add a search" value={text} onChange={e => setText(e.target.value.slice(0, 24))} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <Button variant="contained" onClick={add} disabled={!text.trim()}>Add</Button>
      </Stack>
    </SectionCard>
  );
}

function Faqs() {
  const dispatch = useAppDispatch();
  const faqs = useAppSelector(s => s.content.faqs);
  const [form, setForm] = useState<Faq | null>(null);
  const [del, setDel] = useState<Faq | null>(null);
  const group = (app: Faq['app']) => faqs.filter(f => f.app === app);
  return (
    <Stack spacing={2.5}>
      {(['customer', 'partner'] as const).map(app => (
        <SectionCard key={app} title={app === 'customer' ? 'Customer app & website' : 'Partner app'} action={<Button startIcon={<AddRoundedIcon />} onClick={() => setForm({ id: `f-${Date.now()}`, app, q: '', a: '' })}>Add question</Button>} padded={false}>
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
      <FormDialog open={!!form} title="Question" submitLabel="Save" submitDisabled={!form || form.q.trim().length < 5 || form.a.trim().length < 5} onClose={() => setForm(null)} onSubmit={() => { if (form) { dispatch(saveItem({ list: 'faqs', item: { ...form, q: form.q.trim(), a: form.a.trim() } })); dispatch(notify({ message: 'Help question saved' })); setForm(null); } }}>
        {form && (
          <>
            <TextField label="Question" value={form.q} onChange={e => setForm({ ...form, q: e.target.value })} autoFocus />
            <TextField label="Answer" value={form.a} onChange={e => setForm({ ...form, a: e.target.value })} multiline minRows={3} />
          </>
        )}
      </FormDialog>
      <ConfirmDialog open={!!del} title="Delete this question?" message={del?.q} confirmLabel="Delete" danger onClose={() => setDel(null)} onConfirm={() => { if (del) { dispatch(removeItem({ list: 'faqs', id: del.id })); dispatch(notify({ message: 'Help question deleted', severity: 'info' })); } }} />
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

function Support() {
  const dispatch = useAppDispatch();
  const content = useAppSelector(s => s.content);
  const [support, setS] = useState<Content['support']>(content.support);
  const [policies, setP] = useState<Content['policies']>(content.policies);
  return (
    <Stack spacing={2.5}>
      <SectionCard title="Support contacts" subtitle="Shown on Help pages and order screens." action={<Button variant="contained" disabled={JSON.stringify(support) === JSON.stringify(content.support)} onClick={() => {
        const bad = supportProblem(support);
        if (bad) { dispatch(notify({ message: bad, severity: 'error' })); return; }
        dispatch(setSupport(support));
        dispatch(notify({ message: 'Support contacts saved · shown in all apps' }));
      }}>Save</Button>}>
        <Grid container spacing={2}>
          {([['phone', 'Customer helpline'], ['whatsapp', 'WhatsApp number'], ['email', 'Support email'], ['partnerPhone', 'Partner helpline']] as const).map(([k, label]) => (
            <Grid key={k} size={{ xs: 12, md: 6 }}>
              <TextField fullWidth label={label} value={support[k]} onChange={e => setS({ ...support, [k]: e.target.value })} />
            </Grid>
          ))}
        </Grid>
      </SectionCard>
      <SectionCard title="Policies" subtitle="Terms, privacy and refund policy shown in the apps." action={<Button variant="contained" disabled={JSON.stringify(policies) === JSON.stringify(content.policies)} onClick={() => {
        const empty = (Object.entries(policies) as [keyof Content['policies'], string][]).find(([, v]) => v.trim().length < 20);
        if (empty) { dispatch(notify({ message: `${POLICY_LABEL[empty[0]]} is too short · write at least 20 characters`, severity: 'error' })); return; }
        dispatch(setPolicies(policies));
        dispatch(notify({ message: 'Policies saved · shown in all apps' }));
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
  return (
    <>
      <PageHeader title="App content" subtitle="What customers see in the app and website: banners, categories, lookbook, search chips, help and policies." />
      <HelpNote>Changes here show in the customer app, website and partner app (once connected to the server) — no app update needed.</HelpNote>
      <Tabs value={tab} onChange={(_, v: TabId) => setSp(v === 'banners' ? {} : { tab: v }, { replace: true })} variant="scrollable" sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map(t => <Tab key={t} value={t} label={TAB_LABEL[t]} />)}
      </Tabs>
      {tab === 'banners' && <Banners />}
      {tab === 'categories' && <Categories />}
      {tab === 'looks' && <Looks />}
      {tab === 'searches' && <Searches />}
      {tab === 'faqs' && <Faqs />}
      {tab === 'support' && <Support />}
    </>
  );
}
