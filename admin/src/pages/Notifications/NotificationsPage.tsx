import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { Button, Grid, MenuItem, Stack, TextField } from '@mui/material';
import { useState } from 'react';
import { ConfirmDialog, DataTable, HelpNote, ListToolbar, PageHeader, SectionCard, StatusChip, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { sendNotification } from '../../store/slices/notifications';
import { notify } from '../../store/slices/ui';
import type { Audience, SentNotification } from '../../types/models';
import { dateTimeLabel, nowIso } from '../../utils/format';

const AUDIENCE: Record<Audience, string> = { customers: 'All customers', boutiques: 'All boutiques', everyone: 'Everyone' };
const TITLE_MAX = 60;
const BODY_MAX = 200;

export default function NotificationsPage() {
  const dispatch = useAppDispatch();
  const sent = useAppSelector(s => s.notifications);
  const adminName = useAppSelector(s => s.ui.adminName);
  const customers = useAppSelector(s => s.customers.filter(c => c.status === 'active').length);
  const boutiques = useAppSelector(s => s.boutiques.filter(b => b.status === 'approved').length);
  const [audience, setAudience] = useState<Audience>('customers');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [confirm, setConfirm] = useState(false);
  const list = useList(sent, { search: n => [n.title, n.body], date: n => n.sentOn, filters: { audience: (n, v) => n.audience === v } }, ['audience']);
  const reach = audience === 'customers' ? customers : audience === 'boutiques' ? boutiques : customers + boutiques;
  const ok = title.trim().length >= 3 && body.trim().length >= 5;

  const columns: Column<SentNotification>[] = [
    { key: 'title', label: 'Title', render: n => <b>{n.title}</b> },
    { key: 'body', label: 'Message', render: n => n.body },
    { key: 'to', label: 'Sent to', render: n => <StatusChip label={AUDIENCE[n.audience]} tone="blue" /> },
    { key: 'on', label: 'Sent', render: n => `${dateTimeLabel(n.sentOn)} · ${n.sentBy}` },
  ];

  return (
    <>
      <PageHeader title="Send notification" subtitle="A message to customers' or boutiques' phones, sent right away." />
      <HelpNote>Messages go out once, when you press Send. Nothing is scheduled or repeated.</HelpNote>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <SectionCard title="New message">
            <Stack spacing={2}>
              <TextField select label="Send to" value={audience} onChange={e => setAudience(e.target.value as Audience)} helperText={`${reach} people`}>
                {(Object.keys(AUDIENCE) as Audience[]).map(a => <MenuItem key={a} value={a}>{AUDIENCE[a]}</MenuItem>)}
              </TextField>
              <TextField label="Title" value={title} onChange={e => setTitle(e.target.value.slice(0, TITLE_MAX))} helperText={`${title.length}/${TITLE_MAX}`} />
              <TextField label="Message" value={body} onChange={e => setBody(e.target.value.slice(0, BODY_MAX))} multiline minRows={3} helperText={`${body.length}/${BODY_MAX}`} />
              <Button variant="contained" startIcon={<SendRoundedIcon />} disabled={!ok} onClick={() => setConfirm(true)}>Send now</Button>
            </Stack>
          </SectionCard>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <ListToolbar {...list} noun="sent messages" searchPlaceholder="Search sent messages…" dates filters={[{ name: 'audience', label: 'Sent to', options: (Object.keys(AUDIENCE) as Audience[]).map(a => ({ value: a, label: AUDIENCE[a] })) }]} />
          <DataTable columns={columns} rows={list.rows} rowKey={n => n.id} total={list.total} page={list.params.page} limit={list.params.limit} onPage={page => list.set({ page })} onLimit={limit => list.set({ limit })} />
        </Grid>
      </Grid>
      <ConfirmDialog
        open={confirm}
        title={`Send to ${AUDIENCE[audience].toLowerCase()}?`}
        message={`“${title.trim()}” goes to ${reach} people now. It can’t be undone.`}
        confirmLabel="Send"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          dispatch(sendNotification({ id: `n-${sent.length + 1}`, audience, title: title.trim(), body: body.trim(), sentOn: nowIso(), sentBy: adminName }));
          dispatch(notify({ message: `Notification “${title.trim()}” sent to ${reach} people` }));
          setTitle('');
          setBody('');
        }}
      />
    </>
  );
}
