import AddBusinessRoundedIcon from '@mui/icons-material/AddBusinessRounded';
import { Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ActiveChip, BoutiqueStatusChip, DataTable, HelpNote, ListToolbar, PageHeader, Thumb, type Column } from '../../components/common';
import { rateCardOf } from '../../contract';
import { images } from '../../data/images';
import { useList } from '../../hooks/useList';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addBoutique } from '../../store/slices/boutiques';
import { notify } from '../../store/slices/ui';
import type { Boutique } from '../../types/models';
import { dateLabel, inr, nowIso } from '../../utils/format';
import { BoutiqueFormDialog } from './BoutiqueFormDialog';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Waiting approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'blocked', label: 'Blocked' },
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function BoutiquesPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const boutiques = useAppSelector(s => s.boutiques);
  const settings = useAppSelector(s => s.settings);
  const [adding, setAdding] = useState(false);
  const list = useList(
    boutiques,
    {
      search: b => [b.name, b.owner, b.phone, b.area, b.address, b.email],
      date: b => b.joinedOn,
      filters: { status: (b, v) => b.status === v, online: (b, v) => (v === 'yes' ? b.online : !b.online) },
    },
    ['status', 'online'],
  );

  const columns: Column<Boutique>[] = [
    {
      key: 'name',
      label: 'Boutique',
      render: b => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Thumb src={b.image} name={b.name} />
          <div>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{b.name}</Typography>
            <Typography variant="caption" color="text.secondary">{b.owner} · {b.phone}</Typography>
          </div>
        </Stack>
      ),
    },
    { key: 'area', label: 'Area', render: b => b.area },
    { key: 'status', label: 'Status', render: b => <BoutiqueStatusChip status={b.status} /> },
    { key: 'online', label: 'Taking orders', render: b => (b.status === 'approved' ? <ActiveChip active={b.online} on="Online" off="Offline" /> : '–') },
    { key: 'rating', label: 'Rating', align: 'right', render: b => (b.reviews ? `${b.rating}★` : '–') },
    { key: 'orders', label: 'Orders done', align: 'right', render: b => b.ordersDone.toLocaleString('en-IN') },
    { key: 'pct', label: 'Dress commission', align: 'right', render: b => `${b.dressCommissionPct}%` },
    { key: 'wallet', label: 'Wallet', align: 'right', render: b => inr(b.wallet) },
    { key: 'joined', label: 'Joined', render: b => dateLabel(b.joinedOn) },
  ];

  return (
    <>
      <PageHeader
        title="Boutiques"
        subtitle="Partner boutiques: approve sign-ups, set their dress commission, prices, and see their orders and wallet."
        actions={
          <Button variant="contained" startIcon={<AddBusinessRoundedIcon />} onClick={() => setAdding(true)}>
            Add boutique
          </Button>
        }
      />
      <HelpNote>
        Boutique self sign-up is <b>{settings.vendorSelfSignup ? 'ON' : 'OFF'}</b>.{' '}
        {settings.vendorSelfSignup ? 'New boutiques can sign up in the partner app and wait here for your approval.' : 'Only you can add boutiques.'}{' '}
        <Link to="/settings">Change in Settings</Link>
      </HelpNote>
      <ListToolbar
        {...list}
        noun="boutiques"
        searchPlaceholder="Search boutique, owner, phone, area…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: STATUS_OPTIONS },
          { name: 'online', label: 'Taking orders', options: [{ value: 'yes', label: 'Online' }, { value: 'no', label: 'Offline' }] },
        ]}
      />
      <DataTable
        columns={columns}
        rows={list.rows}
        rowKey={b => b.id}
        total={list.total}
        page={list.params.page}
        limit={list.params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={b => navigate(`/boutiques/${b.id}`)}
        empty="No boutiques match."
      />
      {adding && (
        <BoutiqueFormDialog
          open
          isNew
          initial={{ name: '', owner: '', phone: '', email: '', area: '', address: '', since: 2020, dressCommissionPct: settings.defaultDressCommissionPct, bank: { name: '', account: '', ifsc: '' } }}
          takenPhones={boutiques.map(b => b.phone)}
          onClose={() => setAdding(false)}
          onSave={f => {
            let id = slug(f.name);
            if (boutiques.some(b => b.id === id)) id = `${id}-${boutiques.length + 1}`;
            dispatch(
              addBoutique({
                ...f,
                id,
                image: images.boutiques.inside,
                joinedOn: nowIso(),
                status: 'approved',
                online: false,
                rating: 0,
                reviews: 0,
                ordersDone: 0,
                rateCard: rateCardOf(id),
                kyc: [
                  { id: 'aadhaar-front', title: 'Aadhaar card (front)', status: 'missing' },
                  { id: 'aadhaar-back', title: 'Aadhaar card (back)', status: 'missing' },
                  { id: 'shop-front', title: 'Shop front photo', status: 'missing' },
                  { id: 'shop-inside', title: 'Inside shop photo', status: 'missing' },
                  { id: 'gst', title: 'GST certificate (optional)', status: 'missing' },
                ],
                galleryCount: 0,
                wallet: 0,
                withdrawalsThisWeek: 0,
              }),
            );
            dispatch(notify({ message: `${f.name} added and approved · ${f.owner} can log in to the partner app` }));
            setAdding(false);
            navigate(`/boutiques/${id}`);
          }}
        />
      )}
    </>
  );
}
