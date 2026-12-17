import { useSnackbar } from '../../../../components/feedback';
import { paths } from '../../../../constants/routes';
import { useAddresses, useAuth, useCart, useNotificationsPref, useSavedPayments } from '../../../../store';
import { formatPhone } from '../../../../utils/format';
import { v2Images } from '../../../assetsV2';
import { AppHeader, AppScreen, AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { accountMenuGroups, type AccountMenuItem } from './accountScreenData';
import { AccountShortcuts } from './AccountShortcuts';
import { AppSection } from './AppSection';
import { MenuRow } from './MenuRow';
import { ProfileHeader } from './ProfileHeader';
import { fadeInUp, heroPhotoMask, serifTitle } from './tokens';

/** Magenta count pill at the end of the "My Bag" row. */
function CountPill({ count }: { count: number }) {
  return (
    <span
      aria-hidden
      style={{
        minWidth: 22,
        height: 22,
        padding: '0 7px',
        boxSizing: 'border-box',
        borderRadius: 11,
        background: app.brand.badge,
        color: '#fff',
        fontFamily: app.fonts.sans,
        fontSize: 12,
        fontWeight: 700,
        lineHeight: '22px',
        textAlign: 'center',
      }}
    >
      {count}
    </span>
  );
}

/** Small on/off switch shown at the end of the Notifications row. */
function Switch({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      style={{
        position: 'relative',
        width: 40,
        height: 24,
        borderRadius: 12,
        background: on ? app.brand.plum : app.brand.stepIdle,
        transition: 'background .2s ease',
        flex: '0 0 40px',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 3,
          left: on ? 19 : 3,
          width: 18,
          height: 18,
          borderRadius: 9,
          background: '#fff',
          transition: 'left .2s ease',
        }}
      />
    </span>
  );
}

/** "Need something stitched?" pink hero with the tailoring photo and a Book Tailor pill. */
function TailorPromo() {
  return (
    <section
      aria-label="Book a tailor"
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 132,
        borderRadius: 16,
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
      }}
    >
      <img
        src={v2Images.tailorBanner}
        alt=""
        style={{ position: 'absolute', top: 0, right: 0, height: '100%', width: '50%', objectFit: 'cover', ...heroPhotoMask }}
      />
      <div style={{ position: 'relative', padding: '16px 14px', maxWidth: '62%' }}>
        <h2 style={serifTitle(19)}>Need something stitched?</h2>
        <AppText size={12.5} color={app.brand.textMuted} lineHeight={17} style={{ margin: '4px 0 12px' }}>
          Our tailor visits your home and takes your measurements.
        </AppText>
        <PillButton to={paths.tailoring} size="sm">
          Book Tailor
        </PillButton>
      </div>
    </section>
  );
}

/** My Account tab root: profile card · quick tiles · grouped menu cards · Logout pill. */
export function AccountHome() {
  const { user } = useAuth();
  const { count } = useCart();
  const { showInfo, showSuccess } = useSnackbar();
  const { addresses } = useAddresses();
  const { methods } = useSavedPayments();
  const notifications = useNotificationsPref();
  const homeAddress = addresses.find(a => a.isDefault) ?? addresses[0];

  const rowProps = (item: AccountMenuItem) => {
    switch (item.key) {
      case 'addresses':
        return { to: item.to, subtitle: homeAddress ? `${homeAddress.label} · ${homeAddress.area}` : 'Add an address' };
      case 'payments':
        return { to: item.to, subtitle: methods.length ? methods.map(m => m.label).slice(0, 2).join(', ') : 'Add a UPI ID' };
      case 'notifications':
        return {
          subtitle: `WhatsApp & app updates ${notifications.on ? 'on' : 'off'}`,
          trailing: <Switch on={notifications.on} />,
          ariaLabel: `Notifications, ${notifications.on ? 'on' : 'off'}`,
          onClick: () => {
            notifications.setOn(!notifications.on);
            showSuccess(notifications.on ? 'Order updates turned off' : 'Order updates turned on');
          },
        };
      case 'language':
        return { onClick: () => showInfo('The app is in English for now — Telugu and Hindi are coming soon') };
      case 'privacy':
        return { onClick: () => showInfo('Your number stays private — tailors only see your visit code and address') };
      default:
        break;
    }
    if (item.key === 'bag')
      return {
        to: item.to,
        subtitle: count ? `${count} item${count === 1 ? '' : 's'} waiting` : 'Your bag is empty',
        trailing: count ? <CountPill count={count} /> : undefined,
        ariaLabel: count ? `My Bag, ${count} item${count === 1 ? '' : 's'}` : undefined,
      };
    if (item.to) return { to: item.to };
    return { onClick: () => showInfo('Coming soon') };
  };

  return (
    <AppScreen header={<AppHeader title="My Account" showBack={false} />} padding="4px 0 28px">
      <div style={{ padding: `0 ${app.brand.gutter}px`, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <ProfileHeader name={user.fullName} phone={formatPhone(user.phone)} avatar={user.avatar} editTo={paths.account('addresses')} />
        <AccountShortcuts />
      </div>
      {accountMenuGroups.map((group, g) => (
        <AppSection key={group.title} title={group.title} padded={false} animateIndex={g + 3}>
          {group.items.map((item, i) => (
            <MenuRow
              key={item.key}
              title={item.title}
              subtitle={item.subtitle}
              icon={item.icon}
              divider={i > 0}
              tint={i % 2 === 0 ? app.brand.chipTile : app.brand.lavenderCard}
              {...rowProps(item)}
            />
          ))}
        </AppSection>
      ))}
      <div className={fadeInUp(7)} style={{ margin: `20px ${app.brand.gutter}px 0` }}>
        <TailorPromo />
      </div>
      <div className={fadeInUp(8)} style={{ margin: `20px ${app.brand.gutter}px 0` }}>
        <PillButton to={paths.logout} variant="outline" icon="logout" fullWidth>
          Logout
        </PillButton>
        <AppText size={12} color={app.brand.textMuted} align="center" style={{ marginTop: 12 }}>
          My Style Boutique · v2.0
        </AppText>
      </div>
    </AppScreen>
  );
}
