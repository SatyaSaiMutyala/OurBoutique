import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import WalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import { Box, Grid, List, ListItemButton, ListItemText, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import bannerImage from '../../assets/images/banners/tailor-banner.jpg';
import { OrderStatusChip, SectionCard, StatCard } from '../../components/common';
import { useAppSelector } from '../../store/hooks';
import { colors, gradients } from '../../theme';
import { DEMO_TODAY, dateTimeLabel, inr } from '../../utils/format';
import { moneySummary } from '../../utils/money';
import { itemsLabel, quoteOf } from '../../utils/orders';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

function SectionTitle({ children }: { children: string }) {
  return (
    <Typography variant="h6" component="h2" sx={{ mb: 1.5, fontSize: 17 }}>
      {children}
    </Typography>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'));
  const state = useAppSelector(s => s);
  const money = useMemo(() => moneySummary(state), [state]);
  const { orders, boutiques, dresses, customers } = state;
  const firstName = state.ui.adminName.split(' ')[0];
  const name = (id: string) => boutiques.find(b => b.id === id)?.name ?? id;

  const todo = [
    { count: boutiques.filter(b => b.status === 'pending').length, label: 'boutiques waiting for approval', to: '/boutiques?status=pending' },
    { count: orders.filter(o => o.status === 'request').length, label: 'new tailoring requests (boutique hasn’t replied)', to: '/orders?status=new' },
    { count: orders.filter(o => o.status === 'awaitingPayment').length, label: 'orders waiting for the customer’s advance', to: '/orders?status=advance' },
    { count: orders.filter(o => o.status === 'outForDelivery' && !o.balance?.paidOn).length, label: 'deliveries with the balance still to collect', to: '/orders?status=delivery' },
    { count: dresses.orders.filter(o => o.status === 'placed').length, label: 'dress orders the boutique must pack', to: '/dress-orders?status=placed' },
    { count: dresses.orders.filter(o => o.status === 'packed').length, label: 'dress parcels waiting for pickup', to: '/dress-orders?status=packed' },
    { count: money.withdrawalsToPayCount, label: `withdrawal requests to pay (${inr(money.withdrawalsToPay)})`, to: '/money?tab=withdrawals' },
    { count: dresses.items.filter(d => d.status === 'pending').length, label: 'new dresses waiting for approval', to: '/dresses?status=pending' },
  ].filter(t => t.count > 0);

  const today = {
    bookings: orders.filter(o => o.createdOn.startsWith(DEMO_TODAY)).length,
    dressOrders: dresses.orders.filter(o => o.placedOn.startsWith(DEMO_TODAY)).length,
    visits: orders.filter(o => o.visit.date === DEMO_TODAY && (o.status === 'accepted' || o.status === 'awaitingPayment')).length,
    newCustomers: customers.filter(c => c.joinedOn >= '2026-12-18').length,
  };

  const recent = [...orders].sort((a, b) => b.createdOn.localeCompare(a.createdOn)).slice(0, 6);

  return (
    <>
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          mb: 3.5,
          borderRadius: 5,
          background: gradients.hero,
          border: `1px solid ${colors.border}`,
          minHeight: { md: 188 },
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, p: { xs: 2.5, md: 3.5 }, maxWidth: { md: '62%' } }}>
          <Typography sx={{ fontSize: 13, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: colors.magenta }}>
            {greeting()}, {firstName}
          </Typography>
          <Typography variant="h4" component="h1" sx={{ mt: 0.5, fontSize: { xs: 26, md: 32 } }}>
            Dashboard
          </Typography>
          <Typography sx={{ mt: 1, color: colors.heading, opacity: 0.8, lineHeight: 1.6, fontSize: 14.5 }}>
            Customers pay {state.settings.advancePct}% after the tailor’s measurements and the rest at delivery. We keep {state.settings.commissionPct}% of every
            tailoring order; the rest goes to the boutique’s wallet. On dresses we add each boutique’s commission on top of its price.
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', gap: 1 }}>
            {todo.length ? (
              <Box sx={{ px: 1.5, py: 0.6, borderRadius: 999, bgcolor: colors.white, color: colors.plum, fontWeight: 800, fontSize: 13, boxShadow: '0 2px 8px rgba(110,10,94,.10)' }}>
                {todo.reduce((n, t) => n + t.count, 0)} things need you
              </Box>
            ) : (
              <Box sx={{ px: 1.5, py: 0.6, borderRadius: 999, bgcolor: colors.white, color: colors.success, fontWeight: 800, fontSize: 13 }}>All caught up</Box>
            )}
          </Stack>
        </Box>
        <Box
          component="img"
          src={bannerImage}
          alt=""
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            right: 0,
            top: 0,
            height: '100%',
            width: '40%',
            objectFit: 'cover',
            maskImage: 'linear-gradient(90deg, transparent 0%, #000 35%)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 35%)',
          }}
        />
      </Box>

      <SectionTitle>Money</SectionTitle>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Collected online', value: inr(money.online), hint: 'Advances, balances and dress orders paid in the app', icon: <PaymentsRoundedIcon fontSize="small" />, accent: colors.info, to: '/money?tab=payments' },
          { label: 'Cash collected', value: inr(money.cash), hint: 'Balances customers paid in cash at delivery (kept by the boutique)', icon: <SavingsRoundedIcon fontSize="small" />, accent: colors.orange, to: '/money?tab=payments&method=cash' },
          { label: 'Our commission', value: inr(money.commission), hint: `Tailoring ${inr(money.tailoringCommission)} · Dresses ${inr(money.dressCommission)}`, icon: <AccountBalanceRoundedIcon fontSize="small" />, accent: colors.success, to: '/money' },
          { label: 'In boutique wallets', value: inr(money.wallets), hint: 'We owe this to boutiques; they withdraw it', icon: <WalletRoundedIcon fontSize="small" />, accent: colors.plum, to: '/money?tab=wallets' },
          { label: 'Withdrawals to pay', value: inr(money.withdrawalsToPay), hint: `${money.withdrawalsToPayCount} request${money.withdrawalsToPayCount === 1 ? '' : 's'} waiting`, icon: <StorefrontRoundedIcon fontSize="small" />, accent: colors.magenta, to: '/money?tab=withdrawals' },
        ].map(c => (
          <Grid key={c.label} size={{ xs: 12, sm: 6, lg: 2.4 }}>
            <StatCard label={c.label} value={c.value} hint={c.hint} icon={c.icon} accent={c.accent} onClick={() => navigate(c.to)} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Needs your attention" subtitle={todo.length ? 'Tap a line to open the list' : undefined} padded={false}>
            {todo.length ? (
              <List disablePadding>
                {todo.map(t => (
                  <ListItemButton key={t.label} onClick={() => navigate(t.to)} divider sx={{ px: 2.75, py: 1.25 }}>
                    <Box sx={{ minWidth: 36, height: 30, px: 1, mr: 1.75, borderRadius: 2.5, background: gradients.button, color: colors.white, fontWeight: 800, fontSize: 14, display: 'grid', placeItems: 'center' }}>{t.count}</Box>
                    <ListItemText primary={t.label} slotProps={{ primary: { sx: { fontWeight: 600, fontSize: 14.5 } } }} />
                    <ChevronRightRoundedIcon sx={{ color: colors.faint }} />
                  </ListItemButton>
                ))}
              </List>
            ) : (
              <Typography sx={{ p: 2.75 }} color="text.secondary">
                All caught up 🎉
              </Typography>
            )}
          </SectionCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard title="Today">
            <Grid container spacing={1.5}>
              {(
                [
                  ['New tailoring bookings', today.bookings, colors.plum, colors.tint],
                  ['Home visits today', today.visits, colors.info, colors.infoBg],
                  ['New dress orders', today.dressOrders, colors.orange, colors.orangeBg],
                  ['New customers this week', today.newCustomers, colors.success, colors.successBg],
                ] as const
              ).map(([label, value, fg, bg]) => (
                <Grid key={label} size={6}>
                  <Box sx={{ p: 2, borderRadius: 3.5, bgcolor: bg, height: '100%' }}>
                    <Typography sx={{ fontSize: 30, fontWeight: 800, color: fg, lineHeight: 1.1 }}>{value}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, color: colors.heading, fontWeight: 600 }}>
                      {label}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </SectionCard>
        </Grid>
        <Grid size={12}>
          <SectionCard title="Latest tailoring orders" action={<Typography component="a" href="/orders" onClick={e => { e.preventDefault(); navigate('/orders'); }} sx={{ color: 'secondary.main', fontWeight: 700, textDecoration: 'none' }}>See all</Typography>} padded={false}>
            {phone ? (
              <List disablePadding>
                {recent.map(o => (
                  <ListItemButton key={o.id} divider onClick={() => navigate(`/orders/${o.id}`)} sx={{ px: 2.25, py: 1.25, gap: 1.5 }}>
                    <ListItemText
                      primary={`${o.id} · ${o.customerName}`}
                      secondary={`${itemsLabel(o)} · ${name(o.boutiqueId)}`}
                      slotProps={{ primary: { sx: { fontWeight: 700, fontSize: 14 } }, secondary: { noWrap: true } }}
                      sx={{ minWidth: 0 }}
                    />
                    <Stack sx={{ alignItems: 'flex-end', gap: 0.5, flexShrink: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        {inr(quoteOf(o).customerTotal)}
                      </Typography>
                      <OrderStatusChip status={o.status} />
                    </Stack>
                  </ListItemButton>
                ))}
              </List>
            ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 700 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Order</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Boutique</TableCell>
                    <TableCell>Booked</TableCell>
                    <TableCell align="right">Bill</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recent.map(o => (
                    <TableRow key={o.id} hover onClick={() => navigate(`/orders/${o.id}`)} sx={{ cursor: 'pointer' }}>
                      <TableCell>
                        <Stack>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{o.id}</Typography>
                          <Typography variant="caption" color="text.secondary">{itemsLabel(o)}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{o.customerName}</TableCell>
                      <TableCell>{name(o.boutiqueId)}</TableCell>
                      <TableCell>{dateTimeLabel(o.createdOn)}</TableCell>
                      <TableCell align="right">{inr(quoteOf(o).customerTotal)}</TableCell>
                      <TableCell>
                        <OrderStatusChip status={o.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
            )}
          </SectionCard>
        </Grid>
      </Grid>
    </>
  );
}
