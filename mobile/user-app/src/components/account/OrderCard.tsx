import { Image, View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import type { Order } from '../../types/models';
import { formatINR } from '../../utils/format';
import { orderStage, orderStatusLabel } from '../../utils/orders';
import { AppText, GradientView, PressableScale } from '../common';
import { StatusPill } from './StatusPill';

/** "Sri Vani Boutique" → "Sri Vani" (design's compact card title). */
const shortBoutique = (name: string) => name.replace(/\s+(Boutique|Studio|Hub)$/i, '');

export type OrderCardAction = {
  label: string;
  onPress: () => void;
  /** Primary = plum pill; secondary = magenta outline pill. */
  primary?: boolean;
};

export type OrderCardProps = { order: Order; actions?: OrderCardAction[]; onPress: () => void };

/** Soft bordered order card: photo · title / #id · status pill · small pill actions. The title opens tracking. */
export function OrderCard({ order, actions = [], onPress }: OrderCardProps) {
  const styles = useStyles();
  const title = `${order.item} · ${shortBoutique(order.boutique)}`;
  return (
    <View style={styles.card}>
      <Image source={order.image} style={styles.image} resizeMode="cover" />
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <PressableScale onPress={onPress} accessibilityLabel={`${title}, order #${order.id}`} style={styles.title}>
            <AppText size={15} weight="bold" color={brand.text} numberOfLines={2}>
              {title}
            </AppText>
          </PressableScale>
          <AppText size={12} color={brand.textMuted}>
            #{order.id}
          </AppText>
        </View>
        <StatusPill status={orderStage(order)} label={orderStatusLabel(order, formatINR)} style={styles.status} />
        {actions.length ? (
          <View style={styles.actions}>
            {actions.map(a => {
              const label = (
                <AppText size={12.5} weight="semibold" color={a.primary ? colors.white : brand.plum} numberOfLines={1}>
                  {a.label}
                </AppText>
              );
              return (
                <PressableScale
                  key={a.label}
                  onPress={a.onPress}
                  accessibilityLabel={`${a.label} order ${order.id}`}
                  hitSlop={6}
                  style={a.primary ? styles.shadow : undefined}
                >
                  {a.primary ? (
                    <GradientView gradient="button" style={styles.pill}>
                      {label}
                    </GradientView>
                  ) : (
                    <View style={[styles.pill, styles.outline]}>{label}</View>
                  )}
                </PressableScale>
              );
            })}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  card: {
    flexDirection: 'row',
    gap: s(12),
    padding: s(12),
    borderRadius: s(16),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: colors.surface,
    ...shadows.brandCard,
  },
  image: { width: s(72), height: s(84), borderRadius: s(12), backgroundColor: brand.productBg },
  info: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: s(8) },
  title: { flexShrink: 1 },
  status: { marginTop: s(4), marginBottom: s(8), maxWidth: '100%' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8), marginTop: 'auto' },
  shadow: { borderRadius: 999, ...shadows.button },
  pill: { height: s(30), paddingHorizontal: s(13), borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  outline: { borderWidth: 1.5, borderColor: brand.magenta, backgroundColor: colors.surface },
}));
