import { Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useListBoutiquesQuery, useListOrdersQuery } from '../../api';
import { DataTable, HelpNote, ListToolbar, OrderStatusChip, PageHeader, type Column } from '../../components/common';
import type { OrderView } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { useAppSelector } from '../../store/hooks';
import { dateLabel, dateTimeLabel, inr } from '../../utils/format';
import { ORDER_GROUPS } from '../../utils/orders';
import { paymentState } from './paymentState';

/** "visit" → "accepted" — the server filters by status names. */
const statusesOf = (group: string | undefined) => ORDER_GROUPS.find(g => g.id === group)?.statuses.join(',');

export default function OrdersPage() {
  const navigate = useNavigate();
  const settings = useAppSelector(s => s.settings);
  const list = useListParams(['status', 'boutique', 'speed']);
  const { params } = list;
  const { status, boutique, speed } = params.filters;
  const orders = useListOrdersQuery(
    { search: params.search, status: statusesOf(status), boutiqueId: boutique, speed, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const boutiques = useListBoutiquesQuery({ status: 'approved', limit: 100 });

  const columns: Column<OrderView>[] = [
    {
      key: 'id',
      label: 'Order',
      render: o => (
        <div>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{o.id}{o.fastrack ? ' ⚡' : ''}</Typography>
          <Typography variant="caption" color="text.secondary">{o.title}</Typography>
        </div>
      ),
    },
    { key: 'customer', label: 'Customer', render: o => o.customer.name },
    { key: 'boutique', label: 'Boutique', render: o => o.boutique.name },
    { key: 'visit', label: 'Home visit', render: o => <Stack><span>{dateLabel(o.visit.date)}</span><Typography variant="caption" color="text.secondary">{o.visit.time}</Typography></Stack> },
    { key: 'bill', label: 'Bill', align: 'right', render: o => inr(o.bill.customerTotal) },
    { key: 'money', label: 'Payment', render: o => <Typography variant="body2">{paymentState(o)}</Typography> },
    { key: 'status', label: 'Status', render: o => <OrderStatusChip status={o.status} /> },
    { key: 'booked', label: 'Booked', render: o => dateTimeLabel(o.createdAt) },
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
        total={orders.data?.meta.total ?? 0}
        noun="orders"
        searchPlaceholder="Search order no., customer, boutique, mobile…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: ORDER_GROUPS.map(g => ({ value: g.id, label: g.label })) },
          { name: 'boutique', label: 'Boutique', options: (boutiques.data?.items ?? []).map(b => ({ value: b.id, label: b.name })) },
          { name: 'speed', label: 'Delivery', options: [{ value: 'standard', label: 'Standard' }, { value: 'fastrack', label: 'Fastrack 24 hrs' }] },
        ]}
      />
      <DataTable
        columns={columns}
        rows={orders.data?.items ?? []}
        rowKey={o => o.id}
        total={orders.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={o => navigate(`/orders/${o.id}`)}
        empty={list.active ? 'No orders match. Try a different search.' : 'No orders yet. They appear here as soon as a customer books.'}
        loading={orders.isFetching && !orders.currentData}
      />
    </>
  );
}
