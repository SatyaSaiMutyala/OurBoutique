import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import { Button, Grid, MenuItem, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { ActiveChip, DataTable, FormDialog, ListToolbar, PageHeader, SectionCard, StatusChip, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { saveAdmin, toggleAdmin } from '../../store/slices/admins';
import { notify } from '../../store/slices/ui';
import type { Activity, AdminRole, AdminUser } from '../../types/models';
import { EMAIL_PATTERN, dateTimeLabel, nowIso } from '../../utils/format';

const ROLES: Record<AdminRole, { label: string; can: string }> = {
  superAdmin: { label: 'Super admin', can: 'Everything, including settings, money and admin users.' },
  manager: { label: 'Manager', can: 'Customers, boutiques, orders, dresses, content and offers. Not settings or admin users.' },
  support: { label: 'Support', can: 'View customers, boutiques and orders; reschedule visits and hide reviews. No money actions.' },
};

export default function AdminsPage() {
  const dispatch = useAppDispatch();
  const { users, activity } = useAppSelector(s => s.admins);
  const [form, setForm] = useState<AdminUser | null>(null);
  const userList = useList(users, { search: u => [u.name, u.email, ROLES[u.role].label] });
  const logList = useListLog(activity);
  const emailTaken = !!form && users.some(u => u.id !== form.id && u.email.toLowerCase() === form.email.toLowerCase());
  const invalid = !form || form.name.trim().length < 2 || !EMAIL_PATTERN.test(form.email) || emailTaken;
  const superAdmins = users.filter(u => u.role === 'superAdmin' && u.active).length;

  const columns: Column<AdminUser>[] = [
    { key: 'name', label: 'Name', render: u => <b>{u.name}</b> },
    { key: 'email', label: 'Email', render: u => u.email },
    { key: 'role', label: 'Role', render: u => <StatusChip label={ROLES[u.role].label} tone={u.role === 'superAdmin' ? 'plum' : u.role === 'manager' ? 'blue' : 'grey'} /> },
    { key: 'last', label: 'Last active', render: u => dateTimeLabel(u.lastActive) },
    { key: 'status', label: 'Status', render: u => <ActiveChip active={u.active} off="Turned off" /> },
    {
      key: 'on',
      label: 'Can log in',
      align: 'right',
      render: u => (
        <Switch
          checked={u.active}
          disabled={u.active && u.role === 'superAdmin' && superAdmins === 1}
          onClick={e => e.stopPropagation()}
          onChange={() => { dispatch(toggleAdmin(u.id)); dispatch(notify({ message: `${u.name} ${u.active ? 'can no longer log in' : 'can log in again'}`, severity: u.active ? 'info' : 'success' })); }}
          slotProps={{ input: { 'aria-label': `${u.name} can log in` } }}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Admin users" subtitle="People who can use this admin panel, what they can do, and everything they changed." actions={<Button variant="contained" startIcon={<PersonAddRoundedIcon />} onClick={() => setForm({ id: '', name: '', email: '', role: 'manager', active: true, lastActive: nowIso() })}>Add admin</Button>} />
      <Grid container spacing={2.5}>
        <Grid size={12}>
          <Grid container spacing={2}>
            {(Object.keys(ROLES) as AdminRole[]).map(r => (
              <Grid key={r} size={{ xs: 12, md: 4 }}>
                <SectionCard title={ROLES[r].label}>
                  <Typography variant="body2" color="text.secondary">{ROLES[r].can}</Typography>
                </SectionCard>
              </Grid>
            ))}
          </Grid>
        </Grid>
        <Grid size={12}>
          <ListToolbar {...userList} noun="admins" searchPlaceholder="Search name or email…" />
          <DataTable columns={columns} rows={userList.rows} rowKey={u => u.id} total={userList.total} page={userList.params.page} limit={userList.params.limit} onPage={page => userList.set({ page })} onLimit={limit => userList.set({ limit })} onRowClick={u => setForm({ ...u })} />
        </Grid>
        <Grid size={12}>
          <SectionCard title="Activity log" subtitle="Every change made in the admin panel, newest first." padded={false}>
            <DataTable
              columns={[
                { key: 'what', label: 'What changed', render: (a: Activity) => a.what },
                { key: 'who', label: 'Who', render: (a: Activity) => a.who },
                { key: 'on', label: 'When', render: (a: Activity) => dateTimeLabel(a.on) },
              ]}
              rows={logList.rows}
              rowKey={a => a.id}
              total={logList.total}
              page={logList.page}
              limit={15}
              onPage={logList.setPage}
              onLimit={() => undefined}
            />
          </SectionCard>
        </Grid>
      </Grid>
      <FormDialog
        open={!!form}
        title={form?.id ? 'Edit admin' : 'Add admin'}
        submitLabel="Save"
        submitDisabled={invalid}
        onClose={() => setForm(null)}
        onSubmit={() => {
          if (!form) return;
          const user = { ...form, id: form.id || `ad-${users.length + 1}`, name: form.name.trim(), email: form.email.trim().toLowerCase() };
          dispatch(saveAdmin(user));
          dispatch(notify({ message: form.id ? `${user.name} saved` : `${user.name} added as ${ROLES[user.role].label} · they get a login link by email` }));
          setForm(null);
        }}
      >
        {form && (
          <>
            <TextField label="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
            <TextField label="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} error={emailTaken} helperText={emailTaken ? 'Another admin has this email' : 'They log in with this email'} />
            <TextField
              select
              label="Role"
              value={form.role}
              disabled={form.role === 'superAdmin' && superAdmins === 1 && users.some(u => u.id === form.id)}
              onChange={e => setForm({ ...form, role: e.target.value as AdminRole })}
              helperText={ROLES[form.role].can}
            >
              {(Object.keys(ROLES) as AdminRole[]).map(r => <MenuItem key={r} value={r}>{ROLES[r].label}</MenuItem>)}
            </TextField>
          </>
        )}
      </FormDialog>
    </>
  );
}

/** The activity log pages on its own (the URL params belong to the admin list above). */
function useListLog(activity: Activity[]) {
  const [page, setPage] = useState(1);
  return { rows: activity.slice((page - 1) * 15, page * 15), total: activity.length, page, setPage };
}
