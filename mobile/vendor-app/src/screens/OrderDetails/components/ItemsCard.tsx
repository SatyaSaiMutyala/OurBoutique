import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, Section } from '../../../components/common';
import { KeyValueRow } from '../../../components/orders';
import { formatINR, orderExtras, orderValue } from '../../../utils';
import type { VendorOrder } from '../../../types/models';

/** "Items & measurements" with per-item price, extras and the order value. */
export function ItemsCard({ order }: { order: VendorOrder }) {
  const styles = useStyles();
  return (
    <Section title="Items & measurements" animateIndex={2} padded={false}>
      {order.items.map((item, i) => (
        <View key={`${item.person}-${i}`} style={styles.item}>
          <Avatar source={item.personAvatar} size={40} />
          <View style={styles.grow}>
            <AppText size={14.5} weight="bold">
              {`${item.name} · ${item.person}`}
            </AppText>
            <AppText size={12.5} color="textMuted">
              {item.measurements}
            </AppText>
          </View>
          <AppText size={14} weight="bold">
            {formatINR(item.price)}
          </AppText>
        </View>
      ))}
      <View style={styles.totals}>
        {orderExtras(order).map(e => (
          <KeyValueRow key={e.label} label={e.label} value={formatINR(e.amount)} />
        ))}
        <KeyValueRow label="Order value" value={formatINR(orderValue(order))} valueColor="primary" valueWeight="bold" />
      </View>
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(10),
    paddingHorizontal: s(16),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  grow: { flex: 1 },
  totals: { paddingTop: s(4), paddingBottom: s(12), paddingHorizontal: s(16), borderTopWidth: 1, borderTopColor: colors.border },
}));
