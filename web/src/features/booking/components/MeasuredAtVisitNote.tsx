import { Icon } from '../../../components/common';
import { MEASURED_AT_VISIT_NOTE } from '../../../data/booking';
import { brand, colors } from '../../../theme/tokens';

/** Lavender note on the booking pages: no measurements to enter — the tailor takes them at the visit. */
export function MeasuredAtVisitNote() {
  return (
    <div
      role="note"
      className="fu"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 18px',
        borderRadius: 16,
        background: brand.lavenderCard,
        color: colors.text,
        fontSize: 14.5,
      }}
    >
      <Icon name="ruler" size={22} color={brand.plum} strokeWidth={1.8} />
      <span>
        <b>{MEASURED_AT_VISIT_NOTE}.</b> Nothing to measure now — the tailor measures every person and saves it to your
        account.
      </span>
    </div>
  );
}
