import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import { Button, Grid, MenuItem, Switch, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { ActiveChip, DataTable, FormDialog, ListToolbar, PageHeader, SectionCard, StatusChip, type Column } from '../../components/common';
import { useAddAdminMutation, useListActivityQuery, useListAdminsQuery, useMeQuery, useUpdateAdminMutation, type ActivityRow } from '../../api';
import { useAccess } from '../../access/access';
import { ADMIN_MODULES, accessOf, type AdminAccess } from '../../contract';
import { AccessGrid } from './AccessGrid';
import type { ApiFailure } from '../../api/baseQuery';
import { useListParams } from '../../hooks/useListParams';
import type { AdminRole, AdminUser } from '../../types/models';
import { EMAIL_PATTERN, dateTimeLabel, nowIso } from '../../utils/format';

const ROLES: Record<AdminRole, { label: string; can: string }> = {
  superAdmin: { label: 'Super admin', can: 'Everything, including settings, money and admin users. Always full access.' },
  manager: { label: 'Manager', can: 'Starts with: customers, boutiques, orders, dresses, content and offers. Money and settings view only. Change any module below.' },
  support: { label: 'Support', can: 'Starts with: view customers, boutiques and orders, and hide reviews. Change any module below.' },
};

const sameAccess = (a: AdminAccess, b: AdminAccess) => ADMIN_MODULES.every(m => a[m] === b[m]);

type Form = AdminUser & { password: string };

/** Passwords are at least 10 characters (the API checks the same). */
const PASSWORD_MIN = 10;

export default function AdminsPage() {
  const list = useListParams();
  const { params } = list;
  const admins = useListAdminsQuery({ search: params.search, page: params.page, limit: params.limit }, { refetchOnMountOrArgChange: true });
  const [logPage, setLogPage] = useState(1);
  const { can } = useAccess();
  const myId = useMeQuery().data?.id;
  const activity = useListActivityQuery({ page: logPage, limit: 15 }, { refetchOnMountOrArgChange: true, skip: !can('activity') });
  const [addAdmin, adding] = useAddAdminMutation();
  const [updateAdmin, updating] = useUpdateAdminMutation();
  const users = admins.data?.items ?? [];
  const [form, setForm] = useState<Form | null>(null);
  const [emailTakenFor, setEmailTakenFor] = useState('');
  const emailTaken = !!form && emailTakenFor !== '' && emailTakenFor === form.email.trim().toLowerCase();
  const passwordBad = !!form && (form.id ? form.password.length > 0 && form.password.length < PASSWORD_MIN : form.password.length < PASSWORD_MIN);
  const invalid = !form || form.name.trim().length < 2 || !EMAIL_PATTERN.test(form.email.trim()) || emailTaken || passwordBad || adding.isLoading || updating.isLoading;
  // The API keeps one super admin who can log in; the switch is also locked here when this list shows only one.
  const superAdmins = users.filter(u => u.role === 'superAdmin' && u.active).length;

  const submit = async () => {
    if (!form) return;
    const body = { name: form.name.trim(), email: form.email.trim().toLowerCase(), role: form.role };
    // Access goes only when it was changed (and never for a super admin: they always have everything).
    const before = users.find(u => u.id === form.id);
    const accessChanged = form.role !== 'superAdmin' && (!before || before.role !== form.role ? !sameAccess(form.access, accessOf(form.role)) : !sameAccess(form.access, before.access));
    const access = accessChanged ? { access: form.access } : {};
    try {
      if (form.id) await updateAdmin({ id: form.id, ...body, ...access, ...(form.password ? { password: form.password } : {}) }).unwrap();
      else await addAdmin({ ...body, ...access, password: form.password }).unwrap();
      setForm(null);
    } catch (e) {
      if ((e as ApiFailure).code === 'email_taken') setEmailTakenFor(body.email);
    }
  };

  const columns: Column<AdminUser>[] = [
    { key: 'name', label: 'Name', render: u => <b>{u.name}</b> },
    { key: 'email', label: 'Email', render: u => u.email },
    { key: 'role', label: 'Role', render: u => <StatusChip label={ROLES[u.role].label} tone={u.role === 'superAdmin' ? 'plum' : u.role === 'manager' ? 'blue' : 'grey'} /> },
    { key: 'access', label: 'Access', render: u => (u.role === 'superAdmin' ? 'Full access' : u.customAccess ? <StatusChip label="Custom" tone="violet" /> : 'Role default') },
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
          onChange={() => void updateAdmin({ id: u.id, active: !u.active })}
          slotProps={{ input: { 'aria-label': `${u.name} can log in` } }}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Admin users" subtitle="People who can use this admin panel, what they can do, and everything they changed." actions={<Button variant="contained" startIcon={<PersonAddRoundedIcon />} onClick={() => setForm({ id: '', name: '', email: '', role: 'manager', active: true, lastActive: nowIso(), password: '', access: accessOf('manager'), customAccess: false })}>Add admin</Button>} />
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
          <ListToolbar {...list} total={admins.data?.meta.total ?? 0} noun="admins" searchPlaceholder="Search name or email…" />
          <DataTable columns={columns} rows={users} rowKey={u => u.id} total={admins.data?.meta.total ?? 0} page={params.page} limit={params.limit} onPage={page => list.set({ page })} onLimit={limit => list.set({ limit })} onRowClick={u => setForm({ ...u, password: '' })} loading={admins.isFetching && !admins.currentData} />
        </Grid>
        {can('activity') && <Grid size={12}>
          <SectionCard title="Activity log" subtitle="Every change made in the admin panel, newest first." padded={false}>
            <DataTable
              columns={[
                { key: 'what', label: 'What changed', render: (a: ActivityRow) => a.summary },
                { key: 'who', label: 'Who', render: (a: ActivityRow) => a.actorName },
                { key: 'on', label: 'When', render: (a: ActivityRow) => dateTimeLabel(a.createdAt) },
              ]}
              rows={activity.data?.items ?? []}
              rowKey={a => a.id}
              total={activity.data?.meta.total ?? 0}
              page={logPage}
              limit={15}
              onPage={setLogPage}
              onLimit={() => undefined}
              loading={activity.isFetching && !activity.currentData}
            />
          </SectionCard>
        </Grid>}
      </Grid>
      <FormDialog
        open={!!form}
        title={form?.id ? 'Edit admin' : 'Add admin'}
        submitLabel="Save"
        submitDisabled={invalid}
        onClose={() => setForm(null)}
        onSubmit={() => void submit()}
      >
        {form && (
          <>
            <TextField label="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
            <TextField label="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} error={emailTaken} helperText={emailTaken ? 'Another admin has this email' : 'They log in with this email'} />
            <TextField
              label={form.id ? 'New password' : 'Password'}
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              error={passwordBad && form.password.length > 0}
              helperText={form.id ? `Leave empty to keep their password. At least ${PASSWORD_MIN} characters; they log in again.` : `At least ${PASSWORD_MIN} characters. Share it with them so they can log in.`}
            />
            <TextField
              select
              label="Role"
              value={form.role}
              disabled={form.role === 'superAdmin' && superAdmins === 1 && users.some(u => u.id === form.id && u.role === 'superAdmin')}
              // A new role starts from its own template.
              onChange={e => setForm({ ...form, role: e.target.value as AdminRole, access: accessOf(e.target.value as AdminRole) })}
              helperText={ROLES[form.role].can}
            >
              {(Object.keys(ROLES) as AdminRole[]).map(r => <MenuItem key={r} value={r}>{ROLES[r].label}</MenuItem>)}
            </TextField>
            <AccessGrid role={form.role} value={form.access} onChange={access => setForm({ ...form, access })} disabled={!!form.id && form.id === myId} />
          </>
        )}
      </FormDialog>
    </>
  );
}
