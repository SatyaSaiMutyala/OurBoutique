import { useState, type FormEvent } from 'react';
import { Box } from '@mui/material';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { mainNav, type NavItem } from '../../data/site';
import { paths } from '../../constants/routes';
import { useAuth, useCart } from '../../store';
import { brand, colors, fonts } from '../../theme/tokens';
import { BellLink } from '../../features/notifications/BellLink';
import { Icon } from '../common/Icon';
import { BrandLogo } from './BrandLogo';

const isActive = (item: NavItem, pathname: string) =>
  item.to === pathname || item.match.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`));

/** Bag icon with the magenta count badge (same as the phone header). */
function BagLink() {
  const { count } = useCart();
  return (
    <Link
      to={paths.cart}
      aria-label={count ? `Bag, ${count} item${count === 1 ? '' : 's'}` : 'Bag'}
      className="press"
      style={{ position: 'relative', display: 'inline-flex', padding: 6, color: brand.heading }}
    >
      <Icon name="bag" size={27} color={brand.heading} strokeWidth={1.8} />
      {count > 0 && (
        <span
          data-testid="site-bag-badge"
          style={{
            position: 'absolute',
            top: -1,
            right: -3,
            minWidth: 19,
            height: 19,
            padding: '0 5px',
            boxSizing: 'border-box',
            borderRadius: 10,
            background: brand.badge,
            color: colors.white,
            fontSize: 11.5,
            fontWeight: 700,
            lineHeight: '16px',
            textAlign: 'center',
            border: `1.5px solid ${colors.white}`,
          }}
        >
          {count}
        </span>
      )}
    </Link>
  );
}

/** Inline search (≥1200) — submits to /search; an icon link below that. */
function HeaderSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(paths.search(q.trim() || undefined));
  };
  return (
    <>
      <Box
        component="form"
        role="search"
        onSubmit={submit}
        sx={{
          display: { xs: 'none', lg: 'flex' },
          alignItems: 'center',
          gap: 1,
          width: 260,
          height: 42,
          px: 1.75,
          borderRadius: 999,
          border: `1px solid ${brand.cardBorder}`,
          background: brand.lavenderCard,
          '&:focus-within': { borderColor: brand.plum },
        }}
      >
        <Icon name="search" size={18} color={brand.plum} />
        <input
          aria-label="Search tailors, dresses, boutiques"
          placeholder="Search tailors, dresses…"
          value={q}
          onChange={e => setQ(e.target.value)}
          style={{
            flex: 1,
            minWidth: 0,
            border: 0,
            outline: 0,
            background: 'transparent',
            fontFamily: fonts.body,
            fontSize: 14,
            color: colors.text,
          }}
        />
      </Box>
      <Box sx={{ display: { xs: 'inline-flex', lg: 'none' } }}>
        <Link to={paths.search()} aria-label="Search" className="press" style={{ display: 'inline-flex', padding: 6 }}>
          <Icon name="search" size={25} color={brand.heading} />
        </Link>
      </Box>
    </>
  );
}

/**
 * Sticky site header — the desktop form of the redesign's app header (web/design/mobile-v2):
 * logo · Home / Tailoring / Shop Now (pink pill) / Boutiques / My Account · search · bag · profile · Book a Tailor.
 * Below 900px the site renders the app shell instead, so this is desktop/laptop only.
 */
export function SiteHeader() {
  const { pathname, search } = useLocation();
  const { signedIn, user } = useAuth();

  const profile = signedIn ? (
    <Link
      to={paths.account()}
      aria-label={`My account, ${user.name}`}
      className="press"
      style={{ display: 'inline-flex', borderRadius: '50%', border: `2px solid ${brand.navPill}` }}
    >
      <img src={user.avatar} alt="" style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }} />
    </Link>
  ) : (
    <Link
      to={pathname === '/login' ? pathname + search : paths.login(pathname + search)}
      style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14.5, fontWeight: 700, color: brand.heading }}
    >
      <Icon name="user" size={20} color={brand.plum} />
      Sign in
    </Link>
  );

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'saturate(1.2) blur(6px)',
        borderBottom: `1px solid ${brand.divider}`,
        boxShadow: '0 4px 18px rgba(110,10,94,0.05)',
      }}
    >
      <Box className="wrap" sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, lg: 2.5 }, py: '10px' }}>
        <BrandLogo />

        <Box
          component="nav"
          aria-label="Main"
          sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, lg: 1 }, flex: 1, justifyContent: 'center' }}
        >
          {mainNav.map(item => {
            const active = isActive(item, pathname);
            const pill = item.pill;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                style={{
                  position: 'relative',
                  padding: pill ? '8px 16px' : '8px 12px',
                  borderRadius: 999,
                  background: pill ? brand.navPill : 'transparent',
                  color: active || pill ? brand.navActive : brand.heading,
                  fontSize: 15,
                  fontWeight: active || pill ? 700 : 600,
                  whiteSpace: 'nowrap',
                  boxShadow: active && !pill ? `inset 0 -3px 0 ${brand.navActive}` : undefined,
                  borderBottomLeftRadius: active && !pill ? 0 : 999,
                  borderBottomRightRadius: active && !pill ? 0 : 999,
                }}
              >
                {item.label}
              </NavLink>
            );
          })}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, lg: 1.25 } }}>
          <HeaderSearch />
          <BellLink />
          <BagLink />
          {profile}
          <Link
            to={paths.tailoring}
            className="press shine"
            style={{
              marginLeft: 6,
              padding: '11px 20px',
              borderRadius: 999,
              background: brand.plum,
              color: colors.white,
              fontSize: 14.5,
              fontWeight: 700,
              boxShadow: '0 8px 18px rgba(110,10,94,0.22)',
              whiteSpace: 'nowrap',
            }}
          >
            Book a Tailor
          </Link>
        </Box>
      </Box>
    </Box>
  );
}
