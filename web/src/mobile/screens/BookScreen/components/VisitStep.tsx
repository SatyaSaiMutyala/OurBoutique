import { useSnackbar } from '../../../../components/feedback';
import { SPEED_OPTIONS, VISIT_DAYS, VISIT_SLOTS } from '../../../../data/booking';
import { visitAddress } from '../../../../data/user';
import { useBooking } from '../../../../store';
import { AppButton, AppHeader, AppScreen, StickyFooter } from '../../../components';
import { DateChip } from './DateChip';
import { DeliverySpeedOption } from './DeliverySpeedOption';
import { InfoBanner } from './InfoBanner';
import { Section } from './Section';
import { StepProgress } from './StepProgress';
import { TimeSlotGrid } from './TimeSlotGrid';
import { VISIT_MONTH } from './steps';
import { VisitAddressRow } from './VisitAddressRow';

type Props = { backTo: string; onConfirm: () => void };

/** Step 2 · Schedule home visit (app: ScheduleVisitScreen). Booking is free — confirming creates the request. */
export function VisitStep({ backTo, onConfirm }: Props) {
  const { draft, patch, isSlotFull } = useBooking();
  const { showInfo } = useSnackbar();

  const header = (
    <>
      <AppHeader title="Schedule home visit" subtitle="Step 2 of 2 · tailor measures you at home" backTo={backTo} />
      <StepProgress step={2} total={2} />
    </>
  );

  const footer = (
    <StickyFooter caption={VISIT_DAYS[draft.dayIndex].label} value={VISIT_SLOTS[draft.slotIndex]}>
      <AppButton onClick={onConfirm}>Confirm Booking</AppButton>
    </StickyFooter>
  );

  return (
    <AppScreen header={header} footer={footer} padding="0 0 16px">
      <Section
        title="Date"
        actionLabel={VISIT_MONTH}
        actionAriaLabel={`Month: ${VISIT_MONTH}`}
        onAction={() => showInfo('Only December slots are open right now')}
        first
      >
        <div role="radiogroup" aria-label="Visit date" style={{ display: 'flex', gap: 8 }}>
          {VISIT_DAYS.map((d, i) => (
            <div key={d.label} style={{ flex: 1, minWidth: 0 }}>
              <DateChip
                weekday={d.weekday}
                day={d.date}
                caption={i === 0 ? 'Today' : (d.label.split(' ').pop() ?? '')}
                label={d.label}
                selected={i === draft.dayIndex}
                onClick={() => patch({ dayIndex: i })}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Time slot" animateIndex={1}>
        <TimeSlotGrid
          slots={VISIT_SLOTS}
          selected={draft.slotIndex}
          isBooked={isSlotFull}
          onSelect={i => patch({ slotIndex: i })}
        />
      </Section>

      <Section title="Delivery speed" padded={false} animateIndex={2}>
        <div role="radiogroup" aria-label="Delivery speed">
          {SPEED_OPTIONS.map(option => (
            <DeliverySpeedOption
              key={option.id}
              option={option}
              selected={option.id === draft.speed}
              onClick={() => patch({ speed: option.id })}
            />
          ))}
        </div>
      </Section>

      <Section padded={false} animateIndex={3}>
        <VisitAddressRow
          address={visitAddress}
          onChange={() => showInfo('Changing the visit address is coming soon')}
        />
      </Section>

      <Section padded={false} animateIndex={4}>
        <InfoBanner
          tone="promo"
          icon="shieldCheck"
          message="Booking is free. Your tailor measures you at the home visit, then shares the final bill — pay only then."
        />
      </Section>
    </AppScreen>
  );
}
