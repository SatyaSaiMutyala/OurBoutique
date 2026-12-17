import { useBooking } from '../../../../store';
import { formatINR } from '../../../../utils/format';
import { app } from '../../../theme';
import { KeyValueRow } from '../../BookingConfirmedScreen/components/KeyValueRow';
import { Section } from '../../BookScreen/components/Section';

/** Estimate (contract quote): items, home visit, fastrack, coupon → estimated total; ₹0 due now. */
export function BillSection({ animateIndex }: { animateIndex: number }) {
  const { summary } = useBooking();
  const { quote, coupon } = summary;
  return (
    <Section title="Estimated bill" animateIndex={animateIndex}>
      {quote.customerLines.map(line => (
        <KeyValueRow
          key={line.label}
          label={line.label}
          value={line.amount === 0 ? 'Free' : formatINR(line.amount)}
          valueColor={line.amount === 0 ? 'success' : 'text'}
        />
      ))}
      {quote.discount > 0 ? (
        <KeyValueRow label={`Coupon ${coupon?.code ?? ''}`.trim()} value={`-${formatINR(quote.discount)}`} valueColor="success" />
      ) : null}
      <div style={{ height: 1, background: app.brand.cardBorder, margin: '6px 0' }} />
      <KeyValueRow label="Estimated total" value={formatINR(quote.customerTotal)} valueWeight="bold" size={16} />
      <KeyValueRow label="Pay now" value="₹0 · Free booking" valueColor="success" valueWeight="bold" />
    </Section>
  );
}
