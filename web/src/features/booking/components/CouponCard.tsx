import { useState, type FormEvent } from 'react';
import { Box } from '@mui/material';
import { Button, Card, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { useBooking } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

const removeLinkStyle = {
  background: 'none',
  border: 'none',
  padding: 0,
  color: colors.primary,
  fontWeight: 700,
  fontSize: 14,
  cursor: 'pointer',
  flexShrink: 0,
} as const;

/** Coupon: code input + Apply; once applied shows the saving (or that it no longer applies) + Remove. */
export function CouponCard() {
  const { draft, summary, applyCoupon, removeCoupon } = useBooking();
  const { showError, showSuccess } = useSnackbar();
  const [code, setCode] = useState('');
  const { coupon, quote } = summary;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const error = await applyCoupon(code);
    if (error) return showError(error);
    showSuccess(`${code.trim().toUpperCase()} applied`);
    setCode('');
  };

  const remove = () => {
    removeCoupon();
    showSuccess('Coupon removed');
  };

  return (
    <Card component="section" aria-labelledby="coupon-title" className="fu d2" sx={{ p: { xs: '18px 16px', sm: '18px 22px' } }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Icon name="tag" size={20} />
        <b id="coupon-title" style={{ fontSize: 18 }}>
          Coupon
        </b>
      </div>

      {draft.couponCode ? (
        <div
          style={{
            marginTop: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 14px',
            borderRadius: 14,
            border: `1.5px dashed ${quote.discount > 0 ? colors.success : colors.borderAccent}`,
            background: quote.discount > 0 ? colors.successTint : colors.tintSoft,
          }}
        >
          <Icon
            name={quote.discount > 0 ? 'check' : 'info'}
            size={20}
            color={quote.discount > 0 ? colors.success : colors.amberText}
            strokeWidth={2.4}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ letterSpacing: 1 }}>{draft.couponCode}</b>
            <div style={{ fontSize: 13, color: quote.discount > 0 ? colors.success : colors.amberText, fontWeight: 600 }}>
              {quote.discount > 0
                ? `You save ${formatINR(quote.discount)}${coupon ? ` · ${coupon.description}` : ''}`
                : 'Not applicable to this order'}
            </div>
          </div>
          <button type="button" onClick={remove} style={removeLinkStyle}>
            Remove
          </button>
        </div>
      ) : (
        <Box component="form" onSubmit={submit} noValidate sx={{ mt: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="Enter coupon code (e.g. FIRST100)"
            aria-label="Coupon code"
            autoComplete="off"
            maxLength={20}
            style={{
              flex: '1 1 200px',
              minWidth: 0,
              height: 48,
              padding: '0 14px',
              borderRadius: 12,
              border: `1px solid ${brand.cardBorder}`,
              fontSize: 15,
              color: colors.text,
              letterSpacing: 0.5,
            }}
          />
          <Button type="submit" variant="outline" size="sm" style={{ height: 48 }}>
            Apply
          </Button>
        </Box>
      )}
    </Card>
  );
}
