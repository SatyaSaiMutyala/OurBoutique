import { View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { MenuRow, ProfileHeader } from '../../components/account';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, ResponsiveContainer, Screen } from '../../components/layout';
import { currentUser } from '../../data';
import { accountMenuGroups, type AccountMenuKey, type AccountShortcutKey } from '../../data/account';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { createStyles } from '../../theme';
import { AccountShortcuts } from './components/AccountShortcuts';

/** Menu stays a readable column even on large tablets. */
const MENU_MAX_WIDTH = 720;

export default function AccountScreen({ navigation }: MainTabScreenProps<'Account'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const comingSoon = () => showSnackbar({ message: 'Coming soon', type: 'info' });

  const onShortcut = (key: AccountShortcutKey) => {
    switch (key) {
      case 'orders':
        return navigation.navigate(Routes.MainTabs, { screen: Routes.Orders });
      case 'sizes':
        return navigation.navigate(Routes.MyMeasurements);
      case 'saved':
        return navigation.navigate(Routes.Boutiques);
      case 'rewards':
        return navigation.navigate(Routes.MainTabs, { screen: Routes.Rewards });
    }
  };

  const onMenu = (key: AccountMenuKey) => {
    switch (key) {
      case 'addresses':
        return navigation.navigate(Routes.SetLocation);
      case 'logout':
        // Reset bubbles from the tab navigator up to the root stack.
        return navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: Routes.Splash }] }));
      default:
        return comingSoon();
    }
  };

  const header = (
    <GradientHeader
      decoration={false}
      showBack={false}
      titleRow={
        <FadeInUp distance={0}>
          <ProfileHeader
            name={currentUser.name}
            phone={currentUser.phone}
            avatar={currentUser.avatar}
            onEdit={() => navigation.navigate(Routes.SetLocation)}
          />
        </FadeInUp>
      }
    />
  );

  let rowIndex = 1;
  return (
    <Screen header={header}>
      <ResponsiveContainer maxWidth={MENU_MAX_WIDTH}>
        <AccountShortcuts onPress={onShortcut} />
        {accountMenuGroups.map((group, g) => (
          <View key={g} style={styles.group}>
            {group.map((item, i) => (
              <FadeInUp key={item.key} index={++rowIndex}>
                <MenuRow
                  title={item.title}
                  subtitle={item.subtitle}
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
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  group: { marginTop: s(8) },
}));
