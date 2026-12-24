import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, PressableScale } from '../common';
import { ResponsiveGrid } from '../layout';
import { brand, colors, createStyles, type ResponsiveValue } from '../../theme';
import type { TimeSlot } from '../../data/booking';

export type TimeSlotGridProps = {
  slots: TimeSlot[];
  selectedId: string;
  onSelect: (id: string) => void;
  columns?: ResponsiveValue<number>;
  /** "● Available  Booked" legend under the grid. */
  showLegend?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Grid of time-slot buttons; booked slots are struck through and disabled. */
export function TimeSlotGrid({
  slots,
  selectedId,
  onSelect,
  columns = { phone: 3, tablet: 6 },
  showLegend = true,
  style,
}: TimeSlotGridProps) {
  const styles = useStyles();
  return (
    <View style={style}>
      <ResponsiveGrid columns={columns} gap={8}>
        {slots.map(slot => {
          const selected = slot.id === selectedId;
          const booked = !!slot.booked;
          return (
            <PressableScale
              key={slot.id}
              onPress={() => onSelect(slot.id)}
              disabled={booked}
              accessibilityRole="radio"
              accessibilityLabel={booked ? `${slot.label}, booked` : slot.label}
              accessibilityState={{ selected, disabled: booked }}
              style={[styles.slot, booked && styles.booked, selected && styles.selected]}
            >
              <AppText
                size={13.5}
                weight="semibold"
                color={selected ? brand.plum : booked ? 'textDisabled' : brand.text}
                strike={booked}
              >
                {slot.label}
              </AppText>
            </PressableScale>
          );
        })}
      </ResponsiveGrid>
      {showLegend ? (
        <View style={styles.legend}>
          <AppText size={11.5} color={brand.textMuted}>
            ● Available
          </AppText>
          <AppText size={11.5} color={brand.textMuted} strike>
            Booked
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  slot: {
    height: s(44),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: colors.surface,
  },
  booked: { backgroundColor: colors.surfaceDisabled },
  selected: { borderColor: brand.plum, backgroundColor: brand.pinkCard },
  legend: { flexDirection: 'row', gap: s(14), marginTop: s(10) },
}));
