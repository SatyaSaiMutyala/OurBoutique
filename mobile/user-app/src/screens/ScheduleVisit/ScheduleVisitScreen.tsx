import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { FadeIn, FadeInUp } from '../../components/animations';
import { DateChip, DeliverySpeedOption, TimeSlotGrid, VisitAddressSheet } from '../../components/booking';
import { BrandStepper, PillButton, TAILOR_STEPS } from '../../components/brand';
import { InfoBanner, Section } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { bookingIsFreeNote, deliverySpeeds, timeSlots, visitDates, visitMonth } from '../../data/booking';
import { useResponsive } from '../../hooks/useResponsive';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount, useBooking } from '../../store';
import { createStyles } from '../../theme';
import { VisitAddressRow } from './components/VisitAddressRow';

/** Phones show 6 days (design); tablets show more days rather than wider chips. */
const VISIBLE_DAYS = { phone: 6, tablet: 10, largeTablet: 14 };
const SLOT_COLUMNS = { phone: 3, tablet: 6 };

/** Step 3 of the tailoring flow · Book Appointment (home visit). Next: review and confirm — booking is free. */
export default function ScheduleVisitScreen({ navigation }: RootStackScreenProps<'ScheduleVisit'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { showSnackbar } = useSnackbar();
  const { draft, summary, setVisitDate, setTimeSlot, setSpeed } = useBooking();
  const { addresses, selectedAddress, selectAddress, visitAddress } = useAccount();
  const [pickingAddress, setPickingAddress] = useState(false);
  // The next two weeks from tomorrow, worked out when the step opens.
  const days = useMemo(() => visitDates(), []);
  const month = useMemo(() => visitMonth(), []);

  const onNext = () => {
    if (summary.count === 0) {
      showSnackbar({ message: 'Add at least one service to book a visit', type: 'error' });
      return;
    }
    navigation.navigate(Routes.ReviewBooking);
  };

  return (
    <Screen
      gutter
      header={<AppHeader title="Book Appointment" subtitle="Step 3 of 3 · tailor measures you at home" />}
      footer={
        <StickyFooter caption={summary.visitDate.label} value={summary.timeSlot.label}>
          <PillButton title="Review Booking" fullWidth size="lg" onPress={onNext} />
        </StickyFooter>
      }
    >
      <FadeIn>
        <View style={styles.steps}>
          <BrandStepper steps={TAILOR_STEPS} active={2} />
        </View>
      </FadeIn>

      <Section
        title="Date"
        actionLabel={month}
        actionAccessibilityLabel={`Month: ${month}`}
        onActionPress={() => showSnackbar({ message: 'Home visits can be booked up to two weeks ahead', type: 'info' })}
        first
      >
        <View style={styles.dates} accessibilityRole="radiogroup">
          {days.slice(0, select(VISIBLE_DAYS)).map(d => (
            <View key={d.id} style={styles.dateCell}>
              <DateChip weekday={d.weekday} day={d.day} caption={d.caption} selected={d.id === draft.visitDateId} onPress={() => setVisitDate(d.id)} />
            </View>
          ))}
        </View>
      </Section>

      <Section title="Time slot" animateIndex={1}>
        <TimeSlotGrid slots={timeSlots()} selectedId={draft.timeSlotId} onSelect={setTimeSlot} columns={SLOT_COLUMNS} />
      </Section>

      <Section title="Delivery speed" padded={false} animateIndex={2}>
        {deliverySpeeds.map(option => (
          <DeliverySpeedOption key={option.id} option={option} selected={option.id === draft.speed} onPress={() => setSpeed(option.id)} />
        ))}
      </Section>

      <Section padded={false} animateIndex={3}>
        <VisitAddressRow label={selectedAddress.label} address={visitAddress} onChange={() => setPickingAddress(true)} />
      </Section>

      <FadeInUp index={4}>
        <InfoBanner tone="promo" icon="shieldCheck" message={bookingIsFreeNote()} style={styles.note} />
      </FadeInUp>

      <VisitAddressSheet
        open={pickingAddress}
        addresses={addresses}
        selectedId={selectedAddress.id}
        onClose={() => setPickingAddress(false)}
        onSelect={a => {
          selectAddress(a.id);
          setPickingAddress(false);
          showSnackbar({ message: `Tailor will visit your ${a.label.toLowerCase()} address`, type: 'success' });
        }}
        onAdd={() => {
          setPickingAddress(false);
          navigation.navigate(Routes.SetLocation, { mode: 'add' });
        }}
      />
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  steps: { marginHorizontal: s(6), marginBottom: s(12) },
  dates: { flexDirection: 'row', gap: s(8) },
  dateCell: { flex: 1 },
  note: { marginTop: s(12) },
}));
