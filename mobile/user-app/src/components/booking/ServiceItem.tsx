import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, GradientView, PressableScale } from '../common';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import type { BookingService } from '../../data/booking';

export type ServiceItemProps = {
  service: BookingService;
  quantity: number;
  onChangeQuantity: (quantity: number) => void;
  max?: number;
  style?: StyleProp<ViewStyle>;
};

/** Service row with photo, price & note and an ADD button that turns into a − n + stepper. */
export function ServiceItem({ service, quantity, onChangeQuantity, max = 10, style }: ServiceItemProps) {
  const styles = useStyles();
  return (
    <View style={[styles.row, style]}>
      <Image source={service.image} style={styles.image} resizeMode="cover" accessibilityLabel={service.name} />
      <View style={styles.info}>
        <AppText size={15} weight="bold">
          {service.name}
        </AppText>
        <AppText size={15} weight="bold" style={styles.price}>
          {formatINR(service.price)}
        </AppText>
        <AppText size={12} color="textMuted">
          {service.note}
        </AppText>
      </View>

      {quantity === 0 ? (
        <PressableScale
          onPress={() => onChangeQuantity(1)}
          accessibilityLabel={`Add ${service.name}`}
          style={[styles.control, styles.add]}
        >
          <AppText size={14} weight="extrabold" color="primary">
            ADD
          </AppText>
        </PressableScale>
      ) : (
        <GradientView gradient="button" style={[styles.control, styles.stepper]}>
          <PressableScale
            onPress={() => onChangeQuantity(Math.max(0, quantity - 1))}
            accessibilityLabel={`Remove one ${service.name}`}
            hitSlop={6}
            style={styles.stepBtn}
          >
            <AppText size={18} weight="bold" color="white">
              −
            </AppText>
          </PressableScale>
          <AppText size={14} weight="bold" color="white">
            {quantity}
          </AppText>
          <PressableScale
            onPress={() => onChangeQuantity(Math.min(max, quantity + 1))}
            accessibilityLabel={`Add one ${service.name}`}
            hitSlop={6}
            style={styles.stepBtn}
          >
            <AppText size={18} weight="bold" color="white">
              +
            </AppText>
          </PressableScale>
        </GradientView>
      )}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(12),
    paddingHorizontal: s(16),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  image: { width: s(64), height: s(64), borderRadius: s(12), backgroundColor: colors.tintPink },
  info: { flex: 1 },
  price: { marginTop: s(2) },
  control: { width: s(76), height: s(34), borderRadius: s(8) },
  add: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surfaceSelected,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: s(4),
  },
  stepBtn: { width: s(24), height: s(28), alignItems: 'center', justifyContent: 'center' },
}));
