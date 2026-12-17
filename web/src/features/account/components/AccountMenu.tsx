import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../../components/common';
import { paths, type AccountSection } from '../../../constants/routes';
import { ACCOUNT_MENU } from '../../../data/account';
import { useCart, useWishlist } from '../../../store';
import { brand, colors } from '../../../theme/tokens';

type Props = {
  /** Highlighted item ("My orders" on the overview). */
  active: AccountSection;
  onLogout: () => void;
};

const ITEM = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  width: '100%',
  padding: '12px 16px',
  borderRadius: '999px',
  border: 'none',
  background: 'transparent',
  fontSize: 15.5,
  fontWeight: 500,
  color: colors.text,
  textAlign: 'left',
  cursor: 'pointer',
  textDecoration: 'none',
  transition: 'background .2s ease',
  '&:hover': { background: brand.lavenderCard, color: colors.text },
} as const;

const ACTIVE = {
  background: brand.navPill,
  color: brand.navActive,
  fontWeight: 700,
  '&:hover': { background: brand.navPill, color: brand.navActive },
};

function ItemContent({ icon, label, selected }: { icon: IconName; label: string; selected: boolean }) {
  return (
    <>
      <Icon name={icon} size={20} strokeWidth={1.9} color={selected ? brand.navActive : brand.plum} />
      {label}
    </>
  );
}

/** Magenta count badge (bag items). */
function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      style={{
        marginLeft: 'auto',
        minWidth: 22,
        height: 22,
        padding: '0 6px',
        borderRadius: 11,
        background: brand.badge,
        color: colors.white,
        fontSize: 12,
        fontWeight: 700,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {count}
    </span>
  );
}

const savedLabel = (count: number) => (count > 0 ? `Saved dresses, ${count}` : 'Saved dresses');

const bagLabel = (count: number) => (count > 0 ? `My Bag, ${count} item${count === 1 ? '' : 's'}` : 'My Bag');

/** Desktop (md+): white sidebar card with plum icons; the active item sits on the pink nav pill. */
export function AccountSidebar({ active, onLogout }: Props) {
  const { count } = useCart();
  const { ids: savedIds } = useWishlist();
  return (
    <nav
      aria-label="Account"
      className="fu"
      style={{ background: colors.white, border: `1px solid ${brand.cardBorder}`, borderRadius: 20, padding: 10, boxShadow: brand.cardShadow }}
    >
      {ACCOUNT_MENU.map(item => {
        const selected = item.section === active;
        return (
          <Box
            key={item.section}
            component={Link}
            to={paths.account(item.section)}
            aria-current={selected ? 'page' : undefined}
            sx={[ITEM, selected && ACTIVE]}
          >
            <ItemContent icon={item.icon} label={item.label} selected={selected} />
          </Box>
        );
      })}
      <Box component={Link} to={paths.cart} aria-label={bagLabel(count)} sx={ITEM}>
        <ItemContent icon="bag" label="My Bag" selected={false} />
        <CountBadge count={count} />
      </Box>
      <Box component={Link} to={paths.saved} aria-label={savedLabel(savedIds.length)} sx={ITEM}>
        <ItemContent icon="heart" label="Saved" selected={false} />
        <CountBadge count={savedIds.length} />
      </Box>
      <Box aria-hidden sx={{ borderTop: `1px solid ${brand.divider}`, my: 1, mx: 1.5 }} />
      <Box component="button" type="button" onClick={onLogout} sx={[ITEM, { color: brand.magenta, '&:hover': { background: brand.lavenderCard, color: brand.magenta } }]}>
        <Icon name="logout" size={20} strokeWidth={1.9} color={brand.magenta} />
        Logout
      </Box>
    </nav>
  );
}

const PILL = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  flexShrink: 0,
  padding: '9px 14px',
  borderRadius: '22px',
  border: `1px solid ${brand.cardBorder}`,
  background: colors.white,
  fontSize: 14,
  fontWeight: 600,
  color: colors.text,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  textDecoration: 'none',
  '&:hover': { color: colors.text, borderColor: brand.magenta },
} as const;

const PILL_ACTIVE = {
  background: brand.navPill,
  borderColor: brand.navPill,
  color: brand.navActive,
  '&:hover': { color: brand.navActive, borderColor: brand.navPill },
};

/** Narrow widths (< md): the same menu as a horizontally scrollable pill row. */
export function AccountPills({ active, onLogout }: Props) {
  const { count } = useCart();
  const { ids: savedIds } = useWishlist();
  return (
    <Box
      component="nav"
      aria-label="Account"
      className="no-scrollbar fu"
      sx={{ display: 'flex', gap: 1, overflowX: 'auto', mx: { xs: -2, sm: -3 }, px: { xs: 2, sm: 3 }, pb: 0.5 }}
    >
      {ACCOUNT_MENU.map(item => {
        const selected = item.section === active;
        return (
          <Box
            key={item.section}
            component={Link}
            to={paths.account(item.section)}
            aria-current={selected ? 'page' : undefined}
            sx={[PILL, selected && PILL_ACTIVE]}
          >
            <Icon name={item.icon} size={16} strokeWidth={1.9} color={selected ? brand.navActive : brand.plum} />
            {item.label}
          </Box>
        );
      })}
      <Box component={Link} to={paths.cart} aria-label={bagLabel(count)} sx={PILL}>
        <Icon name="bag" size={16} strokeWidth={1.9} color={brand.plum} />
        My Bag
        <CountBadge count={count} />
      </Box>
      <Box component={Link} to={paths.saved} aria-label={savedLabel(savedIds.length)} sx={PILL}>
        <Icon name="heart" size={16} strokeWidth={1.9} color={brand.plum} />
        Saved
        <CountBadge count={savedIds.length} />
      </Box>
      <Box component="button" type="button" onClick={onLogout} sx={PILL}>
        <Icon name="logout" size={16} strokeWidth={1.9} color={brand.magenta} />
        Logout
      </Box>
    </Box>
  );
}
