import { useId, type ReactNode } from 'react';
import { Icon } from '../../../../components/common';
import { inr } from '../../../components/brand';
import { app } from '../../../theme';

type Props = {
  mrpTotal: number;
  total: number;
  /** Number of pieces ("Total MRP (2 items)"). */
  count: number;
  title?: string;
  totalLabel?: string;
};

const Row = ({ label, value, tone, strong }: { label: string; value: ReactNode; tone?: string; strong?: boolean }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 12,
      fontFamily: app.fonts.sans,
      fontSize: strong ? 16 : 14.5,
      fontWeight: strong ? 700 : 400,
      color: app.brand.text,
    }}
  >
    <dt style={{ margin: 0, color: strong ? app.brand.text : app.brand.textMuted }}>{label}</dt>
    <dd style={{ margin: 0, color: tone ?? app.brand.text, fontWeight: strong ? 700 : 500 }}>{value}</dd>
  </div>
);

/** Bill card of the shop (bag, checkout, order): MRP · discount · free delivery · total. No platform fee. */
export function PriceDetails({ mrpTotal, total, count, title = 'Price details', totalLabel = 'Total amount' }: Props) {
  const id = useId();
  const discount = mrpTotal - total;
  return (
    <section
      aria-labelledby={id}
      style={{
        background: app.brand.lavenderCard,
        border: `1px solid ${app.brand.cardBorder}`,
        borderRadius: 16,
        boxShadow: app.brand.cardShadow,
        padding: '14px 16px',
      }}
    >
      <h2 id={id} style={{ margin: '0 0 12px', fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 18, color: app.brand.heading }}>
        {title}
      </h2>
      <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Row label={`Total MRP (${count} item${count === 1 ? '' : 's'})`} value={inr(mrpTotal)} />
        {discount > 0 && <Row label="Discount on MRP" value={`− ${inr(discount)}`} tone={app.colors.success} />}
        <Row label="Delivery" value="Free" tone={app.colors.success} />
        <div aria-hidden style={{ borderTop: `1px dashed ${app.colors.borderStrong}`, margin: '2px 0' }} />
        <Row label={totalLabel} value={inr(total)} strong />
      </dl>
    </section>
  );
}

/** Green "You save ₹X on this order" strip. */
export function SavingsBanner({ savings, past }: { savings: number; past?: boolean }) {
  if (savings <= 0) return null;
  return (
    <p
      style={{
        margin: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 14px',
        borderRadius: 12,
        background: app.colors.successTint,
        color: app.colors.promoText,
        fontFamily: app.fonts.sans,
        fontSize: 14,
        fontWeight: 600,
      }}
    >
      <Icon name="tag" size={18} color={app.colors.success} strokeWidth={2} />
      {past ? `You saved ${inr(savings)} on this order` : `You save ${inr(savings)} on this order`}
    </p>
  );
}
