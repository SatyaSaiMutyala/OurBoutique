import { ADVANCE_PCT } from '../../../../contract';
import { useState } from 'react';
import { useSnackbar } from '../../../../components/feedback';
import { SPEED_OPTIONS, VISIT_DAYS, VISIT_SLOTS } from '../../../../data/booking';
import { VisitAddressDialog } from '../../../../features/booking/components/VisitAddressDialog';
import { useBooking } from '../../../../store';
import { AppHeader, AppScreen, StickyFooter } from '../../../components';
import { BrandStepper, PillButton, TAILOR_STEPS } from '../../../components/brand';
import { app } from '../../../theme';
import { DateChip } from './DateChip';
import { DeliverySpeedOption } from './DeliverySpeedOption';
import { InfoBanner } from './InfoBanner';
import { Section } from './Section';
import { TimeSlotGrid } from './TimeSlotGrid';
import { VISIT_MONTH } from './steps';
import { VisitAddressRow } from './VisitAddressRow';

type Props = { backTo: string; onNext: () => void };

/** Step 3 of the tailoring flow · Book Appointment (home visit). Next: review (coupon + estimate) and confirm — booking is free. */
export function VisitStep({ backTo, onNext }: Props) {
  const { draft, summary, patch, setAddress, isSlotFull } = useBooking();
  const { showInfo } = useSnackbar();
  const [pickingAddress, setPickingAddress] = useState(false);

  const header = <AppHeader title="Book Appointment" subtitle="Step 3 of 3 · tailor measures you at home" backTo={backTo} />;

  const footer = (
    <StickyFooter caption={VISIT_DAYS[draft.dayIndex].label} value={VISIT_SLOTS[draft.slotIndex]}>
      <PillButton fullWidth size="lg" onClick={onNext} style={{ boxSizing: 'border-box' }}>
        Review Booking
      </PillButton>
    </StickyFooter>
  );

  return (
    <AppScreen header={header} footer={footer} padding="0 0 20px">
      <div className="fu" style={{ margin: '2px 20px 12px' }}>
        <BrandStepper steps={TAILOR_STEPS} active={2} />
      </div>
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
          label={summary.address?.label}
          address={summary.visitAddress || 'Add an address for the home visit'}
          onChange={() => setPickingAddress(true)}
        />
      </Section>

      <InfoBanner
        tone="promo"
        icon="shieldCheck"
        className="fu d4"
        style={{ margin: `12px ${app.brand.gutter}px 0` }}
        message={`Booking is free. Your tailor measures you at the home visit and shares the final bill — pay ${ADVANCE_PCT}% then, the rest at delivery.`}
      />
      <VisitAddressDialog
        open={pickingAddress}
        selectedId={summary.address?.id}
        onClose={() => setPickingAddress(false)}
        onSelect={setAddress}
      />
    </AppScreen>
  );
}
