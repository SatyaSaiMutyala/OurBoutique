import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../../components/common';
import { paths, type AccountSection } from '../../../constants/routes';
import { ACCOUNT_MENU } from '../../../data/account';
import { colors } from '../../../theme/tokens';

type Props = {
  /** Highlighted item ("My orders" on the overview, as in the design). */
  active: AccountSection;
  onLogout: () => void;
};

const ITEM = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  width: '100%',
  padding: '12px 14px',
  borderRadius: '12px',
  border: 'none',
  background: 'transparent',
  fontSize: 15,
  fontWeight: 600,
  color: colors.text,
  textAlign: 'left',
  cursor: 'pointer',
  textDecoration: 'none',
  transition: 'background .2s ease',
  '&:hover': { background: colors.tintSoft, color: colors.text },
} as const;

const ACTIVE = { background: colors.tintPink, color: colors.primary, '&:hover': { background: colors.tintPink, color: colors.primary } };

function ItemContent({ icon, label, selected }: { icon: IconName; label: string; selected: boolean }) {
  return (
    <>
      <Icon name={icon} size={19} strokeWidth={1.9} color={selected ? colors.primary : colors.textMuted} />
      {label}
    </>
  );
}

/** Desktop (md+): the design's white sidebar card. */
export function AccountSidebar({ active, onLogout }: Props) {
  return (
    <nav
      aria-label="Account"
      className="fu"
      style={{ background: colors.white, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 10 }}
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
      <Box component="button" type="button" onClick={onLogout} sx={ITEM}>
        <ItemContent icon="logout" label="Logout" selected={false} />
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
  border: `1px solid ${colors.border}`,
  background: colors.white,
  fontSize: 14,
  fontWeight: 600,
  color: colors.text,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  textDecoration: 'none',
  '&:hover': { color: colors.text, borderColor: colors.borderAccent },
} as const;

const PILL_ACTIVE = {
  background: colors.tintPink,
  borderColor: colors.tintPink,
  color: colors.primary,
  '&:hover': { color: colors.primary, borderColor: colors.tintPink },
};

/** Phones/tablets (< md): the same menu as a horizontally scrollable pill row. */
export function AccountPills({ active, onLogout }: Props) {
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
            <Icon name={item.icon} size={16} strokeWidth={1.9} color={selected ? colors.primary : colors.textMuted} />
            {item.label}
          </Box>
        );
      })}
      <Box component="button" type="button" onClick={onLogout} sx={PILL}>
        <Icon name="logout" size={16} strokeWidth={1.9} color={colors.textMuted} />
        Logout
      </Box>
    </Box>
  );
}
