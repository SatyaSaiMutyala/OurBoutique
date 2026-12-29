import { useCallback } from 'react';
import { View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { createStyles } from '../../theme';
import { FadeInUp } from '../../components/animations';
import { Screen } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { StoreMenuRow, StoreStats, VerifiedTick } from '../../components/store';
import { partner } from '../../data/partner';
import { storeMenuGroups, storeStats, type StoreMenuItem } from '../../data/store';
import { usePartner, useProducts } from '../../store';
import { callPartnerSupport } from '../../utils/support';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { StoreHero } from './components/StoreHero';

/** Design 18 · My store — shop hero, stats and settings menu. */
export default function StoreScreen({ navigation }: MainTabScreenProps<'Store'>) {
  const styles = useStyles();
  const menuGroups = storeMenuGroups();
  const { showSnackbar } = useSnackbar();
  const { servicesSummary, gallery, signOut } = usePartner();
  const { products, liveCount, loading: productsLoading } = useProducts();
  /** Rows whose subtitle follows what the partner changes in the app. */
  const live: Partial<Record<StoreMenuItem['key'], string>> = {
    prices: servicesSummary,
    products: `${liveCount} of ${products.length} on sale`,
    gallery: `${gallery.length} photos`,
  };

  const onMenu = useCallback(
    (item: StoreMenuItem) => {
      switch (item.key) {
        case 'prices':
          return navigation.navigate(Routes.PricesBank, { mode: 'manage' });
        case 'products':
          return navigation.navigate(Routes.MyProducts);
        case 'kyc':
          return navigation.navigate(Routes.KycDocuments, { mode: 'manage' });
        case 'gallery':
          return navigation.navigate(Routes.ShopGallery);
        case 'support':
          return callPartnerSupport(showSnackbar);
        case 'logout':
          return void signOut().then(() => {
            showSnackbar({ message: 'Logged out · see you soon!', type: 'info' });
            // Reset bubbles from the tab navigator up to the root stack.
            navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: Routes.Splash }] }));
          });
        default:
          return showSnackbar({ message: item.info ?? item.title, type: 'info' });
      }
    },
    [navigation, showSnackbar, signOut],
  );

  // The shop name, owner and address (the photo comes with a later phase).
  const onEdit = useCallback(() => navigation.navigate(Routes.BusinessDetails), [navigation]);

  return (
    <Screen header={<StoreHero partner={partner} onEdit={onEdit} />}>
      <FadeInUp index={1}>
        <StoreStats stats={storeStats()} />
      </FadeInUp>
      {menuGroups.map((group, g) => (
        <View key={g} style={styles.group}>
          {group.map((item, i) => {
            // Design stagger: rows animate in at .d3 … .d9 across both groups.
            const index = 3 + menuGroups.slice(0, g).reduce((n, grp) => n + grp.length, 0) + i;
            return (
              <FadeInUp key={item.key} index={index}>
                <StoreMenuRow
                  title={item.title}
                  subtitle={live[item.key] ?? item.subtitle}
                  subtitleLoading={item.key === 'products' && productsLoading}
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
