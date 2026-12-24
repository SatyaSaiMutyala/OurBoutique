import { Typography } from '@mui/material';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable, DressOrderStatusChip, HelpNote, ListToolbar, PageHeader, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { useAppSelector } from '../../store/hooks';
import type { DressOrder } from '../../types/models';
import { dateTimeLabel, inr } from '../../utils/format';
import { DRESS_STATUS_LABEL, boutiquesOf, dressCommissionOf, dressItemsLabel, dressOrderTotal } from '../../utils/orders';

export default function DressOrdersPage() {
  const navigate = useNavigate();
  const orders = useAppSelector(s => s.dresses.orders);
  const boutiques = useAppSelector(s => s.boutiques);
  const agents = useAppSelector(s => s.agents);
  const name = (id: string) => boutiques.find(b => b.id === id)?.name ?? id;
  const sorted = useMemo(() => [...orders].sort((a, b) => b.placedOn.localeCompare(a.placedOn)), [orders]);
  const list = useList(
    sorted,
    {
      search: o => [o.id, o.customerName, dressItemsLabel(o), o.address, ...boutiquesOf(o).map(name)],
      date: o => o.placedOn,
      filters: { status: (o, v) => o.status === v, boutique: (o, v) => boutiquesOf(o).includes(v), agent: (o, v) => (v === 'none' ? !o.agentId : o.agentId === v) },
    },
    ['status', 'boutique', 'agent'],
  );

  const columns: Column<DressOrder>[] = [
    { key: 'id', label: 'Order', render: o => <div><Typography variant="body2" sx={{ fontWeight: 700 }}>{o.id}</Typography><Typography variant="caption" color="text.secondary">{dressItemsLabel(o)}</Typography></div> },
    { key: 'customer', label: 'Customer', render: o => o.customerName },
    { key: 'boutique', label: 'Boutique', render: o => boutiquesOf(o).map(name).join(', ') },
    { key: 'total', label: 'Paid', align: 'right', render: o => inr(dressOrderTotal(o)) },
    { key: 'commission', label: 'Our commission', align: 'right', render: o => inr(dressCommissionOf(o)) },
    { key: 'agent', label: 'Delivery partner', render: o => agents.find(a => a.id === o.agentId)?.name ?? (o.status === 'packed' ? <Typography variant="body2" color="error">Not assigned</Typography> : '–') },
    { key: 'status', label: 'Status', render: o => <DressOrderStatusChip status={o.status} /> },
    { key: 'placed', label: 'Placed', render: o => dateTimeLabel(o.placedOn) },
  ];

  return (
    <>
      <PageHeader title="Dress orders" subtitle="Shop Now orders. We deliver: the boutique packs, our delivery partner picks up and delivers." />
      <HelpNote>
        Paid → the boutique packs it (“To pack”) → assign a delivery partner (“Ready for pickup”) → picked up (“On the way”) → delivered, and each boutique’s wallet gets its own price.
      </HelpNote>
      <ListToolbar
        {...list}
        noun="dress orders"
        searchPlaceholder="Search order no., customer, dress…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: (Object.keys(DRESS_STATUS_LABEL) as DressOrder['status'][]).map(s => ({ value: s, label: DRESS_STATUS_LABEL[s] })) },
          { name: 'boutique', label: 'Boutique', options: boutiques.filter(b => b.status === 'approved').map(b => ({ value: b.id, label: b.name })) },
          { name: 'agent', label: 'Delivery partner', options: [{ value: 'none', label: 'Not assigned' }, ...agents.map(a => ({ value: a.id, label: a.name }))] },
        ]}
      />
      <DataTable
        columns={columns}
        rows={list.rows}
        rowKey={o => o.id}
        total={list.total}
        page={list.params.page}
        limit={list.params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={o => navigate(`/dress-orders/${o.id}`)}
        empty="No dress orders match."
      />
    </>
  );
}
