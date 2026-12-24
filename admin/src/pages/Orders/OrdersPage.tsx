import { Stack, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable, HelpNote, ListToolbar, OrderStatusChip, PageHeader, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { useAppSelector } from '../../store/hooks';
import type { TailoringOrder } from '../../types/models';
import { dateLabel, dateTimeLabel, inr } from '../../utils/format';
import { ORDER_GROUPS, itemsLabel, quoteOf } from '../../utils/orders';
import { paymentState } from './paymentState';

export default function OrdersPage() {
  const navigate = useNavigate();
  const orders = useAppSelector(s => s.orders);
  const boutiques = useAppSelector(s => s.boutiques);
  const settings = useAppSelector(s => s.settings);
  const name = (id: string) => boutiques.find(b => b.id === id)?.name ?? id;
  const sorted = useMemo(() => [...orders].sort((a, b) => b.createdOn.localeCompare(a.createdOn)), [orders]);

  const list = useList(
    sorted,
    {
      search: o => [o.id, o.customerName, itemsLabel(o), o.visit.code, name(o.boutiqueId), o.visit.address],
      date: o => o.createdOn,
      filters: {
        status: (o, v) => !!ORDER_GROUPS.find(g => g.id === v)?.statuses.includes(o.status),
        boutique: (o, v) => o.boutiqueId === v,
        speed: (o, v) => (v === 'fastrack' ? o.fastrack : !o.fastrack),
      },
    },
    ['status', 'boutique', 'speed'],
  );

  const columns: Column<TailoringOrder>[] = [
    {
      key: 'id',
      label: 'Order',
      render: o => (
        <div>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{o.id}{o.fastrack ? ' ⚡' : ''}</Typography>
          <Typography variant="caption" color="text.secondary">{itemsLabel(o)}</Typography>
        </div>
      ),
    },
    { key: 'customer', label: 'Customer', render: o => o.customerName },
    { key: 'boutique', label: 'Boutique', render: o => name(o.boutiqueId) },
    { key: 'visit', label: 'Home visit', render: o => <Stack><span>{dateLabel(o.visit.date)}</span><Typography variant="caption" color="text.secondary">{o.visit.time}</Typography></Stack> },
    { key: 'bill', label: 'Bill', align: 'right', render: o => inr(quoteOf(o).customerTotal) },
    { key: 'money', label: 'Payment', render: o => <Typography variant="body2">{paymentState(o)}</Typography> },
    { key: 'status', label: 'Status', render: o => <OrderStatusChip status={o.status} /> },
    { key: 'booked', label: 'Booked', render: o => dateTimeLabel(o.createdOn) },
  ];

  return (
    <>
      <PageHeader title="Tailoring orders" subtitle="Every home-visit stitching order, from booking to delivery." />
      <HelpNote>
        Booking is free → the boutique accepts → the tailor visits, measures and fixes the bill → the customer pays {settings.advancePct}% → stitching → out for delivery → the customer pays the rest
        ({settings.cashOnDelivery ? 'online or cash' : 'online only'}) → delivered and the boutique’s wallet is credited.
      </HelpNote>
      <ListToolbar
        {...list}
        noun="orders"
        searchPlaceholder="Search order no., customer, item, visit code…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: ORDER_GROUPS.map(g => ({ value: g.id, label: g.label })) },
          { name: 'boutique', label: 'Boutique', options: boutiques.map(b => ({ value: b.id, label: b.name })) },
          { name: 'speed', label: 'Delivery', options: [{ value: 'standard', label: 'Standard' }, { value: 'fastrack', label: 'Fastrack 24 hrs' }] },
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
        onRowClick={o => navigate(`/orders/${o.id}`)}
        empty="No orders match."
      />
    </>
  );
}
