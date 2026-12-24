import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { Button, Switch, TextField } from '@mui/material';
import { useState } from 'react';
import { ActiveChip, DataTable, FormDialog, HelpNote, ListToolbar, PageHeader, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { saveAgent, toggleAgent } from '../../store/slices/agents';
import { notify } from '../../store/slices/ui';
import type { DeliveryAgent } from '../../types/models';
import { PHONE_PATTERN, phoneLabel } from '../../utils/format';

const EMPTY: DeliveryAgent = { id: '', name: '', phone: '', area: '', vehicle: '', active: true };

export default function AgentsPage() {
  const dispatch = useAppDispatch();
  const agents = useAppSelector(s => s.agents);
  const dressOrders = useAppSelector(s => s.dresses.orders);
  const [form, setForm] = useState<DeliveryAgent | null>(null);
  const list = useList(agents, { search: a => [a.name, a.phone, a.area, a.vehicle], filters: { active: (a, v) => (v === 'yes' ? a.active : !a.active) } }, ['active']);
  const busy = (id: string) => dressOrders.filter(o => o.agentId === id && (o.status === 'packed' || o.status === 'shipped')).length;
  const phoneTaken = !!form && agents.some(a => a.id !== form.id && a.phone === form.phone);
  const invalid = !form || form.name.trim().length < 2 || !PHONE_PATTERN.test(form.phone) || phoneTaken || !form.area.trim();

  const columns: Column<DeliveryAgent>[] = [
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
          onClick={e => e.stopPropagation()}
          onChange={() => { dispatch(toggleAgent(a.id)); dispatch(notify({ message: a.active ? `${a.name} is off duty · no new pickups` : `${a.name} is on duty`, severity: a.active ? 'info' : 'success' })); }}
          slotProps={{ input: { 'aria-label': `${a.name} on duty` } }}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Delivery partners" subtitle="Our people who pick up dress parcels from boutiques and deliver them (and help with tailoring deliveries)." actions={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setForm({ ...EMPTY })}>Add delivery partner</Button>} />
      <HelpNote>Only partners who are on duty can be assigned to an order.</HelpNote>
      <ListToolbar {...list} noun="delivery partners" searchPlaceholder="Search name, phone, area…" filters={[{ name: 'active', label: 'Status', options: [{ value: 'yes', label: 'Working' }, { value: 'no', label: 'Off' }] }]} />
      <DataTable columns={columns} rows={list.rows} rowKey={a => a.id} total={list.total} page={list.params.page} limit={list.params.limit} onPage={page => list.set({ page })} onLimit={limit => list.set({ limit })} onRowClick={a => setForm({ ...a })} />
      <FormDialog
        open={!!form}
        title={form?.id ? 'Edit delivery partner' : 'Add delivery partner'}
        submitLabel="Save"
        submitDisabled={invalid}
        onClose={() => setForm(null)}
        onSubmit={() => {
          if (!form) return;
          const agent = { ...form, id: form.id || `ag-${form.phone}`, name: form.name.trim(), area: form.area.trim() };
          dispatch(saveAgent(agent));
          dispatch(notify({ message: `${agent.name} saved` }));
          setForm(null);
        }}
      >
        <TextField label="Name" value={form?.name ?? ''} onChange={e => setForm(f => f && { ...f, name: e.target.value })} autoFocus />
        <TextField label="Mobile" value={form?.phone ?? ''} onChange={e => setForm(f => f && { ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} error={phoneTaken} helperText={phoneTaken ? 'Another partner has this number' : ''} />
        <TextField label="Area" value={form?.area ?? ''} onChange={e => setForm(f => f && { ...f, area: e.target.value })} />
        <TextField label="Vehicle" value={form?.vehicle ?? ''} onChange={e => setForm(f => f && { ...f, vehicle: e.target.value })} helperText="e.g. Bike · TS09 EK 4521" />
      </FormDialog>
    </>
  );
}
