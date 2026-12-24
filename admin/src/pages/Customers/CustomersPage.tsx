import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import { Button, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActiveChip, DataTable, ListToolbar, PageHeader, Thumb, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addCustomer } from '../../store/slices/customers';
import { notify } from '../../store/slices/ui';
import type { Customer } from '../../types/models';
import { dateLabel, inr, nowIso, phoneLabel } from '../../utils/format';
import { dressOrderTotal, paidOnline } from '../../utils/orders';
import { CustomerFormDialog } from './CustomerFormDialog';

type Row = Customer & { orders: number; spent: number };

export default function CustomersPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const customers = useAppSelector(s => s.customers);
  const orders = useAppSelector(s => s.orders);
  const dressOrders = useAppSelector(s => s.dresses.orders);
  const [adding, setAdding] = useState(false);

  const rows = useMemo<Row[]>(
    () =>
      customers.map(c => {
        const mine = orders.filter(o => o.customerId === c.id);
        const dresses = dressOrders.filter(o => o.customerId === c.id && o.status !== 'cancelled');
        return {
          ...c,
          orders: mine.length + dresses.length,
          spent: mine.reduce((t, o) => t + paidOnline(o), 0) + dresses.reduce((t, o) => t + dressOrderTotal(o), 0),
        };
      }),
    [customers, orders, dressOrders],
  );

  const list = useList(rows, { search: c => [c.name, c.phone, c.email, c.area, c.city, c.referralCode], date: c => c.joinedOn, filters: { status: (c, v) => c.status === v } }, ['status']);

  const columns: Column<Row>[] = [
    {
      key: 'name',
      label: 'Customer',
      render: c => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Thumb src={c.avatar} name={c.name} round size={36} />
          <div>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{c.name}</Typography>
            <Typography variant="caption" color="text.secondary">{phoneLabel(c.phone)}</Typography>
          </div>
        </Stack>
      ),
    },
    { key: 'area', label: 'Area', render: c => c.area },
    { key: 'joined', label: 'Joined', render: c => dateLabel(c.joinedOn) },
    { key: 'orders', label: 'Orders', align: 'right', render: c => c.orders },
    { key: 'spent', label: 'Paid online', align: 'right', render: c => inr(c.spent) },
    { key: 'rewards', label: 'Rewards', align: 'right', render: c => inr(c.rewardsBalance) },
    { key: 'status', label: 'Status', render: c => <ActiveChip active={c.status === 'active'} off="Blocked" /> },
  ];

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle="Everyone who uses the customer app or website. Open a customer to edit, block, or see their orders."
        actions={
          <Button variant="contained" startIcon={<PersonAddRoundedIcon />} onClick={() => setAdding(true)}>
            Add customer
          </Button>
        }
      />
      <ListToolbar
        {...list}
        noun="customers"
        searchPlaceholder="Search name, phone, email, area…"
        dates
        filters={[{ name: 'status', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'blocked', label: 'Blocked' }] }]}
      />
      <DataTable
        columns={columns}
        rows={list.rows}
        rowKey={c => c.id}
        total={list.total}
        page={list.params.page}
        limit={list.params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={c => navigate(`/customers/${c.id}`)}
        empty="No customers match. Try a different search."
      />
      {adding && (
        <CustomerFormDialog
          open
          takenPhones={customers.map(c => c.phone)}
          onClose={() => setAdding(false)}
          onSave={f => {
            const id = `c-${f.phone}`;
            dispatch(addCustomer({ ...f, id, joinedOn: nowIso(), status: 'active', referralCode: `${f.name.split(' ')[0]!.toUpperCase()}100`, rewardsBalance: 0, addresses: [] }));
            dispatch(notify({ message: `Customer ${f.name} added · they can log in with ${phoneLabel(f.phone)}` }));
            setAdding(false);
            navigate(`/customers/${id}`);
          }}
        />
      )}
    </>
  );
}
