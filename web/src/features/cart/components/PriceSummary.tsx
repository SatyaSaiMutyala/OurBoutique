import { useId, type ReactNode } from 'react';
import { Icon } from '../../../components/common';
import { inr } from '../../../components/brand';
import { brand, colors } from '../../../theme/tokens';
import { lavenderCard, plural, serifHeading } from '../shopUi';

type Props = {
  mrpTotal: number;
  total: number;
  /** Pieces ("Total MRP (2 items)"). */
  count: number;
  title?: string;
  totalLabel?: string;
  /** CTA / notes under the bill. */
  children?: ReactNode;
};

const Row = ({ label, value, tone, strong }: { label: string; value: ReactNode; tone?: string; strong?: boolean }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, fontSize: strong ? 18 : 15.5 }}>
    <dt style={{ margin: 0, color: strong ? colors.text : colors.textMuted, fontWeight: strong ? 700 : 400 }}>{label}</dt>
    <dd style={{ margin: 0, color: tone ?? colors.text, fontWeight: strong ? 700 : 600 }}>{value}</dd>
  </div>
);

/** Desktop bill card of the shop (bag, checkout, order): MRP · discount · free delivery · total. No platform fee. */
export function PriceSummary({ mrpTotal, total, count, title = 'Price details', totalLabel = 'Total amount', children }: Props) {
  const id = useId();
  const discount = mrpTotal - total;
  return (
    <section aria-labelledby={id} style={{ ...lavenderCard, padding: '22px 24px' }}>
      <h2 id={id} style={{ ...serifHeading(21), marginBottom: 16 }}>
        {title}
      </h2>
      <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Row label={`Total MRP (${plural(count, 'item')})`} value={inr(mrpTotal)} />
        {discount > 0 && <Row label="Discount on MRP" value={`− ${inr(discount)}`} tone={colors.success} />}
        <Row label="Delivery" value="Free" tone={colors.success} />
        <div aria-hidden style={{ borderTop: `1px dashed ${colors.borderStrong}`, margin: '2px 0' }} />
        <Row label={totalLabel} value={inr(total)} strong />
      </dl>
      {children && <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>}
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
        padding: '12px 16px',
        borderRadius: 14,
        background: colors.successTint,
        color: colors.success,
        fontSize: 15,
        fontWeight: 600,
      }}
    >
      <Icon name="tag" size={19} color={colors.success} strokeWidth={2} />
      {past ? `You saved ${inr(savings)} on this order` : `You save ${inr(savings)} on this order`}
    </p>
  );
}

/** "Free delivery in 3–5 days · no platform fee" peach strip. */
export function DeliveryStrip({ children }: { children: ReactNode }) {
  return (
    <p
      style={{
        margin: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '12px 18px',
        borderRadius: 16,
        background: brand.heroPeach,
        fontSize: 15,
        color: colors.text,
      }}
    >
      <Icon name="truck" size={20} color={brand.plum} strokeWidth={1.9} />
      {children}
    </p>
  );
}
