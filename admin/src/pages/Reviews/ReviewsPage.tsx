import { Rating, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useListBoutiquesQuery, useListReviewsQuery } from '../../api';
import { useAccess } from '../../access/access';
import { DataTable, HelpNote, ListToolbar, PageHeader, StatusChip, type Column } from '../../components/common';
import type { ReviewView } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { dateLabel } from '../../utils/format';
import { ReviewActions } from './ReviewActions';

export default function ReviewsPage() {
  const list = useListParams(['rating', 'shown', 'boutique']);
  const { params } = list;
  const { rating, shown, boutique } = params.filters;
  const reviews = useListReviewsQuery(
    { search: params.search, rating, hidden: shown === 'hidden' ? 'true' : shown === 'shown' ? 'false' : undefined, boutiqueId: boutique, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const canBoutiques = useAccess().can('boutiques');
  const boutiques = useListBoutiquesQuery({ status: 'approved', limit: 100 }, { skip: !canBoutiques });
  const columns: Column<ReviewView>[] = [
    { key: 'customer', label: 'Customer', render: r => <b>{r.customerName}</b> },
    { key: 'boutique', label: 'Boutique', render: r => <Link to={`/boutiques/${r.boutique.id}?tab=reviews`}>{r.boutique.name}</Link> },
    { key: 'rating', label: 'Rating', render: r => <Rating value={r.rating} precision={0.5} readOnly size="small" /> },
    { key: 'text', label: 'Review', render: r => <Typography variant="body2" sx={{ maxWidth: 380 }}>{r.text || <Typography component="span" variant="body2" color="text.secondary">Stars only</Typography>}</Typography> },
    { key: 'order', label: 'Order', render: r => <Link to={`/orders/${r.orderId}`}>{r.orderId}</Link> },
    { key: 'on', label: 'Date', render: r => dateLabel(r.createdAt) },
    { key: 'shown', label: 'Shown', render: r => <StatusChip label={r.hidden ? 'Hidden' : 'Shown'} tone={r.hidden ? 'grey' : 'green'} /> },
    { key: 'action', label: '', align: 'right', render: r => <ReviewActions review={r} /> },
  ];
  return (
    <>
      <PageHeader title="Reviews" subtitle="What customers wrote about boutiques after delivery." />
      <HelpNote>Hide reviews with abuse, phone numbers or fake content. Hidden reviews are not shown in the apps and don’t count in the rating.</HelpNote>
      <ListToolbar
        {...list}
        total={reviews.data?.meta.total ?? 0}
        noun="reviews"
        searchPlaceholder="Search customer, boutique, text…"
        dates
        filters={[
          { name: 'rating', label: 'Rating', options: [{ value: 'low', label: '3★ and below' }, { value: 'high', label: '4★ and above' }] },
          { name: 'shown', label: 'Shown', options: [{ value: 'shown', label: 'Shown' }, { value: 'hidden', label: 'Hidden' }] },
          { name: 'boutique', label: 'Boutique', options: (boutiques.data?.items ?? []).map(b => ({ value: b.id, label: b.name })) },
        ]}
      />
      <DataTable
        columns={columns}
        rows={reviews.data?.items ?? []}
        rowKey={r => r.orderId}
        total={reviews.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        empty={list.active ? 'No reviews match.' : 'No reviews yet.'}
        loading={reviews.isFetching && !reviews.currentData}
      />
    </>
  );
}
