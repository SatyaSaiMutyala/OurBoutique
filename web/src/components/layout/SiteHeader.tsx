import { useState } from 'react';
import { Box, Drawer, IconButton } from '@mui/material';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LOCATION_LABEL, mainNav, type NavItem } from '../../data/site';
import { paths } from '../../constants/routes';
import { useAuth } from '../../store';
import { colors, gradients, shadows } from '../../theme/tokens';
import { Icon } from '../common/Icon';
import { BrandLogo } from './BrandLogo';

const isActive = (item: NavItem, pathname: string) =>
  item.to === pathname || item.match.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`));

/**
 * Sticky site header.
 * ≥1200: logo · nav · location · profile · Book a Tailor (design layout)
 * 900–1199: location pill hidden
 * <900: logo + Book a Tailor + menu button → drawer with nav, location and profile
 */
export function SiteHeader() {
  const { pathname } = useLocation();
  const { signedIn, user } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const profile = signedIn ? (
    <Link
      to={paths.account()}
      style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: colors.text }}
    >
      <img src={user.avatar} alt="" style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }} />
      {user.name}
    </Link>
  ) : (
    <Link
      to={paths.login(pathname)}
      style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: colors.text }}
    >
      <Icon name="user" size={20} color={colors.primary} />
      Sign in
    </Link>
  );

  const location = (
    <Link
      to={paths.boutiques}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '9px 14px',
        borderRadius: 22,
        background: colors.tint,
        border: `1px solid ${colors.border}`,
        fontSize: 14,
        fontWeight: 600,
        color: colors.text,
        whiteSpace: 'nowrap',
      }}
    >
      <Icon name="mapPin" size={16} color={colors.primary} />
      {LOCATION_LABEL}
      <Icon name="chevronDown" size={14} color={colors.text} />
    </Link>
  );

  const bookCta = (
    <Link
      to={paths.boutiques}
      className="press shine"
      style={{
        padding: '12px 20px',
        borderRadius: 12,
        background: gradients.primaryButton,
        color: colors.white,
        fontSize: 15,
        fontWeight: 700,
        boxShadow: shadows.button,
        whiteSpace: 'nowrap',
      }}
    >
      Book a Tailor
    </Link>
  );

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        background: 'rgba(255,255,255,0.96)',
        backdropFilter: 'saturate(1.2) blur(6px)',
        borderBottom: `1px solid ${colors.border}`,
        boxShadow: shadows.header,
      }}
    >
      <Box
        className="wrap"
        sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, md: 3.5 }, py: '14px' }}
      >
        <BrandLogo />

        <Box
          component="nav"
          aria-label="Main"
          sx={{ display: { xs: 'none', md: 'flex' }, gap: { md: 2.5, lg: 3.25 }, flex: 1, justifyContent: 'center' }}
        >
          {mainNav.map(item => (
            <NavLink
              key={item.label}
              to={item.to}
              className={`navlink${isActive(item, pathname) ? ' active' : ''}`}
              style={{ color: isActive(item, pathname) ? colors.primary : undefined, whiteSpace: 'nowrap' }}
            >
              {item.label}
            </NavLink>
          ))}
        </Box>

        <Box sx={{ display: { xs: 'none', lg: 'flex' } }}>{location}</Box>
        <Box sx={{ display: { xs: 'none', md: 'flex' } }}>{profile}</Box>
        <Box sx={{ display: { xs: 'none', sm: 'flex' }, ml: { xs: 'auto', md: 0 } }}>{bookCta}</Box>

        <IconButton
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          sx={{ display: { md: 'none' }, ml: { xs: 'auto', sm: 0 }, border: `1px solid ${colors.border}`, borderRadius: '12px' }}
        >
          <Icon name="menu" size={22} color={colors.primaryDeep} />
        </IconButton>
      </Box>

      <Drawer
        anchor="right"
        open={open}
        onClose={close}
        slotProps={{ paper: { sx: { width: 'min(86vw, 340px)', bgcolor: colors.page, p: 2.5, gap: 2.5 } } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BrandLogo size="sm" onClick={close} />
          <IconButton aria-label="Close menu" onClick={close}>
            <Icon name="close" size={22} color={colors.text} />
          </IconButton>
        </Box>
        <Box onClick={close}>{profile}</Box>
        <Box component="nav" aria-label="Mobile" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {mainNav.map(item => {
            const active = isActive(item, pathname);
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={close}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  fontSize: 15,
                  fontWeight: 600,
                  color: active ? colors.primary : colors.text,
                  background: active ? colors.tintPink : 'transparent',
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </Box>
        <Box onClick={close} sx={{ display: 'flex' }}>{location}</Box>
        <Box onClick={close} sx={{ display: 'flex', '& a': { flex: 1, textAlign: 'center' } }}>{bookCta}</Box>
      </Drawer>
    </Box>
  );
}
