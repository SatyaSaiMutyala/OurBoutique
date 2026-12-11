import { useSnackbar } from '../../../../components/feedback';
import { paths } from '../../../../constants/routes';
import { useAuth } from '../../../../store';
import { formatPhone } from '../../../../utils/format';
import { AppHeader, AppScreen } from '../../../components';
import { accountMenuGroups, type AccountMenuItem } from './accountScreenData';
import { AccountShortcuts } from './AccountShortcuts';
import { MenuRow } from './MenuRow';
import { ProfileHeader } from './ProfileHeader';
import { fadeInUp } from './tokens';

/** Account tab root (RN screens/Account): profile header · shortcuts · grouped menu. */
export function AccountHome() {
  const { user } = useAuth();
  const { showInfo } = useSnackbar();

  const target = (item: AccountMenuItem) => {
    if (item.key === 'logout') return { to: paths.logout };
    if (item.section) return { to: paths.account(item.section) };
    return { onClick: () => showInfo('Coming soon') };
  };

  const header = (
    <AppHeader
      showBack={false}
      decoration={false}
      titleRow={<ProfileHeader name={user.fullName} phone={formatPhone(user.phone)} avatar={user.avatar} editTo={paths.account('addresses')} />}
    />
  );

  /** Rows stagger in after the shortcuts (RN: index 2, 3, … across the groups). */
  const groupStart = accountMenuGroups.map((_, g) => accountMenuGroups.slice(0, g).reduce((n, grp) => n + grp.length, 0));
  return (
    <AppScreen header={header} padding={0}>
      <AccountShortcuts />
      {accountMenuGroups.map((group, g) => (
        <div key={g} style={{ marginTop: 8 }}>
          {group.map((item, i) => (
            <div key={item.key} className={fadeInUp(groupStart[g] + i + 2)}>
              <MenuRow title={item.title} subtitle={item.subtitle} icon={item.icon} danger={item.danger} divider={i > 0} {...target(item)} />
            </div>
          ))}
        </div>
      ))}
    </AppScreen>
  );
}
