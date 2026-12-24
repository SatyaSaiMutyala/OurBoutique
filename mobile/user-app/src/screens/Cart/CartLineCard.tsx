import { Image, View } from 'react-native';
import { AppText, Icon, PressableScale } from '../../components/common';
import { discountPct } from '../../contract';
import { findBoutique } from '../../data/boutiques';
import { MAX_QTY, type CartItem } from '../../store';
import { brand, colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { rs } from '../../utils/money';

type Props = { item: CartItem; onOpen: () => void; onQty: (qty: number) => void; onRemove: () => void };

/** One bag line: photo · name · boutique · size · price/MRP/% off · qty stepper · Remove. */
export function CartLineCard({ item, onOpen, onQty, onRemove }: Props) {
  const styles = useStyles();
  const { product, size, qty } = item;
  const boutique = findBoutique(product.boutiqueId);
  return (
    <View style={styles.card}>
      <PressableScale onPress={onOpen} accessibilityLabel={`View ${product.name}`} style={styles.photoWrap}>
        <Image source={product.image} style={styles.photo} resizeMode="cover" />
      </PressableScale>
      <View style={styles.info}>
        <AppText size={15} weight="semibold" color={brand.text} numberOfLines={1}>
          {product.name}
        </AppText>
        {boutique ? (
          <AppText size={12.5} color={brand.textMuted} numberOfLines={1} style={styles.by}>
            by {boutique.name}
          </AppText>
        ) : null}
        <View style={styles.size}>
          <AppText size={12} weight="semibold" color={brand.tagText}>
            Size: {size}
          </AppText>
        </View>
        <View style={styles.price}>
          <AppText size={16} weight="bold" color={brand.text}>
            {rs(item.lineTotal)}
          </AppText>
          <AppText size={12.5} color={brand.textMuted} strike>
            {formatINR(item.lineMrp)}
          </AppText>
          <AppText size={12.5} weight="bold" color="success">
            {discountPct(product)}% off
          </AppText>
        </View>
        <View style={styles.actions}>
          <View style={styles.stepper}>
            <PressableScale onPress={() => onQty(qty - 1)} disabled={qty <= 1} hitSlop={6} accessibilityLabel={`Decrease quantity of ${product.name}`} style={[styles.step, qty <= 1 && styles.off]}>
              <Icon name="minus" size={16} color={brand.plum} strokeWidth={2.4} />
            </PressableScale>
            <AppText size={14.5} weight="bold" align="center" accessibilityLabel={`Quantity ${qty}`} style={styles.qty}>
              {qty}
            </AppText>
            <PressableScale onPress={() => onQty(qty + 1)} disabled={qty >= MAX_QTY} hitSlop={6} accessibilityLabel={`Increase quantity of ${product.name}`} style={[styles.step, qty >= MAX_QTY && styles.off]}>
              <Icon name="plus" size={16} color={brand.plum} strokeWidth={2.4} />
            </PressableScale>
          </View>
          <PressableScale onPress={onRemove} hitSlop={6} accessibilityLabel={`Remove ${product.name} from bag`} style={styles.remove}>
            <Icon name="close" size={15} color={brand.magenta} strokeWidth={2.2} />
            <AppText size={13.5} weight="semibold" color={brand.magenta}>
              Remove
            </AppText>
          </PressableScale>
        </View>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  card: {
    flexDirection: 'row',
    gap: s(12),
    padding: s(10),
    borderRadius: s(16),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: colors.surface,
    ...shadows.brandCard,
  },
  photoWrap: { width: s(92), borderRadius: s(12), overflow: 'hidden', backgroundColor: brand.productBg, alignSelf: 'flex-start' },
  photo: { width: s(92), height: s(116) },
  info: { flex: 1, minWidth: 0 },
  by: { marginTop: s(2) },
  size: { alignSelf: 'flex-start', justifyContent: 'center', height: s(22), paddingHorizontal: s(9), borderRadius: 999, backgroundColor: brand.tagBg, marginTop: s(6) },
  price: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: s(7), marginTop: s(6) },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: s(8), marginTop: s(8) },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: 999, borderWidth: 1.5, borderColor: colors.borderStrong, backgroundColor: brand.lavenderCard },
  step: { width: s(32), height: s(32), alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.35 },
  qty: { minWidth: s(22) },
  remove: { flexDirection: 'row', alignItems: 'center', gap: s(4), paddingVertical: s(6), paddingHorizontal: s(2) },
}));
