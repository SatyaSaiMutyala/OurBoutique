import { Image, View } from 'react-native';
import { SHOP_CATEGORY_NAMES } from '../../contract';
import { colors, createStyles } from '../../theme';
import { customerPriceOf } from '../../data/products';
import type { VendorProduct } from '../../types/models';
import { formatINR } from '../../utils/format';
import { productState, type ProductState } from '../../utils/products';
import { AppText, PressableScale } from '../common';
import { ToggleSwitch } from '../onboarding';
import { Pill, type PillTone } from '../work';

export type ProductRowProps = {
  product: VendorProduct;
  onPress: () => void;
  onToggleLive: (live: boolean) => void;
};

const STATE: Record<ProductState, { label: string; tone: PillTone }> = {
  live: { label: 'On sale', tone: 'success' },
  soldOut: { label: 'Sold out', tone: 'warning' },
  hidden: { label: 'Hidden', tone: 'neutral' },
  pending: { label: 'Waiting for approval', tone: 'info' },
  rejected: { label: 'Not approved', tone: 'warning' },
};

/** One of the partner's dresses: photo, price and stock (tap = edit) + the show/hide switch. */
export function ProductRow({ product, onPress, onToggleLive }: ProductRowProps) {
  const styles = useStyles();
  const state = STATE[productState(product)];
  return (
    <View style={styles.row}>
      <PressableScale
        onPress={onPress}
        activeScale={0.99}
        accessibilityLabel={`Edit ${product.name}`}
        accessibilityHint={`Your price ${formatINR(product.price)}, customers pay ${formatINR(customerPriceOf(product.price))}, ${product.stock} left, ${state.label}`}
        style={styles.main}
      >
        <Image source={product.photos[0]} style={styles.photo} resizeMode="cover" />
        <View style={styles.text}>
          <AppText size={15} weight="semibold" numberOfLines={1}>
            {product.name}
          </AppText>
          <AppText size={12.5} color="textMuted" numberOfLines={1}>
            {SHOP_CATEGORY_NAMES[product.categoryId]} · {product.sizes.join(', ')}
          </AppText>
          <View style={styles.price}>
            <AppText size={15} weight="bold">
              {formatINR(product.price)}
            </AppText>
            <AppText size={12} color="textMuted" numberOfLines={1}>
              customers {formatINR(customerPriceOf(product.price))}
            </AppText>
            {product.mrp > customerPriceOf(product.price) ? (
              <AppText size={12.5} color="textSubtle" strike>
                {formatINR(product.mrp)}
              </AppText>
            ) : null}
          </View>
          <View style={styles.meta}>
            <Pill label={state.label} tone={state.tone} size={10.5} />
            <AppText size={12} color="textMuted" numberOfLines={1} style={styles.stock}>
              {product.stock} left
            </AppText>
          </View>
          {product.approval === 'rejected' && product.rejectReason ? (
            <AppText size={12} color="textMuted" numberOfLines={2}>
              {product.rejectReason} · edit it to send it again
            </AppText>
          ) : null}
        </View>
      </PressableScale>
      <ToggleSwitch value={product.live} onValueChange={onToggleLive} accessibilityLabel={`Show ${product.name} to customers`} />
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(12),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  main: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: s(12) },
  photo: { width: s(72), height: s(90), borderRadius: s(12), backgroundColor: colors.surfaceMuted },
  text: { flex: 1, minWidth: 0, gap: s(3) },
  price: { flexDirection: 'row', alignItems: 'baseline', gap: s(6) },
  meta: { flexDirection: 'row', alignItems: 'center', gap: s(8), marginTop: s(2) },
  stock: { flexShrink: 1 },
}));
