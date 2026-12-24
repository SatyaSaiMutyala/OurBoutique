import { Image, View } from 'react-native';
import { AppText, GradientView, PressableScale } from '../../../components/common';
import type { BookingService } from '../../../data/booking';
import { brand, colors, createStyles } from '../../../theme';
import { rs } from '../../../utils/money';

type Props = {
  service: BookingService;
  quantity: number;
  onChangeQuantity: (quantity: number) => void;
  max?: number;
  /** The style picked on Book Tailor ("Your pick" tag + tinted row). */
  highlighted?: boolean;
};

/** Service row: photo · name / Rs. price / note · magenta-outline "ADD" pill that turns into a plum − n + stepper. */
export function ServiceItem({ service, quantity, onChangeQuantity, max = 10, highlighted }: Props) {
  const styles = useStyles();
  return (
    <View style={[styles.row, highlighted && styles.rowPick]}>
      <Image source={service.image} style={styles.image} resizeMode="cover" accessibilityLabel={service.name} />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <AppText size={15.5} weight="bold" color={brand.heading}>
            {service.name}
          </AppText>
          {highlighted ? (
            <View style={styles.pick}>
              <AppText size={11} weight="bold" color="white">
                Your pick
              </AppText>
            </View>
          ) : null}
        </View>
        <AppText size={15} weight="bold" color={brand.text} style={styles.price}>
          {rs(service.price)}
        </AppText>
        <AppText size={12.5} color={brand.textMuted}>
          {service.note}
        </AppText>
      </View>
      {quantity === 0 ? (
        <PressableScale onPress={() => onChangeQuantity(1)} accessibilityLabel={`Add ${service.name}`} hitSlop={5} style={[styles.box, styles.add]}>
          <AppText size={14} weight="bold" color={brand.plum}>
            ADD
          </AppText>
        </PressableScale>
      ) : (
        <GradientView gradient="button" style={[styles.box, styles.stepper]}>
          <PressableScale onPress={() => onChangeQuantity(Math.max(0, quantity - 1))} accessibilityLabel={`Remove one ${service.name}`} hitSlop={6} style={styles.step}>
            <AppText size={18} weight="bold" color="white" maxFontSizeMultiplier={1}>
              −
            </AppText>
          </PressableScale>
          <AppText size={14} weight="bold" color="white" maxFontSizeMultiplier={1}>
            {quantity}
          </AppText>
          <PressableScale
            onPress={() => onChangeQuantity(Math.min(max, quantity + 1))}
            disabled={quantity >= max}
            accessibilityLabel={`Add one ${service.name}`}
            hitSlop={6}
            style={[styles.step, quantity >= max && styles.stepOff]}
          >
            <AppText size={18} weight="bold" color="white" maxFontSizeMultiplier={1}>
              +
            </AppText>
          </PressableScale>
        </GradientView>
      )}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(12), borderBottomWidth: 1, borderBottomColor: brand.divider },
  rowPick: {
    marginHorizontal: -s(10),
    paddingHorizontal: s(10),
    borderRadius: s(12),
    backgroundColor: brand.lavenderCard,
    borderLeftWidth: 3,
    borderLeftColor: brand.magenta,
  },
  image: { width: s(68), height: s(68), borderRadius: s(12), backgroundColor: brand.chipTile },
  info: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: s(6) },
  pick: { paddingHorizontal: s(8), paddingVertical: 1, borderRadius: 999, backgroundColor: brand.magenta },
  price: { marginTop: s(2) },
  box: { width: s(84), height: s(34), borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  add: { borderWidth: 1.5, borderColor: brand.magenta, backgroundColor: colors.surface },
  stepper: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: s(3) },
  step: { width: s(28), height: s(32), alignItems: 'center', justifyContent: 'center' },
  stepOff: { opacity: 0.5 },
}));
