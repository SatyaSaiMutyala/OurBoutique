import { Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useListBoutiquesQuery, useListDressesQuery, useRemoveDressMutation, useSetDressApprovalMutation, useUpdateDressMutation } from '../../api';
import { useAccess } from '../../access/access';
import { ConfirmDialog, DataTable, DressStatusChip, FormDialog, HelpNote, ListToolbar, PageHeader, Thumb, type Column } from '../../components/common';
import { PRODUCT_LIMITS, SHOP_CATEGORY_NAMES, dressPrice, type PartnerDressView, type ShopCategoryId } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { useAppSelector } from '../../store/hooks';
import { dateLabel, inr } from '../../utils/format';
import { photoSrc } from '../../utils/photos';

const STATUS_OPTIONS = [
  { value: 'live', label: 'Live' },
  { value: 'soldOut', label: 'Sold out' },
  { value: 'hidden', label: 'Hidden' },
  { value: 'pending', label: 'Waiting approval' },
  { value: 'rejected', label: 'Rejected' },
];

/** Every boutique's ready-made dresses, from the API (15 a page, waiting ones first). */
export default function DressesPage() {
  const settings = useAppSelector(s => s.settings);
  const list = useListParams(['status', 'category', 'boutique']);
  const { params } = list;
  const { status, category, boutique } = params.filters;
  const dresses = useListDressesQuery(
    { search: params.search, status, categoryId: category, boutiqueId: boutique, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const canBoutiques = useAccess().can('boutiques');
  const boutiques = useListBoutiquesQuery({ status: 'approved', limit: 100 }, { skip: !canBoutiques });
  const [update, saving] = useUpdateDressMutation();
  const [approval] = useSetDressApprovalMutation();
  const [remove] = useRemoveDressMutation();
  const [editing, setEditing] = useState<PartnerDressView | null>(null);
  const [form, setForm] = useState({ name: '', vendorPrice: '', mrp: '', stock: '' });
  const [deleting, setDeleting] = useState<PartnerDressView | null>(null);
  const [rejecting, setRejecting] = useState<PartnerDressView | null>(null);
  const [reason, setReason] = useState('');

  const open = (d: PartnerDressView) => {
    setForm({ name: d.name, vendorPrice: String(d.vendorPrice), mrp: String(d.mrp), stock: String(d.stock) });
    setEditing(d);
  };
  const vp = Number(form.vendorPrice);
  const customerPrice = editing ? dressPrice(vp, editing.commissionPct) : 0;
  const formError =
    form.name.trim().length < PRODUCT_LIMITS.nameMin
      ? 'Name is too short'
      : vp < PRODUCT_LIMITS.priceMin || vp > PRODUCT_LIMITS.priceMax
        ? `Price must be ₹${PRODUCT_LIMITS.priceMin}–₹${PRODUCT_LIMITS.priceMax.toLocaleString('en-IN')}`
        : Number(form.mrp) < customerPrice
          ? `MRP can’t be below what customers pay (${inr(customerPrice)})`
          : Number(form.stock) > PRODUCT_LIMITS.stockMax
            ? `Stock up to ${PRODUCT_LIMITS.stockMax}`
            : '';

  /** Closes the dialog once the server said yes (the snackbar shows its message). */
  const run = async (call: Promise<unknown>) => {
    const r = (await call) as { error?: unknown };
    if (!r.error) setEditing(null);
  };

  const columns: Column<PartnerDressView>[] = [
    {
      key: 'name',
      label: 'Dress',
      render: d => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Thumb src={photoSrc(d.photos[0])} name={d.name} size={44} />
          <div>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{d.name}</Typography>
            <Typography variant="caption" color="text.secondary">{SHOP_CATEGORY_NAMES[d.categoryId]} · {d.sizes.join(', ')}</Typography>
          </div>
        </Stack>
      ),
    },
    { key: 'boutique', label: 'Boutique', render: d => <Link to={`/boutiques/${d.boutique.id}?tab=dresses`} onClick={e => e.stopPropagation()}>{d.boutique.name}</Link> },
    { key: 'vendor', label: 'Boutique’s price', align: 'right', render: d => inr(d.vendorPrice) },
    { key: 'price', label: 'Customers pay', align: 'right', render: d => <b>{inr(d.price)}</b> },
    { key: 'commission', label: 'Our commission', align: 'right', render: d => `${inr(d.price - d.vendorPrice)} (${d.commissionPct}%)` },
    { key: 'stock', label: 'Stock', align: 'right', render: d => d.stock },
    { key: 'sold', label: 'Sold', align: 'right', render: d => d.sold },
    { key: 'status', label: 'Status', render: d => <DressStatusChip status={d.status} stock={d.stock} /> },
    { key: 'added', label: 'Added', render: d => dateLabel(d.createdAt) },
  ];

  return (
    <>
      <PageHeader title="Ready-made dresses" subtitle="Dresses boutiques sell in Shop Now. Customers pay the boutique’s price plus that boutique’s commission." />
      <HelpNote>
        New dresses {settings.dressApproval ? <b>wait for your approval</b> : <b>go live straight away</b>} (<Link to="/settings">change in Settings</Link>). Tap a dress to edit it,
        hide it or delete it. Each boutique’s commission % is set in its page.
      </HelpNote>
      <ListToolbar
        {...list}
        total={dresses.data?.meta.total ?? 0}
        noun="dresses"
        searchPlaceholder="Search dress, boutique, fabric…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: STATUS_OPTIONS },
          { name: 'category', label: 'Category', options: (Object.keys(SHOP_CATEGORY_NAMES) as ShopCategoryId[]).map(id => ({ value: id, label: SHOP_CATEGORY_NAMES[id] })) },
          { name: 'boutique', label: 'Boutique', options: (boutiques.data?.items ?? []).map(b => ({ value: b.id, label: b.name })) },
        ]}
      />
      <DataTable
        columns={columns}
        rows={dresses.data?.items ?? []}
        rowKey={d => d.id}
        total={dresses.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={open}
        loading={dresses.isFetching && !dresses.currentData}
        empty={status === 'pending' && !settings.dressApproval ? 'Approval is off, so new dresses go live straight away.' : list.active ? 'No dresses match.' : 'No dresses yet. Boutiques add them in the partner app.'}
      />

      <FormDialog
        open={!!editing}
        title={editing ? `Edit · ${editing.name}` : ''}
        submitLabel="Save"
        submitDisabled={!!formError || saving.isLoading}
        onClose={() => setEditing(null)}
        onSubmit={() => {
          if (!editing) return;
          void run(update({ id: editing.id, name: form.name.trim(), vendorPrice: vp, mrp: Number(form.mrp), stock: Number(form.stock) }));
        }}
      >
        <TextField label="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        <TextField
          label="Boutique’s price"
          value={form.vendorPrice}
          onChange={e => setForm(f => ({ ...f, vendorPrice: e.target.value.replace(/\D/g, '').slice(0, 5) }))}
          helperText={editing ? `Customers pay ${inr(customerPrice)} (+${editing.commissionPct}% commission)` : ''}
          slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }}
        />
        <TextField label="MRP (shown struck out)" value={form.mrp} onChange={e => setForm(f => ({ ...f, mrp: e.target.value.replace(/\D/g, '').slice(0, 6) }))} slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }} />
        <TextField label="Pieces in stock" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value.replace(/\D/g, '').slice(0, 3) }))} />
        {formError && <Typography variant="body2" color="error">{formError}</Typography>}
        {editing?.rejectReason && editing.status === 'rejected' && <Typography variant="body2" color="text.secondary">Rejected: {editing.rejectReason}</Typography>}
        {editing && (
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1, pt: 1 }}>
            {(editing.status === 'pending' || editing.status === 'rejected') && (
              <Button variant="contained" color="success" onClick={() => void run(approval({ id: editing.id, action: 'approve' }))}>Approve</Button>
            )}
            {editing.status === 'pending' && <Button color="error" onClick={() => { setReason(''); setRejecting(editing); setEditing(null); }}>Reject</Button>}
            {editing.status === 'live' && <Button variant="outlined" onClick={() => void run(update({ id: editing.id, live: false }))}>Hide from customers</Button>}
            {editing.status === 'hidden' && <Button variant="outlined" onClick={() => void run(update({ id: editing.id, live: true }))}>Show to customers</Button>}
            <Button color="error" onClick={() => { setDeleting(editing); setEditing(null); }}>Delete</Button>
          </Stack>
        )}
      </FormDialog>
      <ConfirmDialog
        open={!!rejecting}
        title={rejecting ? `Reject ${rejecting.name}?` : ''}
        message="The boutique sees your reason in its app and can fix the dress and send it again."
        confirmLabel="Reject"
        danger
        confirmDisabled={reason.trim().length < 5}
        onClose={() => setRejecting(null)}
        onConfirm={() => rejecting && approval({ id: rejecting.id, action: 'reject', reason: reason.trim() })}
      >
        <TextField label="Reason (shown to the boutique)" value={reason} onChange={e => setReason(e.target.value)} autoFocus />
      </ConfirmDialog>
      <ConfirmDialog
        open={!!deleting}
        title={deleting ? `Delete ${deleting.name}?` : ''}
        message="It disappears from Shop Now and from the boutique’s list. Orders already placed are not changed."
        confirmLabel="Delete"
        danger
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove({ id: deleting.id })}
      />
    </>
  );
}
