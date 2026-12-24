import { Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog, DataTable, DressStatusChip, FormDialog, HelpNote, ListToolbar, PageHeader, Thumb, type Column } from '../../components/common';
import { PRODUCT_LIMITS, SHOP_CATEGORY_NAMES, dressPrice, type ShopCategoryId } from '../../contract';
import { useList } from '../../hooks/useList';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { removeDress, setDressStatus, updateDress } from '../../store/slices/dresses';
import { notify } from '../../store/slices/ui';
import type { Dress } from '../../types/models';
import { dateLabel, inr } from '../../utils/format';

type Row = Dress & { boutique: string; pct: number; price: number };

const STATUS_OPTIONS = [
  { value: 'live', label: 'Live' },
  { value: 'soldout', label: 'Sold out' },
  { value: 'hidden', label: 'Hidden' },
  { value: 'pending', label: 'Waiting approval' },
  { value: 'rejected', label: 'Rejected' },
];

export default function DressesPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(s => s.dresses.items);
  const boutiques = useAppSelector(s => s.boutiques);
  const settings = useAppSelector(s => s.settings);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState({ name: '', vendorPrice: '', mrp: '', stock: '' });
  const [deleting, setDeleting] = useState<Row | null>(null);

  const rows = useMemo<Row[]>(
    () =>
      items.map(d => {
        const b = boutiques.find(x => x.id === d.boutiqueId);
        const pct = b?.dressCommissionPct ?? settings.defaultDressCommissionPct;
        return { ...d, boutique: b?.name ?? d.boutiqueId, pct, price: dressPrice(d.vendorPrice, pct) };
      }),
    [items, boutiques, settings.defaultDressCommissionPct],
  );
  const list = useList(
    rows,
    {
      search: d => [d.name, d.boutique, d.fabric, SHOP_CATEGORY_NAMES[d.categoryId]],
      date: d => d.addedOn,
      filters: {
        status: (d, v) => (v === 'soldout' ? d.status === 'live' && d.stock === 0 : v === 'live' ? d.status === 'live' && d.stock > 0 : d.status === v),
        category: (d, v) => d.categoryId === v,
        boutique: (d, v) => d.boutiqueId === v,
      },
    },
    ['status', 'category', 'boutique'],
  );

  const open = (d: Row) => {
    setForm({ name: d.name, vendorPrice: String(d.vendorPrice), mrp: String(d.mrp), stock: String(d.stock) });
    setEditing(d);
  };
  const vp = Number(form.vendorPrice);
  const customerPrice = editing ? dressPrice(vp, editing.pct) : 0;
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

  const setStatus = (d: Row, status: Dress['status'], message: string) => {
    dispatch(setDressStatus({ id: d.id, status }));
    dispatch(notify({ message, severity: status === 'live' ? 'success' : 'info' }));
    setEditing(null);
  };

  const columns: Column<Row>[] = [
    {
      key: 'name',
      label: 'Dress',
      render: d => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Thumb src={d.photo} name={d.name} size={44} />
          <div>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{d.name}</Typography>
            <Typography variant="caption" color="text.secondary">{SHOP_CATEGORY_NAMES[d.categoryId]} · {d.sizes.join(', ')}</Typography>
          </div>
        </Stack>
      ),
    },
    { key: 'boutique', label: 'Boutique', render: d => <Link to={`/boutiques/${d.boutiqueId}?tab=dresses`} onClick={e => e.stopPropagation()}>{d.boutique}</Link> },
    { key: 'vendor', label: 'Boutique’s price', align: 'right', render: d => inr(d.vendorPrice) },
    { key: 'price', label: 'Customers pay', align: 'right', render: d => <b>{inr(d.price)}</b> },
    { key: 'commission', label: 'Our commission', align: 'right', render: d => `${inr(d.price - d.vendorPrice)} (${d.pct}%)` },
    { key: 'stock', label: 'Stock', align: 'right', render: d => d.stock },
    { key: 'status', label: 'Status', render: d => <DressStatusChip status={d.status} stock={d.stock} /> },
    { key: 'added', label: 'Added', render: d => dateLabel(d.addedOn) },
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
        noun="dresses"
        searchPlaceholder="Search dress, boutique, fabric…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: STATUS_OPTIONS },
          { name: 'category', label: 'Category', options: (Object.keys(SHOP_CATEGORY_NAMES) as ShopCategoryId[]).map(id => ({ value: id, label: SHOP_CATEGORY_NAMES[id] })) },
          { name: 'boutique', label: 'Boutique', options: boutiques.filter(b => b.status === 'approved').map(b => ({ value: b.id, label: b.name })) },
        ]}
      />
      <DataTable
        columns={columns}
        rows={list.rows}
        rowKey={d => d.id}
        total={list.total}
        page={list.params.page}
        limit={list.params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={open}
        empty={list.params.filters.status === 'pending' && !settings.dressApproval ? 'Approval is off, so new dresses go live straight away.' : 'No dresses match.'}
      />

      <FormDialog
        open={!!editing}
        title={editing ? `Edit · ${editing.name}` : ''}
        submitLabel="Save"
        submitDisabled={!!formError}
        onClose={() => setEditing(null)}
        onSubmit={() => {
          if (!editing) return;
          dispatch(updateDress({ id: editing.id, patch: { name: form.name.trim(), vendorPrice: vp, mrp: Number(form.mrp), stock: Number(form.stock) } }));
          dispatch(notify({ message: `${form.name.trim()} saved` }));
          setEditing(null);
        }}
      >
        <TextField label="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        <TextField
          label="Boutique’s price"
          value={form.vendorPrice}
          onChange={e => setForm(f => ({ ...f, vendorPrice: e.target.value.replace(/\D/g, '').slice(0, 5) }))}
          helperText={editing ? `Customers pay ${inr(customerPrice)} (+${editing.pct}% commission)` : ''}
          slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }}
        />
        <TextField label="MRP (shown struck out)" value={form.mrp} onChange={e => setForm(f => ({ ...f, mrp: e.target.value.replace(/\D/g, '').slice(0, 6) }))} slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }} />
        <TextField label="Pieces in stock" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value.replace(/\D/g, '').slice(0, 3) }))} />
        {formError && <Typography variant="body2" color="error">{formError}</Typography>}
        {editing && (
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1, pt: 1 }}>
            {editing.status === 'pending' && (
              <>
                <Button variant="contained" color="success" onClick={() => setStatus(editing, 'live', `${editing.name} approved · now live`)}>Approve</Button>
                <Button color="error" onClick={() => setStatus(editing, 'rejected', `${editing.name} rejected · the boutique can fix it and send again`)}>Reject</Button>
              </>
            )}
            {editing.status === 'live' && <Button variant="outlined" onClick={() => setStatus(editing, 'hidden', `${editing.name} hidden from customers`)}>Hide from customers</Button>}
            {(editing.status === 'hidden' || editing.status === 'rejected') && <Button variant="outlined" onClick={() => setStatus(editing, 'live', `${editing.name} is live again`)}>Show to customers</Button>}
            <Button color="error" onClick={() => { setDeleting(editing); setEditing(null); }}>Delete</Button>
          </Stack>
        )}
      </FormDialog>
      <ConfirmDialog
        open={!!deleting}
        title={deleting ? `Delete ${deleting.name}?` : ''}
        message="It disappears from Shop Now and from the boutique’s list. Orders already placed are not changed."
        confirmLabel="Delete"
        danger
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          dispatch(removeDress(deleting.id));
          dispatch(notify({ message: `${deleting.name} deleted from the shop`, severity: 'info' }));
        }}
      />
    </>
  );
}
