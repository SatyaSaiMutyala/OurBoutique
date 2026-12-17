import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import type { Order } from '../../types/models';
import { AppText, PressableScale } from '../common';
import { StatusPill } from './StatusPill';
import { formatINR } from '../../utils/format';
import { orderStage, orderStatusLabel } from '../../utils/orders';

/** "Sri Vani Boutique" → "Sri Vani" (design's compact card title). */
const shortBoutique = (name: string) => name.replace(/\s+(Boutique|Studio|Hub)$/i, '');

export type OrderCardAction = {
  label: string;
  onPress?: () => void;
  /** Primary = brand outline + bold label; secondary = hairline border. */
  primary?: boolean;
};

export type OrderCardProps = {
  order: Order;
  actions?: OrderCardAction[];
  onPress?: () => void;
  /** Hairline divider above the card (every row but the first). */
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Order row: photo · title / #id · status pill · small outline buttons. */
export function OrderCard({ order, actions = [], onPress, divider, style }: OrderCardProps) {
  const styles = useStyles();
  const body = (
    <>
      <Image source={order.image} style={styles.image} resizeMode="cover" />
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <AppText size={15} weight="bold" numberOfLines={2} style={styles.title}>
            {`${order.item} · ${shortBoutique(order.boutique)}`}
          </AppText>
          <AppText size={12} color="textMuted">
            #{order.id}
          </AppText>
        </View>
        {order.details ? (
          <AppText size={12.5} color="textMuted" numberOfLines={1} style={styles.details}>
            {order.details}
          </AppText>
        ) : null}
        <StatusPill status={orderStage(order)} label={orderStatusLabel(order, formatINR)} style={styles.pill} />
        {actions.length > 0 && (
          <View style={styles.actions}>
            {actions.map(action => (
              <PressableScale
                key={action.label}
                onPress={action.onPress}
                accessibilityLabel={`${action.label} order ${order.id}`}
                hitSlop={4}
                style={[styles.action, action.primary ? styles.actionPrimary : styles.actionSecondary]}
              >
                <AppText size={12.5} weight={action.primary ? 'bold' : 'semibold'} color={action.primary ? 'primary' : 'text'}>
                  {action.label}
                </AppText>
              </PressableScale>
            ))}
          </View>
        )}
      </View>
    </>
  );

  const rowStyle = [styles.row, divider && styles.divider, style];
  return onPress ? (
    <PressableScale onPress={onPress} activeScale={0.99} accessibilityLabel={`${order.item} · ${shortBoutique(order.boutique)}`} style={rowStyle}>
      {body}
    </PressableScale>
  ) : (
    <View style={rowStyle}>{body}</View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    gap: s(12),
    paddingVertical: s(14),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  image: { width: s(60), height: s(66), borderRadius: s(10) },
  info: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: s(8) },
  title: { flexShrink: 1 },
  details: { marginTop: s(2) },
  pill: { marginTop: s(4), marginBottom: s(8) },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8) },
  action: { paddingVertical: s(5), paddingHorizontal: s(12), borderRadius: s(8), backgroundColor: colors.surface },
  actionPrimary: { borderWidth: 1.5, borderColor: colors.primary },
  actionSecondary: { borderWidth: 1, borderColor: colors.border },
}));
