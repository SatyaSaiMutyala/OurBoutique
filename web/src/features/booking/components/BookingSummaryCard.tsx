import { ADVANCE_PCT } from '../../../contract';
import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { useBooking } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

const row = { display: 'flex', justifyContent: 'space-between', gap: 12 } as const;

type Props = {
  /** Main call to action ("Continue" / "Confirm booking"). */
  cta: ReactNode;
  /** Small line under the CTA. */
  footnote: ReactNode;
};

/**
 * Right-hand order summary (Book + Review): boutique · item · estimate lines · total ·
 * "Pay now ₹0 · Free booking" · visit · CTA. Sticky from `md` up (handled by the page).
 */
export function BookingSummaryCard({ cta, footnote }: Props) {
  const { summary } = useBooking();
  const { boutique, quote, coupon, cart } = summary;
  const [itemLine, ...extraLines] = quote.customerLines;
  const thumb = summary.referenceImage ?? cart[0]?.service.image ?? boutique.image;

  return (
    <Box
      component="aside"
      aria-label="Booking summary"
      className="fu d2"
      sx={{
        background: colors.white,
        border: `1px solid ${brand.cardBorder}`,
        borderRadius: '18px',
        overflow: 'hidden',
        boxShadow: brand.cardShadow,
      }}
    >
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 18, background: brand.chipTile }}>
        <img src={boutique.image} alt="" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }} />
        <div style={{ minWidth: 0 }}>
          <b style={{ fontSize: 16 }}>{boutique.name}</b>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: colors.textMuted }}>
            <Icon name="star" size={13} color={brand.star} fill={brand.star} strokeWidth={1} />
            {boutique.rating} · {boutique.distanceKm} km · {boutique.area}
          </div>
        </div>
      </div>

      <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14.5 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <img src={thumb} alt="" style={{ width: 54, height: 54, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <b>{itemLine.label}</b>
            <div style={{ fontSize: 12.5, color: colors.textMuted }}>
              {summary.peopleLabel} · {summary.designLabel}
            </div>
          </div>
          <b>{formatINR(itemLine.amount)}</b>
        </div>
        <div style={{ height: 1, background: brand.cardBorder }} />

        {extraLines.map(l => (
          <div key={l.label} style={row}>
            <span style={{ color: colors.textBody }}>{l.label}</span>
            {l.amount === 0 ? <b style={{ color: colors.success }}>Free</b> : <b>{formatINR(l.amount)}</b>}
          </div>
        ))}
        {coupon && quote.discount > 0 && (
          <div style={row}>
            <span style={{ color: colors.textBody }}>Coupon {coupon.code}</span>
            <b style={{ color: colors.success }}>−{formatINR(quote.discount)}</b>
          </div>
        )}
        {quote.rewards > 0 && (
          <div style={row}>
            <span style={{ color: colors.textBody }}>Rewards</span>
            <b style={{ color: colors.success }}>−{formatINR(quote.rewards)}</b>
          </div>
        )}

        <div style={{ ...row, fontSize: 18, paddingTop: 8, borderTop: `1px dashed ${brand.cardBorder}` }}>
          <b>Total</b>
          <b>{formatINR(quote.customerTotal)}</b>
        </div>
        <div
          style={{
            ...row,
            flexWrap: 'wrap',
            padding: '10px 12px',
            borderRadius: 10,
            background: colors.successTint,
            color: colors.success,
            fontWeight: 700,
          }}
        >
          <span>Pay now</span>
          <span>₹0 · Free booking</span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13.5, color: colors.textBody }}>
          <Icon name="wallet" size={18} />
          <span>
            Pay <b style={{ color: colors.text }}>{formatINR(quote.advance)}</b> ({ADVANCE_PCT}%) after the tailor measures you, <b style={{ color: colors.text }}>{formatINR(quote.balance)}</b> at delivery
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13.5, color: colors.textBody }}>
          <Icon name="calendar" size={18} />
          <span>
            Visit: <b style={{ color: colors.text }}>{summary.visitLabel}</b>
          </span>
        </div>

        <div style={{ marginTop: 6 }}>{cta}</div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            fontSize: 12,
            color: colors.textMuted,
            textAlign: 'center',
          }}
        >
          <Icon name="shieldCheck" size={14} color={colors.success} />
          {footnote}
        </div>
      </div>
    </Box>
  );
}
