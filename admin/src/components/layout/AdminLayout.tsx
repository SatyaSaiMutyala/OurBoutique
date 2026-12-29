import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { AppBar, Avatar, Box, Drawer, IconButton, ListItemIcon, Menu, MenuItem, Toolbar, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { useDressCountsQuery, useGetServicesQuery, useGetSettingsQuery, useMeQuery, useMoneySummaryQuery, useOpenOrdersQuery, usePendingBoutiquesQuery } from '../../api';
import { useSignOut } from '../../api/useAuth';
import { useLiveUpdates } from '../../live/useLiveUpdates';
import { useAccess } from '../../access/access';
import { colors, gradients, SIDEBAR_WIDTH } from '../../theme';
import { initials } from '../../utils/format';
import { PageLoader } from './PageLoader';
import { GlobalSearch } from './GlobalSearch';
import { NotificationBell } from './NotificationBell';
import { Sidebar } from './Sidebar';

export function AdminLayout() {
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up('lg'));
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const adminName = useAppSelector(s => s.ui.adminName);
  const signOut = useSignOut();
  // Loaded once when the panel opens (every page reads them); each save updates them. No polling.
  const me = useMeQuery();
  const settings = useGetSettingsQuery();
  const services = useGetServicesQuery();
  // Pages show their own figures from these: shimmer until the first answer (never the built-in defaults first).
  const firstLoad = me.isLoading || settings.isLoading || services.isLoading;
  // The Boutiques, Tailoring orders, Dresses and Money badges: loaded once, refreshed when the admin changes one (no polling).
  // Only for the modules this admin may open (the server refuses the rest).
  const { loaded, can } = useAccess();
  usePendingBoutiquesQuery(undefined, { skip: !loaded || !can('boutiques') });
  useOpenOrdersQuery(undefined, { skip: !loaded || !can('orders') });
  useMoneySummaryQuery(undefined, { skip: !loaded || !can('money') });
  useDressCountsQuery(undefined, { skip: !loaded || !(can('dresses') || can('dressOrders')) });
  // …and kept current as things happen: the server says what changed over a WebSocket.
  useLiveUpdates();

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {wide ? (
        <Box sx={{ width: SIDEBAR_WIDTH, flexShrink: 0, position: 'fixed', inset: '0 auto 0 0' }}>
          <Sidebar />
        </Box>
      ) : (
        <Drawer open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH } } }}>
          <Sidebar onNavigate={() => setOpen(false)} />
        </Drawer>
      )}
      <Box sx={{ flex: 1, minWidth: 0, ml: wide ? `${SIDEBAR_WIDTH}px` : 0 }}>
        <AppBar position="sticky" color="inherit" sx={{ bgcolor: 'rgba(250,246,249,.78)', backdropFilter: 'saturate(1.4) blur(12px)', borderBottom: `1px solid ${colors.border}` }}>
          <Toolbar sx={{ gap: { xs: 1, sm: 1.5 }, minHeight: { xs: 64, md: 70 }, px: { xs: 2, md: 3.5 } }}>
            {!wide && (
              <IconButton edge="start" aria-label="Open menu" onClick={() => setOpen(true)} sx={{ bgcolor: colors.white, border: `1px solid ${colors.border}` }}>
                <MenuRoundedIcon />
              </IconButton>
            )}
            <GlobalSearch />
            <Box sx={{ flex: { xs: 0, sm: 1 } }} />
            <NotificationBell />
            <Box
              component="button"
              type="button"
              aria-label="Account"
              onClick={e => setMenu(e.currentTarget)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                p: 0.5,
                pr: { xs: 0.5, sm: 1.5 },
                border: `1px solid ${colors.border}`,
                borderRadius: 999,
                bgcolor: colors.white,
                cursor: 'pointer',
                font: 'inherit',
                transition: 'box-shadow .15s',
                '&:hover': { boxShadow: '0 4px 14px rgba(110,10,94,.12)' },
              }}
            >
              <Avatar sx={{ width: 32, height: 32, background: gradients.button, fontSize: 13, fontWeight: 800 }}>{initials(adminName)}</Avatar>
              <Typography component="span" sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 13.5, fontWeight: 700, color: colors.heading }}>
                {adminName}
              </Typography>
            </Box>
            <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
              <MenuItem disabled>
                <Typography variant="body2">Signed in as {adminName}</Typography>
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setMenu(null);
                  signOut();
                }}
              >
                <ListItemIcon>
                  <LogoutRoundedIcon fontSize="small" />
                </ListItemIcon>
                Log out
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ px: { xs: 2, md: 3.5 }, py: { xs: 2.5, md: 3.5 }, maxWidth: 1440, mx: 'auto' }}>
          <Suspense fallback={<PageLoader />}>{firstLoad ? <PageLoader /> : <Outlet />}</Suspense>
        </Box>
      </Box>
    </Box>
  );
}
