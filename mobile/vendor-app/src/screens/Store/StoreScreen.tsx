import { useCallback } from 'react';
import { Linking, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { createStyles } from '../../theme';
import { FadeInUp } from '../../components/animations';
import { Screen } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { StoreMenuRow, StoreStats, VerifiedTick } from '../../components/store';
import { partner } from '../../data/partner';
import { PARTNER_SUPPORT_PHONE, storeMenuGroups, storeStats, type StoreMenuItem } from '../../data/store';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { StoreHero } from './components/StoreHero';

/** Design 18 · My store — shop hero, stats and settings menu. */
export default function StoreScreen({ navigation }: MainTabScreenProps<'Store'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();

  const callSupport = useCallback(() => {
    Linking.openURL(`tel:${PARTNER_SUPPORT_PHONE}`).catch(() =>
      showSnackbar({ message: `Couldn't open the dialer · call ${PARTNER_SUPPORT_PHONE}`, type: 'error' }),
    );
  }, [showSnackbar]);

  const onMenu = useCallback(
    (item: StoreMenuItem) => {
      switch (item.key) {
        case 'prices':
          return navigation.navigate(Routes.PricesBank);
        case 'kyc':
          return navigation.navigate(Routes.KycDocuments);
        case 'support':
          return callSupport();
        case 'logout':
          // Reset bubbles from the tab navigator up to the root stack.
          return navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: Routes.Splash }] }));
        default:
          return showSnackbar({ message: item.info ?? item.title, type: 'info' });
      }
    },
    [navigation, callSupport, showSnackbar],
  );

  const onEdit = useCallback(
    () => showSnackbar({ message: 'Editing your store profile is coming soon', type: 'info' }),
    [showSnackbar],
  );

  return (
    <Screen header={<StoreHero partner={partner} onEdit={onEdit} />}>
      <FadeInUp index={1}>
        <StoreStats stats={storeStats} />
      </FadeInUp>
      {storeMenuGroups.map((group, g) => (
        <View key={g} style={styles.group}>
          {group.map((item, i) => {
            // Design stagger: rows animate in at .d3 … .d9 across both groups.
            const index = 3 + storeMenuGroups.slice(0, g).reduce((n, grp) => n + grp.length, 0) + i;
            return (
              <FadeInUp key={item.key} index={index}>
                <StoreMenuRow
                  title={item.title}
                  subtitle={item.subtitle}
                  icon={item.icon}
                  danger={item.danger}
                  divider={i > 0}
                  trailing={item.verified ? <VerifiedTick /> : undefined}
                  onPress={() => onMenu(item)}
                />
              </FadeInUp>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  group: { marginTop: s(8) },
}));
