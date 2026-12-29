import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { Button, Grid, MenuItem, Stack, TextField } from '@mui/material';
import { useState } from 'react';
import { useBroadcastReachQuery, useListBroadcastsQuery, useSendBroadcastMutation } from '../../api';
import { ConfirmDialog, DataTable, HelpNote, ListToolbar, PageHeader, SectionCard, StatusChip, type Column } from '../../components/common';
import { BROADCAST_AUDIENCES, BROADCAST_LIMITS, type BroadcastAudience, type BroadcastView } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { dateTimeLabel } from '../../utils/format';

const AUDIENCE: Record<BroadcastAudience, string> = { customers: 'All customers', boutiques: 'All boutiques', everyone: 'Everyone' };
const { titleMin, titleMax, bodyMin, bodyMax } = BROADCAST_LIMITS;
const people = (n: number) => `${n.toLocaleString('en-IN')} ${n === 1 ? 'person' : 'people'}`;

/** Admin → Send notification: one message to phones and in-app lists, sent when the admin presses Send (from the API). */
export default function NotificationsPage() {
  const list = useListParams(['audience']);
  const { params } = list;
  const sent = useListBroadcastsQuery(
    { search: params.search, audience: params.filters.audience, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const reachOf = useBroadcastReachQuery(undefined, { refetchOnMountOrArgChange: true }).data;
  const [send, sending] = useSendBroadcastMutation();
  const [audience, setAudience] = useState<BroadcastAudience>('customers');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [confirm, setConfirm] = useState(false);
  const reach = reachOf?.[audience] ?? 0;
  const ok = title.trim().length >= titleMin && body.trim().length >= bodyMin && !sending.isLoading;

  const columns: Column<BroadcastView>[] = [
    { key: 'title', label: 'Title', render: n => <b>{n.title}</b> },
    { key: 'body', label: 'Message', render: n => n.body },
    { key: 'to', label: 'Sent to', render: n => <StatusChip label={`${AUDIENCE[n.audience]} · ${n.reach.toLocaleString('en-IN')}`} tone="blue" /> },
    { key: 'on', label: 'Sent', render: n => `${dateTimeLabel(n.sentAt)} · ${n.sentBy}` },
  ];

  return (
    <>
      <PageHeader title="Send notification" subtitle="A message to customers' or boutiques' phones, sent right away." />
      <HelpNote>
        Messages go out once, when you press Send. Nothing is scheduled or repeated. It also shows in each person’s notification list. Customers who turned order updates off see it
        in the app only.
      </HelpNote>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <SectionCard title="New message">
            <Stack spacing={2}>
              <TextField select label="Send to" value={audience} onChange={e => setAudience(e.target.value as BroadcastAudience)} helperText={reachOf ? people(reach) : 'Counting…'}>
                {BROADCAST_AUDIENCES.map(a => (
                  <MenuItem key={a} value={a}>
                    {AUDIENCE[a]}
                  </MenuItem>
                ))}
              </TextField>
              <TextField label="Title" value={title} onChange={e => setTitle(e.target.value.slice(0, titleMax))} helperText={`${title.length}/${titleMax}`} />
              <TextField label="Message" value={body} onChange={e => setBody(e.target.value.slice(0, bodyMax))} multiline minRows={3} helperText={`${body.length}/${bodyMax}`} />
              <Button variant="contained" startIcon={<SendRoundedIcon />} disabled={!ok} onClick={() => setConfirm(true)}>
                Send now
              </Button>
            </Stack>
          </SectionCard>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <ListToolbar
            {...list}
            total={sent.data?.meta.total ?? 0}
            noun="sent messages"
            searchPlaceholder="Search sent messages…"
            dates
            filters={[{ name: 'audience', label: 'Sent to', options: BROADCAST_AUDIENCES.map(a => ({ value: a, label: AUDIENCE[a] })) }]}
          />
          <DataTable
            columns={columns}
            rows={sent.data?.items ?? []}
            rowKey={n => n.id}
            total={sent.data?.meta.total ?? 0}
            page={params.page}
            limit={params.limit}
            onPage={page => list.set({ page })}
            onLimit={limit => list.set({ limit })}
            loading={sent.isFetching && !sent.currentData}
            empty={list.active ? 'No sent messages match.' : 'Nothing sent yet.'}
          />
        </Grid>
      </Grid>
      <ConfirmDialog
        open={confirm}
        title={`Send to ${AUDIENCE[audience].toLowerCase()}?`}
        message={`“${title.trim()}” goes to ${people(reach)} now. It can’t be undone.`}
        confirmLabel="Send"
        onClose={() => setConfirm(false)}
        onConfirm={async () => {
          // The snackbar shows the server's sentence ("Notification sent to 2 people.").
          const r = await send({ audience, title: title.trim(), body: body.trim() });
          if (!('error' in r)) {
            setTitle('');
            setBody('');
          }
        }}
      />
    </>
  );
}
