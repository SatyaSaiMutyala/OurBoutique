import { useState, type FormEvent } from 'react';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { useBooking } from '../../../../store';
import { formatINR } from '../../../../utils/format';
import { AppButton, AppText } from '../../../components';
import { app } from '../../../theme';
import { Section } from '../../BookScreen/components/Section';
import { bookingColors } from '../../BookScreen/components/tokens';

/** Coupon code + Apply; once applied shows the saving (or that it no longer applies) + Remove. */
export function CouponSection({ animateIndex }: { animateIndex: number }) {
  const { draft, summary, applyCoupon, removeCoupon } = useBooking();
  const { showError, showSuccess } = useSnackbar();
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);
  const { coupon, quote } = summary;
  const saving = quote.discount > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const error = applyCoupon(code);
    if (error) return showError(error);
    showSuccess(`${code.trim().toUpperCase()} applied`);
    setCode('');
  };

  const remove = () => {
    removeCoupon();
    showSuccess('Coupon removed');
  };

  return (
    <Section title="Coupon" animateIndex={animateIndex}>
      {draft.couponCode ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 14px',
            borderRadius: 12,
            border: `1.5px dashed ${saving ? app.colors.success : bookingColors.borderDashed}`,
            background: saving ? bookingColors.promoTint : app.colors.surfaceSelected,
          }}
        >
          <Icon name={saving ? 'check' : 'info'} size={20} color={saving ? app.colors.success : app.colors.warning} strokeWidth={2.4} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <AppText size={14.5} weight="bold" letterSpacing={1}>
              {draft.couponCode}
            </AppText>
            <AppText size={12.5} weight="semibold" color={saving ? 'success' : 'warning'}>
              {saving ? `You save ${formatINR(quote.discount)}${coupon ? ` · ${coupon.description}` : ''}` : 'Not applicable to this order'}
            </AppText>
          </div>
          <button
            type="button"
            onClick={remove}
            aria-label={`Remove coupon ${draft.couponCode}`}
            className="press"
            style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer', flexShrink: 0 }}
          >
            <AppText as="span" size={13} weight="bold" color="primary">
              Remove
            </AppText>
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate style={{ display: 'flex', gap: 10 }}>
          <input
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Enter code (e.g. FIRST100)"
            aria-label="Coupon code"
            autoComplete="off"
            autoCapitalize="characters"
            enterKeyHint="go"
            maxLength={20}
            style={{
              flex: 1,
              minWidth: 0,
              height: 44,
              boxSizing: 'border-box',
              padding: '0 12px',
              borderRadius: 10,
              border: `1px solid ${focused ? app.colors.accent : app.colors.border}`,
              outline: 'none',
              background: app.colors.white,
              fontFamily: app.fonts.sans,
              fontSize: 15,
              fontWeight: 500,
              letterSpacing: 0.5,
              color: app.colors.text,
            }}
          />
          <AppButton type="submit" variant="outline" size="md" fullWidth={false}>
            Apply
          </AppButton>
        </form>
      )}
    </Section>
  );
}
