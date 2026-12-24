import { Button, Rating, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { DataTable, HelpNote, ListToolbar, PageHeader, StatusChip, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleReview } from '../../store/slices/reviews';
import { notify } from '../../store/slices/ui';
import type { Review } from '../../types/models';
import { dateLabel } from '../../utils/format';

export default function ReviewsPage() {
  const dispatch = useAppDispatch();
  const reviews = useAppSelector(s => s.reviews);
  const boutiques = useAppSelector(s => s.boutiques);
  const name = (id: string) => boutiques.find(b => b.id === id)?.name ?? id;
  const list = useList(
    reviews,
    {
      search: r => [r.customerName, r.text, r.orderId, name(r.boutiqueId)],
      date: r => r.on,
      filters: { rating: (r, v) => (v === 'low' ? r.rating <= 3 : r.rating >= 4), shown: (r, v) => (v === 'hidden' ? r.hidden : !r.hidden), boutique: (r, v) => r.boutiqueId === v },
    },
    ['rating', 'shown', 'boutique'],
  );
  const columns: Column<Review>[] = [
    { key: 'customer', label: 'Customer', render: r => <b>{r.customerName}</b> },
    { key: 'boutique', label: 'Boutique', render: r => <Link to={`/boutiques/${r.boutiqueId}?tab=reviews`}>{name(r.boutiqueId)}</Link> },
    { key: 'rating', label: 'Rating', render: r => <Rating value={r.rating} precision={0.5} readOnly size="small" /> },
    { key: 'text', label: 'Review', render: r => <Typography variant="body2" sx={{ maxWidth: 380 }}>{r.text}</Typography> },
    { key: 'order', label: 'Order', render: r => r.orderId },
    { key: 'on', label: 'Date', render: r => dateLabel(r.on) },
    { key: 'shown', label: 'Shown', render: r => <StatusChip label={r.hidden ? 'Hidden' : 'Shown'} tone={r.hidden ? 'grey' : 'green'} /> },
    {
      key: 'action',
      label: '',
      align: 'right',
      render: r => <Button size="small" onClick={() => { dispatch(toggleReview(r.id)); dispatch(notify({ message: `Review by ${r.customerName} ${r.hidden ? 'shown again' : 'hidden from customers'}`, severity: r.hidden ? 'success' : 'info' })); }}>{r.hidden ? 'Show' : 'Hide'}</Button>,
    },
  ];
  return (
    <>
      <PageHeader title="Reviews" subtitle="What customers wrote about boutiques after delivery." />
      <HelpNote>Hide reviews with abuse, phone numbers or fake content. Hidden reviews are not shown in the apps and don’t count in the rating.</HelpNote>
      <ListToolbar
        {...list}
        noun="reviews"
        searchPlaceholder="Search customer, boutique, text…"
        dates
        filters={[
          { name: 'rating', label: 'Rating', options: [{ value: 'low', label: '3★ and below' }, { value: 'high', label: '4★ and above' }] },
          { name: 'shown', label: 'Shown', options: [{ value: 'shown', label: 'Shown' }, { value: 'hidden', label: 'Hidden' }] },
          { name: 'boutique', label: 'Boutique', options: boutiques.filter(b => b.status === 'approved').map(b => ({ value: b.id, label: b.name })) },
        ]}
      />
      <DataTable columns={columns} rows={list.rows} rowKey={r => r.id} total={list.total} page={list.params.page} limit={list.params.limit} onPage={page => list.set({ page })} onLimit={limit => list.set({ limit })} empty="No reviews match." />
    </>
  );
}
