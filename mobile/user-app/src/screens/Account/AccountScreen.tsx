import { useState } from 'react';
import { View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { MenuRow, ProfileHeader, type MenuRowProps } from '../../components/account';
import { FadeInUp } from '../../components/animations';
import { PillButton } from '../../components/brand';
import { AppText, Section } from '../../components/common';
import { ConfirmSheet, useSnackbar } from '../../components/feedback';
import { AppHeader, Screen } from '../../components/layout';
import { accountMenuGroups, type AccountMenuKey, type AccountShortcutKey } from '../../data/account';
import { currentUser } from '../../data/user';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAccount, useBooking, useCart, useShop } from '../../store';
import { brand, createStyles } from '../../theme';
import { AccountShortcuts } from './components/AccountShortcuts';
import { CountPill, RowSwitch } from './components/RowAccessories';
import { TailorPromo } from './components/TailorPromo';

/** My Account: profile card · quick tiles · grouped menu cards · Logout pill. */
export default function AccountScreen({ navigation }: MainTabScreenProps<'Account'>) {
  const styles = useStyles();
  const goToTab = useGoToTab();
  const { showSnackbar } = useSnackbar();
  const { profile, selectedAddress, savedMethods, notificationsOn, toggleNotifications, resetAccount } = useAccount();
  const { resetBooking } = useBooking();
  const { resetShop } = useShop();
  const { count } = useCart();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const info = (message: string) => showSnackbar({ message, type: 'info' });
  const items = `${count} item${count === 1 ? '' : 's'}`;

  const onShortcut = (key: AccountShortcutKey) => {
    switch (key) {
      case 'orders':
        return navigation.navigate(Routes.Orders);
      case 'sizes':
        return navigation.navigate(Routes.MyMeasurements);
      case 'saved':
        return navigation.navigate(Routes.Saved);
      case 'rewards':
        return navigation.navigate(Routes.Rewards);
    }
  };

  const rowProps = (key: AccountMenuKey): Partial<MenuRowProps> => {
    switch (key) {
      case 'orders':
        return { onPress: () => navigation.navigate(Routes.Orders) };
      case 'bag':
        return {
          subtitle: count ? `${items} waiting` : 'Your bag is empty',
          trailing: count ? <CountPill count={count} /> : undefined,
          accessibilityLabel: count ? `My Bag, ${items}` : undefined,
          onPress: () => navigation.navigate(Routes.Cart),
        };
      case 'measurements':
        return { onPress: () => navigation.navigate(Routes.MyMeasurements) };
      case 'addresses':
        return { subtitle: `${selectedAddress.label} · ${selectedAddress.area}`, onPress: () => navigation.navigate(Routes.Addresses) };
      case 'payments':
        return {
          subtitle: savedMethods.length ? savedMethods.slice(0, 2).map(m => m.label).join(', ') : 'Add a UPI ID',
          onPress: () => navigation.navigate(Routes.PaymentMethods),
        };
      case 'notifications':
        return {
          subtitle: `WhatsApp & app updates ${notificationsOn ? 'on' : 'off'}`,
          trailing: <RowSwitch on={notificationsOn} />,
          accessibilityLabel: `Notifications, ${notificationsOn ? 'on' : 'off'}`,
          onPress: () => showSnackbar({ message: `Order updates turned ${toggleNotifications() ? 'on' : 'off'}`, type: 'success' }),
        };
      case 'language':
        return { onPress: () => info('The app is in English for now — Telugu and Hindi are coming soon') };
      case 'help':
        return { onPress: () => navigation.navigate(Routes.Help) };
      case 'privacy':
        return { onPress: () => info('Your number stays private — tailors only see your visit code and address') };
    }
  };

  const logout = () => {
    setConfirmLogout(false);
    resetBooking();
    resetAccount();
    resetShop();
    // Reset bubbles from the tab navigator up to the root stack.
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: Routes.Splash }] }));
  };

  return (
    <Screen header={<AppHeader title="My Account" showBack={false} />} gutter>
      <FadeInUp style={styles.profile}>
        <ProfileHeader name={profile.name} phone={profile.phone} avatar={currentUser.avatar} onEdit={() => navigation.navigate(Routes.EditProfile)} />
      </FadeInUp>
      <AccountShortcuts onPress={onShortcut} />

      {accountMenuGroups.map((group, g) => (
        <Section key={group.title} title={group.title} variant="page" padded={false} animateIndex={g + 3}>
          {group.items.map((item, i) => (
            <MenuRow
              key={item.key}
              title={item.title}
              subtitle={item.subtitle}
              icon={item.icon}
              divider={i > 0}
              tint={i % 2 === 0 ? brand.chipTile : brand.lavenderCard}
              {...rowProps(item.key)}
            />
          ))}
        </Section>
      ))}

      <FadeInUp index={6} style={styles.block}>
        <TailorPromo onPress={() => goToTab(Routes.Tailoring)} />
      </FadeInUp>
      <View style={styles.block}>
        <PillButton title="Logout" variant="outline" icon="logout" fullWidth onPress={() => setConfirmLogout(true)} />
        <AppText size={12} color={brand.textMuted} align="center" style={styles.version}>
          My Style Boutique · v2.0
        </AppText>
      </View>

      <ConfirmSheet
        visible={confirmLogout}
        icon="logout"
        title="Log out?"
        message="You can log back in any time with your mobile number and OTP."
        cancelLabel="Stay logged in"
        confirmLabel="Log out"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={logout}
      />
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  profile: { marginBottom: s(14) },
  block: { marginTop: s(20) },
  version: { marginTop: s(12) },
}));
