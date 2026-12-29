import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { Button, Switch, TextField } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAddAgentMutation, useListAgentsQuery, useListDressOrdersQuery, useUpdateAgentMutation } from '../../api';
import { useAccess } from '../../access/access';
import type { ApiFailure } from '../../api/baseQuery';
import { ActiveChip, DataTable, FormDialog, HelpNote, ListToolbar, PageHeader, type Column } from '../../components/common';
import type { DeliveryAgentView } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { PHONE_PATTERN, phoneLabel } from '../../utils/format';
import { useAppSelector } from '../../store/hooks';

type Form = { id: string; name: string; phone: string; area: string; vehicle: string };
const EMPTY: Form = { id: '', name: '', phone: '', area: '', vehicle: '' };

export default function AgentsPage() {
  const partnersOn = useAppSelector(s => s.settings.deliveryPartners);
  const list = useListParams(['active']);
  const { params } = list;
  const agents = useListAgentsQuery({ search: params.search, ...params.filters, page: params.page, limit: params.limit }, { refetchOnMountOrArgChange: true });
  const [addAgent, adding] = useAddAgentMutation();
  const [updateAgent, updating] = useUpdateAgentMutation();
  // Parcels a delivery partner holds now: packed (assigned, waiting for pickup) or on the way.
  const parcels = useListDressOrdersQuery({ status: 'packed,shipped', limit: 100 }, { refetchOnMountOrArgChange: true, skip: !useAccess().can('dressOrders') });
  const [form, setForm] = useState<Form | null>(null);
  const [takenPhone, setTakenPhone] = useState('');
  const busy = (id: string) => (parcels.data?.items ?? []).filter(o => o.agent?.id === id).length;
  const phoneTaken = !!form && !!takenPhone && form.phone === takenPhone;
  const invalid = !form || form.name.trim().length < 2 || !PHONE_PATTERN.test(form.phone) || phoneTaken || form.area.trim().length < 2 || form.vehicle.trim().length < 2;

  const columns: Column<DeliveryAgentView>[] = [
    { key: 'name', label: 'Name', render: a => <b>{a.name}</b> },
    { key: 'phone', label: 'Mobile', render: a => phoneLabel(a.phone) },
    { key: 'area', label: 'Area', render: a => a.area },
    { key: 'vehicle', label: 'Vehicle', render: a => a.vehicle || '–' },
    { key: 'busy', label: 'Parcels now', align: 'right', render: a => busy(a.id) },
    { key: 'status', label: 'Status', render: a => <ActiveChip active={a.active} on="Working" off="Off" /> },
    {
      key: 'toggle',
      label: 'On duty',
      align: 'right',
      render: a => (
        <Switch
          checked={a.active}
          disabled={updating.isLoading}
          onClick={e => e.stopPropagation()}
          onChange={() => void updateAgent({ id: a.id, active: !a.active }).unwrap().catch(() => undefined)}
          slotProps={{ input: { 'aria-label': `${a.name} on duty` } }}
        />
      ),
    },
  ];

  const save = async () => {
    if (!form) return;
    const body = { name: form.name.trim(), phone: form.phone, area: form.area.trim(), vehicle: form.vehicle.trim() };
    try {
      if (form.id) await updateAgent({ id: form.id, ...body }).unwrap();
      else await addAgent(body).unwrap();
      setForm(null);
    } catch (e) {
      if ((e as ApiFailure).code === 'phone_taken') setTakenPhone(form.phone);
    }
  };

  return (
    <>
      <PageHeader
        title="Delivery partners"
        subtitle="Our people who pick up dress parcels and tailoring orders from boutiques and deliver them."
        actions={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setTakenPhone(''); setForm({ ...EMPTY }); }}>Add delivery partner</Button>}
      />
      {!partnersOn && (
        <HelpNote>
          Delivery partners are switched off, so boutiques make every trip themselves. Turn them on in <Link to="/settings">Settings</Link> to hand orders to the partners below.
        </HelpNote>
      )}
      <HelpNote>Only partners who are on duty can be given an order. Boutiques pick one when they hand over a finished order.</HelpNote>
      <ListToolbar
        {...list}
        total={agents.data?.meta.total ?? 0}
        noun="delivery partners"
        searchPlaceholder="Search name, phone, area…"
        filters={[{ name: 'active', label: 'Status', options: [{ value: 'yes', label: 'Working' }, { value: 'no', label: 'Off' }] }]}
      />
      <DataTable
        columns={columns}
        rows={agents.data?.items ?? []}
        rowKey={a => a.id}
        total={agents.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={a => { setTakenPhone(''); setForm({ id: a.id, name: a.name, phone: a.phone, area: a.area, vehicle: a.vehicle }); }}
        empty={list.active ? 'No delivery partners match.' : 'No delivery partners yet. Add the first one.'}
        loading={agents.isFetching && !agents.currentData}
      />
      <FormDialog
        open={!!form}
        title={form?.id ? 'Edit delivery partner' : 'Add delivery partner'}
        submitLabel="Save"
        submitDisabled={invalid || adding.isLoading || updating.isLoading}
        onClose={() => setForm(null)}
        onSubmit={() => void save()}
      >
        <TextField label="Name" value={form?.name ?? ''} onChange={e => setForm(f => f && { ...f, name: e.target.value })} autoFocus />
        <TextField label="Mobile" value={form?.phone ?? ''} onChange={e => setForm(f => f && { ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} error={phoneTaken} helperText={phoneTaken ? 'Another partner has this number' : ''} />
        <TextField label="Area" value={form?.area ?? ''} onChange={e => setForm(f => f && { ...f, area: e.target.value })} />
        <TextField label="Vehicle" value={form?.vehicle ?? ''} onChange={e => setForm(f => f && { ...f, vehicle: e.target.value })} helperText="e.g. Bike · TS09 EK 4521" />
      </FormDialog>
    </>
  );
}
