import { Image, View } from 'react-native';
import type { ShopOrderStatus } from '../../contract';
import { colors, createStyles } from '../../theme';
import type { ProductOrder } from '../../types/models';
import { formatINR } from '../../utils/format';
import { PRODUCT_ORDER_LABELS } from '../../utils/products';
import { AppText, PressableScale } from '../common';
import { Pill, type PillTone } from '../work';

const TONE: Record<ShopOrderStatus, PillTone> = { placed: 'accent', packed: 'warning', shipped: 'info', delivered: 'success' };

/** A customer's dress order: photo, what and who, amount and status. */
export function ProductOrderRow({ order, onPress }: { order: ProductOrder; onPress: () => void }) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.99}
      accessibilityLabel={`Dress order ${order.id}, ${order.customer.name}`}
      accessibilityHint={PRODUCT_ORDER_LABELS[order.status]}
      style={styles.row}
    >
      <Image source={order.photo} style={styles.photo} resizeMode="cover" />
      <View style={styles.text}>
        <AppText size={15} weight="semibold" numberOfLines={1}>
          {order.productName}
        </AppText>
        <AppText size={12.5} color="textMuted" numberOfLines={1}>
          #{order.id} · Size {order.size} · Qty {order.qty}
        </AppText>
        <AppText size={12.5} color="textMuted" numberOfLines={1}>
          {order.customer.name} · {order.customer.area}
        </AppText>
      </View>
      <View style={styles.right}>
        <AppText size={14.5} weight="bold">
          {formatINR(order.total)}
        </AppText>
        <Pill label={PRODUCT_ORDER_LABELS[order.status]} tone={TONE[order.status]} size={10.5} style={styles.pill} />
      </View>
    </PressableScale>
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
  photo: { width: s(56), height: s(70), borderRadius: s(12), backgroundColor: colors.surfaceMuted },
  text: { flex: 1, minWidth: 0, gap: s(3) },
  right: { alignItems: 'flex-end', gap: s(6) },
  pill: { alignSelf: 'flex-end' },
}));
