import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { EmptyState, PillButton, RadioCard, SectionTitle } from '../../components/brand';
import { AppText, Icon, PressableScale } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { OrderLines, PriceDetails } from '../../components/shop';
import { paymentMethods } from '../../data/payments';
import { SHOP_DELIVERY_NOTE } from '../../data/shop';
import { addressLine } from '../../data/user';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { itemsFor, totalsFor, useAccount, useCart, useShop } from '../../store';
import { brand, colors, createStyles } from '../../theme';
import { rs } from '../../utils/money';

/** Shop checkout: delivery address · order summary · payment method · bill → Pay. */
export default function CheckoutScreen({ navigation, route }: RootStackScreenProps<'Checkout'>) {
  const styles = useStyles();
  const goToTab = useGoToTab();
  const { showSnackbar } = useSnackbar();
  const { placeOrder } = useShop();
  const cart = useCart();
  const { addresses, selectedAddress } = useAccount();
  const buyNow = route.params?.buyNow;
  const lines = useMemo(() => (buyNow ? [buyNow] : undefined), [buyNow]);
  const items = useMemo(() => (lines ? itemsFor(lines) : cart.items), [lines, cart.items]);
  const { count, total, mrpTotal } = totalsFor(items);

  // Null = the account's selected address (a newly added address becomes the selected one).
  const [pickedId, setPickedId] = useState<string | null>(null);
  const address = addresses.find(a => a.id === pickedId) ?? selectedAddress;
  const [methodId, setMethodId] = useState(paymentMethods[0].id);
  const method = paymentMethods.find(m => m.id === methodId) ?? paymentMethods[0];

  if (!items.length) {
    return (
      <Screen header={<AppHeader title="Checkout" hideActions />}>
        <EmptyState icon="bag" title="Your bag is empty" message="Add a dress to your bag to check out.">
          <PillButton title="Shop Now" onPress={() => goToTab(Routes.Shop)} />
        </EmptyState>
      </Screen>
    );
  }

  const pay = () => {
    const order = placeOrder(`${address.label} — ${addressLine(address)}`, method.label, lines);
    if (!order) return showSnackbar({ message: buyNow ? 'This dress is no longer available' : 'Your bag is empty', type: 'error' });
    navigation.reset({
      index: 1,
      routes: [
        { name: Routes.MainTabs, params: { screen: Routes.Shop } },
        { name: Routes.ShopOrder, params: { orderId: order.id } },
      ],
    });
    showSnackbar({ message: `Payment successful · Order #${order.id} placed`, type: 'success' });
  };

  return (
    <Screen
      contentStyle={styles.content}
      header={<AppHeader title={buyNow ? 'Buy Now' : 'Checkout'} subtitle={`${count} item${count === 1 ? '' : 's'} · ${rs(total)}`} hideActions />}
      footer={
        <StickyFooter caption="To pay" value={rs(total)}>
          <PillButton title={`Pay ${rs(total)}`} size="lg" fullWidth icon="lock" shine onPress={pay} />
        </StickyFooter>
      }
    >
      <View style={styles.stack}>
        <FadeInUp index={1}>
          <SectionTitle title="Delivery address" />
          <View style={styles.options} accessibilityRole="radiogroup">
            {addresses.map((a, i) => (
              <RadioCard
                key={a.id}
                label={`${a.label}: ${addressLine(a)}`}
                checked={a.id === address.id}
                onSelect={() => setPickedId(a.id)}
                leading={
                  <View style={[styles.tile, styles.addressTile]}>
                    <Icon name={a.label === 'Work' ? 'store' : 'home'} size={21} color={brand.plum} strokeWidth={1.9} />
                  </View>
                }
              >
                <View style={styles.labelRow}>
                  <AppText size={15} weight="semibold" color={brand.text}>
                    {a.label}
                  </AppText>
                  {i === 0 ? (
                    <View style={styles.default}>
                      <AppText size={11} weight="semibold" color={brand.tagText}>
                        Default
                      </AppText>
                    </View>
                  ) : null}
                </View>
                <AppText size={13.5} lineHeight={18} color={brand.textMuted} style={styles.sub}>
                  {addressLine(a)}
                </AppText>
              </RadioCard>
            ))}
            <PressableScale
              accessibilityLabel="Add new address"
              onPress={() => {
                setPickedId(null);
                navigation.navigate(Routes.SetLocation, { mode: 'add' });
              }}
              style={styles.addAddress}
            >
              <Icon name="plus" size={18} color={brand.magenta} strokeWidth={2.2} />
              <AppText size={14.5} weight="semibold" color={brand.magenta}>
                Add new address
              </AppText>
            </PressableScale>
          </View>
        </FadeInUp>

        <FadeInUp index={2}>
          <SectionTitle title="Order summary" viewAllLabel="Edit" onViewAll={navigation.goBack} />
          <OrderLines items={items} />
          <View style={styles.delivery}>
            <Icon name="truck" size={17} color="success" strokeWidth={2} />
            <AppText size={13.5} weight="semibold" color="success">
              {SHOP_DELIVERY_NOTE}
            </AppText>
          </View>
        </FadeInUp>

        <FadeInUp index={3}>
          <SectionTitle title="Payment method" />
          <View style={styles.options} accessibilityRole="radiogroup">
            {paymentMethods.map(m => (
              <RadioCard
                key={m.id}
                label={m.label}
                checked={m.id === method.id}
                onSelect={() => setMethodId(m.id)}
                leading={
                  <View style={[styles.tile, { backgroundColor: m.tint }]}>
                    <AppText size={16} weight="extrabold" color={m.glyphColor}>
                      {m.glyph}
                    </AppText>
                  </View>
                }
              >
                <AppText size={15} weight="semibold" color={brand.text}>
                  {m.label}
                </AppText>
                <AppText size={13} color={brand.textMuted} style={styles.sub}>
                  {m.subtitle}
                </AppText>
              </RadioCard>
            ))}
          </View>
        </FadeInUp>

        <FadeInUp index={4}>
          <PriceDetails mrpTotal={mrpTotal} total={total} count={count} />
        </FadeInUp>
        <View style={styles.secure}>
          <Icon name="shieldCheck" size={15} color={brand.textMuted} strokeWidth={1.9} />
          <AppText size={12.5} color={brand.textMuted}>
            100% secure payments · No platform fee
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(8), paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  stack: { gap: s(22) },
  options: { gap: s(10) },
  tile: { width: s(42), height: s(42), borderRadius: s(12), alignItems: 'center', justifyContent: 'center' },
  addressTile: { backgroundColor: brand.chipTile },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: s(8) },
  default: { paddingVertical: s(2), paddingHorizontal: s(8), borderRadius: 999, backgroundColor: brand.tagBg },
  sub: { marginTop: s(2) },
  addAddress: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(8),
    height: s(46),
    borderRadius: s(16),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderDashed,
    backgroundColor: brand.lavenderCard,
  },
  delivery: { flexDirection: 'row', alignItems: 'center', gap: s(6), marginTop: s(10), marginHorizontal: s(2) },
  secure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s(6) },
}));
