import { Box, List, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Typography } from '@mui/material';
import { NavLink, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAppSelector } from '../../store/hooks';
import { colors, fonts, gradients } from '../../theme';
import { initials } from '../../utils/format';
import { useAccess } from '../../access/access';
import { NAV_GROUPS } from './nav';

const isActive = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`));

const WHITE_70 = 'rgba(255,255,255,.72)';
const WHITE_45 = 'rgba(255,255,255,.45)';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const state = useAppSelector(s => s);
  const adminName = state.ui.adminName;
  const { can } = useAccess();
  return (
    <Box
      component="nav"
      aria-label="Admin menu"
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', background: gradients.sidebar, color: colors.white }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.5, pt: 2.75, pb: 2.25 }}>
        <Box sx={{ width: 42, height: 42, borderRadius: 3, bgcolor: colors.white, display: 'grid', placeItems: 'center', boxShadow: '0 6px 16px rgba(0,0,0,.18)', flexShrink: 0 }}>
          <Box component="img" src={logo} alt="" sx={{ width: 30, height: 30, objectFit: 'contain' }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: 17, lineHeight: 1.15 }}>My Style Boutique</Typography>
          <Typography sx={{ fontSize: 12, color: WHITE_45, fontWeight: 600, letterSpacing: 0.4 }}>ADMIN PANEL</Typography>
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          // Fixed menu: no bounce, and the page never scrolls behind it.
          overscrollBehavior: 'none',
          // Still scrolls with the wheel / touch, but without a visible scrollbar.
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          pb: 1,
        }}
      >
        {NAV_GROUPS.map(group => ({ ...group, items: group.items.filter(i => (!i.show || i.show(state)) && (!i.module || can(i.module))) })).filter(g => g.items.length).map(group => (
          <List
            key={group.title}
            dense
            subheader={
              <ListSubheader
                disableSticky
                sx={{ bgcolor: 'transparent', lineHeight: '30px', fontSize: 10.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: WHITE_45, px: 1.5 }}
              >
                {group.title}
              </ListSubheader>
            }
            sx={{ px: 1.5, py: 0.25 }}
          >
            {group.items.map(item => {
              const active = isActive(pathname, item.to);
              const count = item.badge?.(state) ?? 0;
              const Icon = item.icon;
              return (
                <ListItemButton
                  key={item.to}
                  component={NavLink}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={onNavigate}
                  selected={active}
                  sx={{
                    position: 'relative',
                    borderRadius: 2.5,
                    mb: 0.25,
                    py: 0.9,
                    color: WHITE_70,
                    transition: 'background .15s, color .15s',
                    '&:hover': { bgcolor: 'rgba(255,255,255,.08)', color: colors.white },
                    '&.Mui-selected': { bgcolor: 'rgba(255,255,255,.16)', color: colors.white },
                    '&.Mui-selected:hover': { bgcolor: 'rgba(255,255,255,.2)' },
                    '&.Mui-selected::before': {
                      content: '""',
                      position: 'absolute',
                      left: -12,
                      top: 8,
                      bottom: 8,
                      width: 4,
                      borderRadius: '0 4px 4px 0',
                      bgcolor: colors.pink,
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={item.label} slotProps={{ primary: { sx: { fontWeight: active ? 800 : 600, fontSize: 14 } } }} />
                  {count > 0 && (
                    <Box
                      component="span"
                      aria-label={`${count} waiting`}
                      sx={{ minWidth: 22, height: 22, px: 0.75, borderRadius: 999, bgcolor: colors.magenta, color: colors.white, fontSize: 12, fontWeight: 800, display: 'grid', placeItems: 'center' }}
                    >
                      {count}
                    </Box>
                  )}
                </ListItemButton>
              );
            })}
          </List>
        ))}
      </Box>

      <Box sx={{ m: 1.5, p: 1.5, borderRadius: 3, bgcolor: 'rgba(255,255,255,.08)', display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Box sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: colors.pink, color: colors.plum, fontWeight: 800, fontSize: 13, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          {initials(adminName)}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 13.5, fontWeight: 700 }} noWrap>
            {adminName}
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: WHITE_45 }}>Signed in</Typography>
        </Box>
      </Box>
    </Box>
  );
}
