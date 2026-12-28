import { Image, View } from 'react-native';
import { SHOP_ORDER_STEPS, type ShopOrderStatus } from '../../contract';
import type { ShopOrder } from '../../data/shop';
import { brand, colors, createStyles } from '../../theme';
import { rs } from '../../utils/money';
import { AppText, Icon, PressableScale } from '../common';

const TONE: Record<ShopOrderStatus | 'cancelled', { bg: string; fg: string }> = {
  placed: { bg: brand.tagBg, fg: brand.tagText },
  packed: { bg: colors.warningTint, fg: colors.warning },
  shipped: { bg: colors.infoTint, fg: colors.infoText },
  delivered: { bg: colors.successTint, fg: colors.success },
  cancelled: { bg: colors.dangerTint, fg: brand.textMuted },
};

/** Small status pill of a dress order ("Placed", "Shipped"…). */
export function ShopStatusPill({ status }: { status: ShopOrderStatus | 'cancelled' }) {
  const styles = useStyles();
  const { bg, fg } = TONE[status];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <View style={[styles.dot, { backgroundColor: fg }]} />
      <AppText size={12} weight="bold" color={fg}>
        {status === 'placed' ? 'Placed' : status === 'cancelled' ? 'Cancelled' : SHOP_ORDER_STEPS.find(x => x.status === status)?.label}
      </AppText>
    </View>
  );
}

/** Dress order row (My orders → Shop). */
export function ShopOrderCard({ order, onPress }: { order: ShopOrder; onPress: () => void }) {
  const styles = useStyles();
  // Each line keeps what was bought (the dress may have changed or gone since).
  const items = order.lines.map(l => ({ product: { name: l.name, image: l.image } }));
  const pieces = order.lines.reduce((sum, l) => sum + l.qty, 0);
  const label = `${pieces} item${pieces === 1 ? '' : 's'}`;
  const more = items.length - 1;
  const two = items.length > 1;
  return (
    <PressableScale onPress={onPress} accessibilityLabel={`Order #${order.id}, ${label}, ${rs(order.total)}`} style={styles.card}>
      <View style={[styles.thumbs, two && styles.thumbsTwo]}>
        {two ? <Image source={items[1].product.image} resizeMode="cover" style={[styles.thumb, styles.thumbBack]} /> : null}
        {items[0] ? <Image source={items[0].product.image} resizeMode="cover" style={styles.thumb} /> : null}
      </View>
      <View style={styles.text}>
        <View style={styles.between}>
          <AppText size={14.5} weight="bold" color={brand.heading} numberOfLines={1} style={styles.shrink}>
            #{order.id} · {label}
          </AppText>
          <ShopStatusPill status={order.status} />
        </View>
        <AppText size={13.5} color={brand.text} numberOfLines={1}>
          {items[0]?.product.name ?? 'Shop order'}
          {more > 0 ? ` + ${more} more` : ''}
        </AppText>
        <View style={styles.between}>
          <AppText size={12.5} color={brand.textMuted} numberOfLines={1} style={styles.shrink}>
            {order.placedOn}
          </AppText>
          <View style={styles.total}>
            <AppText size={15} weight="bold" color={brand.text}>
              {rs(order.total)}
            </AppText>
            <Icon name="chevronRight" size={18} color={brand.magenta} strokeWidth={2.2} />
          </View>
        </View>
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  pill: { flexDirection: 'row', alignItems: 'center', gap: s(5), height: s(24), paddingHorizontal: s(10), borderRadius: 999 },
  dot: { width: s(6), height: s(6), borderRadius: s(3) },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    padding: s(12),
    borderRadius: s(16),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
    ...shadows.brandCard,
  },
  thumbs: { width: s(56), height: s(70) },
  thumbsTwo: { width: s(72) },
  thumb: { width: s(54), height: s(70), borderRadius: s(10), borderWidth: 2, borderColor: colors.white, backgroundColor: brand.productBg },
  thumbBack: { position: 'absolute', top: s(6), left: s(18), height: s(64) },
  text: { flex: 1, minWidth: 0, gap: s(3) },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: s(8) },
  shrink: { flexShrink: 1 },
  total: { flexDirection: 'row', alignItems: 'center', gap: s(2) },
}));
