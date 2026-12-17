import { useId, useState, type FormEvent } from 'react';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { newId } from '../../../../features/account/components/accountUtils';
import { PAYMENT_NOTE, UPI_PATTERN } from '../../../../data/account';
import type { SavedPaymentMethod } from '../../../../data/user';
import { useSavedPayments } from '../../../../store';
import { AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { AppSection } from './AppSection';
import { DashedAddButton } from './DashedAddButton';
import { SectionScreen } from './SectionScreen';
import { SmallButton } from './SmallButton';

/** Logo tile: short mark on the brand tint (PhonePe "Pe", Google Pay "G", card "▭"). */
function MethodLogo({ method }: { method: SavedPaymentMethod }) {
  return (
    <span
      aria-hidden
      style={{
        width: 42,
        height: 42,
        flex: '0 0 42px',
        borderRadius: 12,
        background: method.tint,
        color: method.tone,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: app.fonts.sans,
        fontWeight: 800,
        fontSize: method.short.length > 2 ? 12 : 17,
      }}
    >
      {method.short}
    </span>
  );
}

/** /account/payments — saved UPI / cards, Remove, inline "Add UPI ID". Payment happens only after measurements. */
export function PaymentsPage() {
  const { showError, showSuccess } = useSnackbar();
  const inputId = useId();
  const { methods, setMethods } = useSavedPayments();
  const [adding, setAdding] = useState(false);
  const [upi, setUpi] = useState('');

  const remove = (m: SavedPaymentMethod) => {
    setMethods(methods.filter(x => x.id !== m.id));
    showSuccess(`${m.label} removed`);
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const id = upi.trim().toLowerCase();
    if (!UPI_PATTERN.test(id)) {
      showError('Enter a valid UPI ID, e.g. name@okaxis');
      return;
    }
    if (methods.some(m => m.sub.toLowerCase() === id)) {
      showError(`${id} is already saved`);
      return;
    }
    setMethods([...methods, { id: newId('upi'), label: 'UPI ID', sub: id, short: 'UPI', tint: app.colors.tintPink, tone: app.colors.primary }]);
    showSuccess(`${id} saved`);
    setUpi('');
    setAdding(false);
  };

  return (
    <SectionScreen title="Payment methods" subtitle="Used when you pay the final bill">
      <div
        className="fu d1"
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
          margin: `4px ${app.brand.gutter}px 0`,
          padding: '12px 14px',
          borderRadius: 14,
          background: app.colors.successTint,
        }}
      >
        <Icon name="shieldCheck" size={18} color={app.colors.success} />
        <AppText size={13} weight="semibold" color="success">
          {PAYMENT_NOTE}
        </AppText>
      </div>
      <AppSection title="Saved methods" padded={false} animateIndex={2}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {methods.map((m, i) => (
            <li
              key={m.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 14px',
                borderTop: i > 0 ? `1px solid ${app.brand.divider}` : undefined,
              }}
            >
              <MethodLogo method={m} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <AppText size={15} weight="semibold" lines={1}>
                  {m.label}
                </AppText>
                <AppText size={12.5} color="textMuted" lines={1}>
                  {m.sub}
                </AppText>
              </div>
              <SmallButton variant="muted" onClick={() => remove(m)} ariaLabel={`Remove ${m.label} ${m.sub}`}>
                Remove
              </SmallButton>
            </li>
          ))}
          {methods.length === 0 && (
            <li style={{ padding: '12px 16px 16px' }}>
              <AppText size={13} color="textMuted">
                No saved payment methods yet.
              </AppText>
            </li>
          )}
        </ul>
      </AppSection>
      <AppSection card={!!adding} animateIndex={3}>
        {adding ? (
          <form onSubmit={add} noValidate className="fade" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                padding: '8px 16px',
                borderRadius: 14,
                border: `1.5px solid ${app.brand.cardBorder}`,
                background: app.brand.lavenderCard,
              }}
            >
              <label htmlFor={inputId} style={{ fontFamily: app.fonts.sans, fontSize: 12, fontWeight: 600, color: app.colors.textMuted }}>
                UPI ID
              </label>
              <input
                id={inputId}
                value={upi}
                onChange={e => setUpi(e.target.value)}
                placeholder="name@okaxis"
                autoFocus
                autoComplete="off"
                autoCapitalize="none"
                inputMode="email"
                style={{
                  border: 'none',
                  outline: 'none',
                  padding: 0,
                  minWidth: 0,
                  background: 'transparent',
                  fontFamily: app.fonts.sans,
                  fontSize: 16,
                  fontWeight: 700,
                  color: app.brand.text,
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <PillButton variant="outline" icon={null} onClick={() => setAdding(false)} style={{ flex: 1 }}>
                Cancel
              </PillButton>
              <PillButton type="submit" icon="check" style={{ flex: 1 }}>
                Verify &amp; save
              </PillButton>
            </div>
          </form>
        ) : (
          <DashedAddButton label="Add UPI ID" onClick={() => setAdding(true)} />
        )}
      </AppSection>
    </SectionScreen>
  );
}
