import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { PillButton } from '../../components/brand';
import { AppText, GradientView, Icon } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { PriceDetails, SavingsBanner } from '../../components/shop';
import { SHOP_DELIVERY_NOTE } from '../../data/shop';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useCart, useShop } from '../../store';
import { brand, brandGradients, createStyles } from '../../theme';
import { rs } from '../../utils/money';
import { CartLineCard } from './CartLineCard';

/** "My Bag" — the shop cart. */
export default function CartScreen({ navigation }: RootStackScreenProps<'Cart'>) {
  const styles = useStyles();
  const goToTab = useGoToTab();
  const { showSnackbar } = useSnackbar();
  const { setQty } = useShop();
  const { items, count, total, mrpTotal, savings } = useCart();

  if (!items.length) {
    return (
      <Screen header={<AppHeader title="My Bag" />}>
        <FadeInUp style={styles.empty}>
          <GradientView gradient={brandGradients.heroPink} style={styles.emptyDisc}>
            <Icon name="bag" size={56} color={brand.plum} strokeWidth={1.6} />
          </GradientView>
          <AppText family="serif" weight="bold" size={21} color={brand.heading} style={styles.emptyTitle}>
            Your bag is empty
          </AppText>
          <AppText size={14.5} color={brand.textMuted} align="center" style={styles.emptyText}>
            Ready-made outfits from our partner boutiques, with free delivery.
          </AppText>
          <PillButton title="Shop Now" size="lg" onPress={() => goToTab(Routes.Shop)} style={styles.center} />
        </FadeInUp>
      </Screen>
    );
  }

  return (
    <Screen
      header={<AppHeader title="My Bag" subtitle={`${count} item${count === 1 ? '' : 's'}`} />}
      contentStyle={styles.content}
      footer={
        <StickyFooter caption="Total amount" value={rs(total)}>
          <PillButton title="Checkout" size="lg" fullWidth onPress={() => navigation.navigate(Routes.Checkout)} />
        </StickyFooter>
      }
    >
      <View style={styles.stack}>
        <FadeInUp>
          <GradientView gradient={brandGradients.heroPeach} style={styles.delivery}>
            <Icon name="truck" size={19} color={brand.plum} strokeWidth={1.9} />
            <AppText size={14} color={brand.text} style={styles.flex}>
              {SHOP_DELIVERY_NOTE} · no platform fee
            </AppText>
          </GradientView>
        </FadeInUp>
        <View style={styles.lines}>
          {items.map((item, i) => (
            <FadeInUp key={`${item.product.id}-${item.size}`} index={Math.min(i + 1, 9)}>
              <CartLineCard
                item={item}
                onOpen={() => navigation.navigate(Routes.Product, { productId: item.product.id })}
                onQty={qty => setQty(item.product.id, item.size, qty)}
                onRemove={() => {
                  setQty(item.product.id, item.size, 0);
                  showSnackbar({ message: `${item.product.name} removed from bag`, type: 'info' });
                }}
              />
            </FadeInUp>
          ))}
        </View>
        <SavingsBanner savings={savings} />
        <PriceDetails mrpTotal={mrpTotal} total={total} count={count} />
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(8), paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  stack: { gap: s(16) },
  lines: { gap: s(12) },
  flex: { flex: 1 },
  delivery: { flexDirection: 'row', alignItems: 'center', gap: s(8), paddingVertical: s(10), paddingHorizontal: s(14), borderRadius: s(14) },
  empty: { alignItems: 'center', paddingTop: s(56), paddingHorizontal: s(26) },
  emptyDisc: { width: s(120), height: s(120), borderRadius: s(60), alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { marginTop: s(22), marginBottom: s(6) },
  emptyText: { maxWidth: s(280), marginBottom: s(22) },
  center: { alignSelf: 'center' },
}));
