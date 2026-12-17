import { useState } from 'react';
import { View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { MenuRow, ProfileHeader } from '../../components/account';
import { FadeInUp } from '../../components/animations';
import { ConfirmSheet, useSnackbar } from '../../components/feedback';
import { GradientHeader, ResponsiveContainer, Screen } from '../../components/layout';
import { currentUser } from '../../data';
import { accountMenuGroups, type AccountMenuItem, type AccountMenuKey, type AccountShortcutKey } from '../../data/account';
import { paymentMethods } from '../../data/payments';
import { useAccount, useBooking } from '../../store';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { createStyles } from '../../theme';
import { AccountShortcuts } from './components/AccountShortcuts';

/** Menu stays a readable column even on large tablets. */
const MENU_MAX_WIDTH = 720;

export default function AccountScreen({ navigation }: MainTabScreenProps<'Account'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const account = useAccount();
  const { profile, selectedAddress, addresses, savedBoutiqueIds, defaultPaymentMethodId, notificationsOn } = account;
  const { resetBooking } = useBooking();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const defaultMethod = paymentMethods.find(m => m.id === defaultPaymentMethodId) ?? paymentMethods[0];

  // Live subtitles (the static ones in data/account describe the demo account).
  const subtitleFor = (item: AccountMenuItem) => {
    switch (item.key) {
      case 'addresses':
        return `${selectedAddress.label} · ${selectedAddress.area}${addresses.length > 1 ? ` · ${addresses.length} saved` : ''}`;
      case 'payments':
        return `Default: ${defaultMethod.label}`;
      case 'notifications':
        return notificationsOn ? 'WhatsApp & app updates on' : 'Updates off';
      default:
        return item.subtitle;
    }
  };

  const onShortcut = (key: AccountShortcutKey) => {
    switch (key) {
      case 'orders':
        return navigation.navigate(Routes.Orders);
      case 'sizes':
        return navigation.navigate(Routes.MyMeasurements);
      case 'saved':
        return navigation.navigate(Routes.Boutiques, { saved: true });
      case 'rewards':
        return navigation.navigate(Routes.Rewards);
    }
  };

  const onMenu = (key: AccountMenuKey) => {
    switch (key) {
      case 'addresses':
        return navigation.navigate(Routes.Addresses);
      case 'payments':
        return navigation.navigate(Routes.PaymentMethods);
      case 'notifications': {
        const on = account.toggleNotifications();
        return showSnackbar({ message: on ? 'Order updates on WhatsApp & app turned on' : 'Order updates turned off', type: 'success' });
      }
      case 'language':
        return showSnackbar({ message: 'Telugu and Hindi are coming soon — the app is in English for now', type: 'info' });
      case 'help':
        return navigation.navigate(Routes.Help);
      case 'privacy':
        return showSnackbar({ message: 'Your number is shared only with the boutique you book · OTP login keeps your account safe', type: 'info' });
      case 'logout':
        return setConfirmLogout(true);
    }
  };

  const logout = () => {
    setConfirmLogout(false);
    resetBooking();
    account.resetAccount();
    // Reset bubbles from the tab navigator up to the root stack.
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: Routes.Splash }] }));
  };

  const header = (
    <GradientHeader
      decoration={false}
      showBack={false}
      titleRow={
        <FadeInUp distance={0}>
          <ProfileHeader
            name={profile.name}
            phone={profile.phone}
            avatar={currentUser.avatar}
            onEdit={() => navigation.navigate(Routes.EditProfile)}
          />
        </FadeInUp>
      }
    />
  );

  let rowIndex = 1;
  return (
    <Screen header={header}>
      <ResponsiveContainer maxWidth={MENU_MAX_WIDTH}>
        <AccountShortcuts onPress={onShortcut} savedCount={savedBoutiqueIds.length} />
        {accountMenuGroups.map((group, g) => (
          <View key={g} style={styles.group}>
            {group.map((item, i) => (
              <FadeInUp key={item.key} index={++rowIndex}>
                <MenuRow
                  title={item.title}
                  subtitle={subtitleFor(item)}
                  icon={item.icon}
                  danger={item.danger}
                  divider={i > 0}
                  onPress={() => onMenu(item.key)}
                />
              </FadeInUp>
            ))}
          </View>
        ))}
      </ResponsiveContainer>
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
  group: { marginTop: s(8) },
}));
