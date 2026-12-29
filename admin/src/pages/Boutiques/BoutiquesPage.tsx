import AddBusinessRoundedIcon from '@mui/icons-material/AddBusinessRounded';
import { Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAddBoutiqueMutation, useListBoutiquesQuery, type ApiBoutique } from '../../api';
import type { ApiFailure } from '../../api/baseQuery';
import { ActiveChip, BoutiqueStatusChip, DataTable, DepositChip, HelpNote, ListToolbar, PageHeader, Thumb, type Column } from '../../components/common';
import { DEPOSIT_STATUS_LABELS, type DepositStatus } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { useAppSelector } from '../../store/hooks';
import { dateLabel, inr, phoneLabel } from '../../utils/format';
import { photoSrc } from '../../utils/photos';
import { BoutiqueFormDialog } from './BoutiqueFormDialog';
import { boutiqueBody, NO_BANK, useKeepSample } from './boutiqueData';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Waiting approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'blocked', label: 'Blocked' },
];

const DEPOSIT_OPTIONS = (Object.keys(DEPOSIT_STATUS_LABELS) as DepositStatus[]).map(value => ({ value, label: `Deposit ${DEPOSIT_STATUS_LABELS[value].toLowerCase()}` }));

export default function BoutiquesPage() {
  const navigate = useNavigate();
  const settings = useAppSelector(s => s.settings);
  const list = useListParams(['status', 'deposit', 'online']);
  const { params } = list;
  const boutiques = useListBoutiquesQuery(
    { search: params.search, ...params.filters, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const [addBoutique, adding] = useAddBoutiqueMutation();
  const keepSample = useKeepSample();
  const [open, setOpen] = useState(false);
  const [takenPhone, setTakenPhone] = useState('');
  const [takenName, setTakenName] = useState('');

  const columns: Column<ApiBoutique>[] = [
    {
      key: 'name',
      label: 'Boutique',
      render: b => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Thumb src={photoSrc(b.image)} name={b.name} />
          <div>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{b.name}</Typography>
            <Typography variant="caption" color="text.secondary">{b.ownerName} · {phoneLabel(b.phone)}</Typography>
          </div>
        </Stack>
      ),
    },
    { key: 'area', label: 'Area', render: b => b.area },
    { key: 'status', label: 'Status', render: b => <BoutiqueStatusChip status={b.status} /> },
    { key: 'online', label: 'Taking orders', render: b => (b.status === 'approved' ? <ActiveChip active={b.online} on="Online" off="Offline" /> : '–') },
    { key: 'rating', label: 'Rating', align: 'right', render: b => (b.reviewsCount ? `${b.rating}★` : '–') },
    { key: 'orders', label: 'Orders done', align: 'right', render: b => b.ordersDone.toLocaleString('en-IN') },
    { key: 'free', label: 'Free bookings left', align: 'right', render: b => (b.approvedAt ? b.freeBookingsLeft : '–') },
    { key: 'deposit', label: 'Deposit', render: b => (b.approvedAt && b.deposit.amount > 0 ? <DepositChip status={b.deposit.status} /> : '–') },
    { key: 'pct', label: 'Dress commission', align: 'right', render: b => `${b.dressCommissionPct ?? settings.defaultDressCommissionPct}%` },
    { key: 'wallet', label: 'Wallet', align: 'right', render: b => (b.walletBalance < 0 ? `−${inr(-b.walletBalance)}` : inr(b.walletBalance)) },
    { key: 'joined', label: 'Joined', render: b => dateLabel(b.joinedOn) },
  ];

  return (
    <>
      <PageHeader
        title="Boutiques"
        subtitle="Partner boutiques: approve sign-ups, set their dress commission, prices, and see their orders and wallet."
        actions={
          <Button variant="contained" startIcon={<AddBusinessRoundedIcon />} onClick={() => setOpen(true)}>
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
        total={boutiques.data?.meta.total ?? 0}
        noun="boutiques"
        searchPlaceholder="Search boutique, owner, phone, area…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: STATUS_OPTIONS },
          { name: 'deposit', label: 'Security deposit', options: DEPOSIT_OPTIONS },
          { name: 'online', label: 'Taking orders', options: [{ value: 'yes', label: 'Online' }, { value: 'no', label: 'Offline' }] },
        ]}
      />
      <DataTable
        columns={columns}
        rows={boutiques.data?.items ?? []}
        rowKey={b => b.id}
        total={boutiques.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={b => navigate(`/boutiques/${b.id}`)}
        empty={list.active ? 'No boutiques match. Try a different search.' : 'No boutiques yet. Add one, or they sign up in the partner app.'}
        loading={boutiques.isFetching && !boutiques.currentData}
      />
      {open && (
        <BoutiqueFormDialog
          open
          isNew
          initial={{ name: '', owner: '', phone: '', email: '', area: '', address: '', since: 2020, dressCommissionPct: settings.defaultDressCommissionPct, bank: NO_BANK }}
          takenPhone={takenPhone}
          takenName={takenName}
          saving={adding.isLoading}
          onClose={() => setOpen(false)}
          onSave={async f => {
            try {
              const b = await addBoutique(boutiqueBody(f)).unwrap();
              keepSample(b);
              setOpen(false);
              navigate(`/boutiques/${b.id}`);
            } catch (e) {
              const err = e as ApiFailure;
              if (err.code === 'phone_taken') setTakenPhone(f.phone);
              if (err.fields?.name) setTakenName(f.name.trim());
            }
          }}
        />
      )}
    </>
  );
}
