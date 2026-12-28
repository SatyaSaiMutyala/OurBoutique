import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { timeSlots, visitDates } from '../../data/booking';
import { useOrders } from '../../store/OrdersProvider';
import { brand, colors, createStyles } from '../../theme';
import type { Order } from '../../types/models';
import { BottomSheet, PillButton } from '../brand';
import { AppText, PressableScale } from '../common';
import { useSnackbar } from '../feedback';

type ChipProps = { label: string; selected: boolean; disabled?: boolean; onPress: () => void };

function PickChip({ label, selected, disabled, onPress }: ChipProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={disabled ? `${label} (full)` : label}
      accessibilityState={{ selected, disabled: !!disabled }}
      style={[styles.chip, disabled && styles.chipFull, selected && styles.chipOn]}
    >
      <AppText size={14} weight="semibold" color={selected ? 'white' : disabled ? 'textDisabled' : 'text'} strike={disabled}>
        {label}
      </AppText>
    </PressableScale>
  );
}

/** "Reschedule home visit" — pick another day and time slot; only offered before the tailor visits. */
export function RescheduleSheet({ order, open, onClose }: { order: Order; open: boolean; onClose: () => void }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { rescheduleVisit } = useOrders();
  // Days offered: the same six as the booking step on phones (from tomorrow).
  const DAYS = useMemo(() => visitDates().slice(0, 6), []);
  const [day, setDay] = useState(() => DAYS.find(d => d.label === order.visit.date)?.id ?? DAYS[0].id);
  const slots = timeSlots();
  const [slot, setSlot] = useState(() => slots.find(t => t.label === order.visit.time)?.id ?? slots.find(t => !t.booked)?.id ?? slots[0]!.id);

  const save = async () => {
    const picked = DAYS.find(d => d.id === day) ?? DAYS[0]!;
    const time = (slots.find(t => t.id === slot) ?? slots[0]!).label;
    onClose();
    if (picked.label === order.visit.date && time === order.visit.time) return;
    // The server's reason shows when it can't be moved (the tailor already came, a slot closed).
    if (!(await rescheduleVisit(order.id, picked.id, time))) return;
    showSnackbar({ message: `Home visit moved to ${picked.label} · ${time}`, type: 'success' });
  };

  return (
    <BottomSheet
      open={open}
      title="Reschedule home visit"
      onClose={onClose}
      footer={
        <>
          <PillButton title="Keep current" variant="outline" icon={null} paddingHorizontal={10} onPress={onClose} style={styles.flex} />
          <PillButton title="Save new time" icon={null} paddingHorizontal={10} onPress={save} style={styles.flex} />
        </>
      }
    >
      <AppText size={14} color="textMuted">
        {`Now: ${order.visit.date} · ${order.visit.time}. Rescheduling is free.`}
      </AppText>
      <View style={styles.chips}>
        {DAYS.map(d => (
          <PickChip key={d.id} label={d.label} selected={d.id === day} onPress={() => setDay(d.id)} />
        ))}
      </View>
      <View style={styles.chips}>
        {slots.map(t => (
          <PickChip key={t.id} label={t.label} selected={t.id === slot} disabled={t.booked} onPress={() => setSlot(t.id)} />
        ))}
      </View>
    </BottomSheet>
  );
}

const useStyles = createStyles(({ s }) => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8), marginTop: s(16) },
  chip: { paddingVertical: s(10), paddingHorizontal: s(14), borderRadius: s(14), borderWidth: 1.5, borderColor: brand.cardBorder, backgroundColor: colors.white },
  chipFull: { backgroundColor: colors.surfaceDisabled },
  chipOn: { borderColor: brand.plum, backgroundColor: brand.plum },
  flex: { flex: 1 },
}));
