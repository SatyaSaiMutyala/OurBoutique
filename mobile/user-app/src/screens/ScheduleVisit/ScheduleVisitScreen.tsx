import { View } from 'react-native';
import { Button, InfoBanner, Section } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { DateChip, DeliverySpeedOption, StepProgress, TimeSlotGrid } from '../../components/booking';
import { homeVisitAddress } from '../../data';
import { BOOKING_STEPS, deliverySpeeds, timeSlots, visitDates, visitMonth } from '../../data/booking';
import { useResponsive } from '../../hooks/useResponsive';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { createStyles } from '../../theme';
import { useBooking } from '../../store';
import { VisitAddressRow } from './components/VisitAddressRow';
import { FadeIn } from '../../components/animations';

/** Phones show 6 days (design); tablets show more days rather than wider chips. */
const VISIBLE_DAYS = { phone: 6, tablet: 10, largeTablet: 14 };
const SLOT_COLUMNS = { phone: 3, tablet: 6 };

export default function ScheduleVisitScreen({ navigation }: RootStackScreenProps<'ScheduleVisit'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { showSnackbar } = useSnackbar();
  const { draft, summary, setVisitDate, setTimeSlot, setSpeed, confirmBooking } = useBooking();
  const { visitDateId: dateId, timeSlotId: slotId, speed } = draft;

  const dates = visitDates.slice(0, select(VISIBLE_DAYS));
  const date = summary.visitDate;
  const slot = summary.timeSlot;

  // Booking is free — the tailor measures everyone at the visit, then the customer pays the final bill.
  const onConfirm = () => {
    const orderId = confirmBooking();
    if (!orderId) {
      showSnackbar({ message: 'Add at least one service to book a visit', type: 'error' });
      return;
    }
    navigation.navigate(Routes.BookingConfirmed, { orderId });
  };

  const header = (
    <>
      <GradientHeader
        title="Schedule home visit"
        subtitle={`Step ${BOOKING_STEPS.visit} of ${BOOKING_STEPS.total} · your tailor measures you at home`}
      />
      <FadeIn>
        <StepProgress step={BOOKING_STEPS.visit} total={BOOKING_STEPS.total} />
      </FadeIn>
    </>
  );

  const footer = (
    <StickyFooter caption={date.label} value={slot.label}>
      <Button title="Confirm Booking" onPress={onConfirm} />
    </StickyFooter>
  );

  return (
    <Screen header={header} footer={footer}>
      <Section
        title="Date"
        actionLabel={visitMonth}
        onActionPress={() => showSnackbar({ message: 'Only December slots are open right now', type: 'info' })}
        first
      >
        <View style={styles.dates}>
          {dates.map(d => (
            <View key={d.id} style={styles.dateCell}>
              <DateChip
                weekday={d.weekday}
                day={d.day}
                caption={d.caption}
                selected={d.id === dateId}
                onPress={() => setVisitDate(d.id)}
              />
            </View>
          ))}
        </View>
      </Section>

      <Section title="Time slot" animateIndex={1}>
        <TimeSlotGrid slots={timeSlots} selectedId={slotId} onSelect={setTimeSlot} columns={SLOT_COLUMNS} />
      </Section>

      <Section title="Delivery speed" padded={false} animateIndex={2}>
        {deliverySpeeds.map(option => (
          <DeliverySpeedOption
            key={option.id}
            option={option}
            selected={option.id === speed}
            onPress={() => setSpeed(option.id)}
          />
        ))}
      </Section>

      <Section padded={false} animateIndex={3}>
        <VisitAddressRow address={homeVisitAddress} onChange={() => navigation.navigate(Routes.SetLocation)} />
      </Section>

      <Section padded={false} animateIndex={4}>
        <InfoBanner
          tone="promo"
          icon="shieldCheck"
          message="Booking is free. Your tailor measures you at the home visit and shares the final bill — pay only then."
        />
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  dates: { flexDirection: 'row', gap: s(8) },
  dateCell: { flex: 1 },
}));
