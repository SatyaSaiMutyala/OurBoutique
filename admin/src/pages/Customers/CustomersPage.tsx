import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import { Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAddCustomerMutation, useListCustomersQuery, type ApiCustomer } from '../../api';
import type { ApiFailure } from '../../api/baseQuery';
import { ActiveChip, DataTable, ListToolbar, PageHeader, Thumb, type Column } from '../../components/common';
import { useListParams } from '../../hooks/useListParams';
import { dateLabel, inr, phoneLabel } from '../../utils/format';
import { CustomerFormDialog } from './CustomerFormDialog';
import { customerName, useSampleActivity } from './customerData';

export default function CustomersPage() {
  const navigate = useNavigate();
  const list = useListParams(['status']);
  const { params } = list;
  const customers = useListCustomersQuery(
    { search: params.search, status: params.filters.status, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const [addCustomer, adding] = useAddCustomerMutation();
  const [open, setOpen] = useState(false);
  const [takenPhone, setTakenPhone] = useState('');
  const activityOf = useSampleActivity();

  const columns: Column<ApiCustomer>[] = [
    {
      key: 'name',
      label: 'Customer',
      render: c => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Thumb src={activityOf(c.phone).sample?.avatar} name={customerName(c)} round size={36} />
          <div>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{customerName(c)}</Typography>
            <Typography variant="caption" color="text.secondary">{phoneLabel(c.phone)}</Typography>
          </div>
        </Stack>
      ),
    },
    { key: 'area', label: 'Area', render: c => c.area ?? '–' },
    { key: 'joined', label: 'Joined', render: c => dateLabel(c.joinedOn) },
    {
      key: 'orders',
      label: 'Orders',
      align: 'right',
      render: c => (c.tailoringOrders ?? 0) + (c.dressOrders ?? 0),
    },
    {
      key: 'spent',
      label: 'Paid online',
      align: 'right',
      render: c => inr(c.paidOnline ?? 0),
    },
    { key: 'rewards', label: 'Rewards', align: 'right', render: c => inr(activityOf(c.phone).sample?.rewardsBalance ?? 0) },
    { key: 'status', label: 'Status', render: c => <ActiveChip active={c.status === 'active'} off="Blocked" /> },
  ];

  const total = customers.data?.meta.total ?? 0;
  return (
    <>
      <PageHeader
        title="Customers"
        subtitle="Everyone who uses the customer app or website. Open a customer to edit, block, or see their orders."
        actions={
          <Button variant="contained" startIcon={<PersonAddRoundedIcon />} onClick={() => setOpen(true)}>
            Add customer
          </Button>
        }
      />
      <ListToolbar
        {...list}
        total={total}
        noun="customers"
        searchPlaceholder="Search name, phone, email, area…"
        dates
        filters={[{ name: 'status', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'blocked', label: 'Blocked' }] }]}
      />
      <DataTable
        columns={columns}
        rows={customers.data?.items ?? []}
        rowKey={c => c.id}
        total={total}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        onRowClick={c => navigate(`/customers/${c.id}`)}
        empty={list.active ? 'No customers match. Try a different search.' : 'No customers yet. They appear here when they log in to the app or website.'}
        loading={customers.isFetching && !customers.currentData}
      />
      {open && (
        <CustomerFormDialog
          open
          takenPhone={takenPhone}
          saving={adding.isLoading}
          onClose={() => setOpen(false)}
          onSave={async f => {
            try {
              const c = await addCustomer(f).unwrap();
              setOpen(false);
              navigate(`/customers/${c.id}`);
            } catch (e) {
              if ((e as ApiFailure).code === 'phone_taken') setTakenPhone(f.phone);
            }
          }}
        />
      )}
    </>
  );
}
