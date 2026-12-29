import { Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useListBoutiquesQuery, useListDressOrdersQuery } from '../../api';
import { useAccess } from '../../access/access';
import { DataTable, DressOrderStatusChip, HelpNote, ListToolbar, PageHeader, type Column } from '../../components/common';
import type { DressOrderStatus, DressOrderView } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { dateTimeLabel, inr } from '../../utils/format';
import { DRESS_STATUS_LABEL, boutiquesOf, dressItemsLabel } from '../../utils/orders';

const STATUSES: DressOrderStatus[] = ['placed', 'packed', 'shipped', 'delivered', 'cancelled', 'unpaid'];

/** Every dress order from the API (15 a page, newest first). */
export default function DressOrdersPage() {
  const navigate = useNavigate();
  const list = useListParams(['status', 'boutique']);
  const { params } = list;
  const { status, boutique } = params.filters;
  const orders = useListDressOrdersQuery(
    { search: params.search, status, boutiqueId: boutique, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const canBoutiques = useAccess().can('boutiques');
  const boutiques = useListBoutiquesQuery({ status: 'approved', limit: 100 }, { skip: !canBoutiques });

  const columns: Column<DressOrderView>[] = [
    { key: 'id', label: 'Order', render: o => <div><Typography variant="body2" sx={{ fontWeight: 700 }}>{o.id}</Typography><Typography variant="caption" color="text.secondary">{dressItemsLabel(o)}</Typography></div> },
    { key: 'customer', label: 'Customer', render: o => o.customer.name },
    { key: 'boutique', label: 'Boutique', render: o => boutiquesOf(o).map(b => b.name).join(', ') },
    { key: 'total', label: 'Paid', align: 'right', render: o => inr(o.total) },
    { key: 'commission', label: 'Our commission', align: 'right', render: o => inr(o.commission ?? 0) },
    { key: 'agent', label: 'Delivery partner', render: o => o.agent?.name ?? (o.status === 'packed' ? <Typography variant="body2" color="error">Not assigned</Typography> : '–') },
    { key: 'status', label: 'Status', render: o => <DressOrderStatusChip status={o.status} /> },
    { key: 'placed', label: 'Placed', render: o => dateTimeLabel(o.placedAt ?? o.createdAt) },
  ];

  return (
    <>
      <PageHeader title="Dress orders" subtitle="Shop Now orders. We deliver: the boutique packs, our delivery partner picks up and delivers." />
      <HelpNote>
        Paid → each boutique packs its part (“To pack”) → assign a delivery partner (“Ready for pickup”) → picked up (“On the way”) → delivered, and each boutique’s wallet gets its own price.
      </HelpNote>
      <ListToolbar
        {...list}
        total={orders.data?.meta.total ?? 0}
        noun="dress orders"
        searchPlaceholder="Search order no., customer, mobile, dress…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: STATUSES.map(s => ({ value: s, label: DRESS_STATUS_LABEL[s] })) },
          { name: 'boutique', label: 'Boutique', options: (boutiques.data?.items ?? []).map(b => ({ value: b.id, label: b.name })) },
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
        onRowClick={o => navigate(`/dress-orders/${o.id}`)}
        loading={orders.isFetching && !orders.currentData}
        empty={list.active ? 'No dress orders match.' : 'No dress orders yet. They appear here as soon as a customer pays.'}
      />
    </>
  );
}
