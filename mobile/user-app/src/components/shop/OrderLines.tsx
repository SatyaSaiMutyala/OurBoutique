import { Image, View, type ImageSourcePropType } from 'react-native';
import { brand, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { rs } from '../../utils/money';
import { BrandCard } from '../brand';
import { AppText, PressableScale } from '../common';

/** A bag item, or a piece of a placed order (`product.id` empty once the dress is gone; no MRP kept). */
export type OrderLineItem = { product: { id: string; name: string; image: ImageSourcePropType }; size: string; qty: number; lineTotal: number; lineMrp?: number };

/** Dresses of an order: photo · name · size & qty · price (checkout summary, order page). */
export function OrderLines({ items, showMrp, onOpen }: { items: OrderLineItem[]; showMrp?: boolean; onOpen?: (productId: string) => void }) {
  const styles = useStyles();
  return (
    <BrandCard style={styles.card}>
      {items.map((item, i) => (
        <PressableScale
          key={`${item.product.id}-${item.size}-${i}`}
          disabled={!onOpen || !item.product.id}
          accessibilityLabel={`${item.product.name}, size ${item.size}, quantity ${item.qty}, ${rs(item.lineTotal)}`}
          onPress={() => onOpen?.(item.product.id)}
          activeScale={0.99}
          style={[styles.row, i > 0 && styles.divider]}
        >
          <Image source={item.product.image} resizeMode="cover" style={showMrp ? styles.photoLg : styles.photo} />
          <View style={styles.text}>
            <AppText size={14.5} weight="semibold" color={brand.text} numberOfLines={1}>
              {item.product.name}
            </AppText>
            <AppText size={13} color={brand.textMuted} style={styles.meta}>
              Size {item.size} · Qty {item.qty}
            </AppText>
          </View>
          <View style={styles.amount}>
            <AppText size={15} weight="bold" color={brand.text}>
              {rs(item.lineTotal)}
            </AppText>
            {showMrp && item.lineMrp !== undefined ? (
              <AppText size={12} color={brand.textMuted} strike>
                {formatINR(item.lineMrp)}
              </AppText>
            ) : null}
          </View>
        </PressableScale>
      ))}
    </BrandCard>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { paddingVertical: s(4), paddingHorizontal: s(14) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(10) },
  divider: { borderTopWidth: 1, borderTopColor: brand.divider },
  photo: { width: s(46), height: s(56), borderRadius: s(10), backgroundColor: brand.productBg },
  photoLg: { width: s(54), height: s(66), borderRadius: s(10), backgroundColor: brand.productBg },
  text: { flex: 1, minWidth: 0 },
  meta: { marginTop: s(2) },
  amount: { alignItems: 'flex-end' },
}));
