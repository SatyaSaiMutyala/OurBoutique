import { useState, type FormEvent } from 'react';
import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { PAYMENT_NOTE, UPI_PATTERN } from '../../../data/account';
import type { SavedPaymentMethod } from '../../../data/user';
import { brand, colors } from '../../../theme/tokens';
import { newId } from './accountUtils';
import { Panel } from './Panel';

type Props = { methods: SavedPaymentMethod[]; onChange: (next: SavedPaymentMethod[]) => void };

/** Logo tile: short mark on the brand tint (PhonePe "Pe", Google Pay "G", card "▭"). */
function MethodLogo({ method }: { method: SavedPaymentMethod }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: 46,
        height: 46,
        borderRadius: 12,
        background: method.tint,
        color: method.tone,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: method.short.length > 2 ? 12 : 17,
        flexShrink: 0,
      }}
    >
      {method.short}
    </span>
  );
}

/** /account/payment methods — saved UPI/cards, Remove, inline "Add UPI ID". Payment happens only after measurements. */
export function PaymentMethodsSection({ methods, onChange }: Props) {
  const { showError, showSuccess } = useSnackbar();
  const [adding, setAdding] = useState(false);
  const [upi, setUpi] = useState('');

  const remove = (m: SavedPaymentMethod) => {
    onChange(methods.filter(x => x.id !== m.id));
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
    onChange([...methods, { id: newId('upi'), label: 'UPI ID', sub: id, short: 'UPI', tint: colors.tintPink, tone: colors.primary }]);
    showSuccess(`${id} saved`);
    setUpi('');
    setAdding(false);
  };

  return (
    <Panel title="Payment methods" className="fu d1">
      <Box
        sx={{
          display: 'flex',
          gap: 1.25,
          alignItems: 'flex-start',
          mx: { xs: 2, sm: 2.75 },
          mt: 2.25,
          p: '12px 14px',
          borderRadius: '14px',
          background: colors.successTint,
          color: colors.success,
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        <Icon name="shieldCheck" size={19} color={colors.success} />
        {PAYMENT_NOTE}
      </Box>
      <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0 }}>
        {methods.map((m, i) => (
          <Box
            component="li"
            key={m.id}
            className={`fu d${Math.min(i + 1, 9)}`}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.75, px: { xs: 2, sm: 2.75 }, py: 2, borderBottom: `1px solid ${brand.divider}` }}
          >
            <MethodLogo method={m} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 15.5 }}>{m.label}</b>
              <div style={{ fontSize: 13, color: colors.textMuted, overflowWrap: 'anywhere' }}>{m.sub}</div>
            </div>
            <button
              type="button"
              onClick={() => remove(m)}
              aria-label={`Remove ${m.label} ${m.sub}`}
              style={{ border: 'none', background: 'transparent', padding: 0, fontSize: 14, fontWeight: 700, color: colors.textMuted, cursor: 'pointer' }}
            >
              Remove
            </button>
          </Box>
        ))}
        {methods.length === 0 && (
          <li style={{ padding: '18px 22px', fontSize: 14, color: colors.textMuted }}>No saved payment methods yet.</li>
        )}
      </ul>
      <Box sx={{ px: { xs: 2, sm: 2.75 }, py: 2.25 }}>
        {adding ? (
          <Box component="form" onSubmit={add} noValidate className="fade" sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
            <Box
              component="label"
              sx={{
                flex: '1 1 220px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                px: 1.75,
                py: 1,
                borderRadius: '12px',
                border: `1.5px solid ${colors.borderStrong}`,
                background: colors.white,
              }}
            >
              <span style={{ fontSize: 12, color: colors.textMuted, fontWeight: 600 }}>UPI ID</span>
              <input
                value={upi}
                onChange={e => setUpi(e.target.value)}
                placeholder="name@okaxis"
                autoFocus
                autoComplete="off"
                inputMode="email"
                style={{ border: 'none', fontSize: 15, fontWeight: 700, color: colors.text, background: 'transparent', padding: 0, minWidth: 0 }}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flex: { xs: '1 1 100%', sm: '0 0 auto' } }}>
              <Button type="submit" size="sm" style={{ flex: 1 }}>
                Verify &amp; save
              </Button>
              <Button variant="outline" size="sm" onClick={() => setAdding(false)} style={{ flex: 1 }}>
                Cancel
              </Button>
            </Box>
          </Box>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="press"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 16px',
              borderRadius: 999,
              border: `1.5px dashed ${brand.magenta}`,
              background: brand.lavenderCard,
              color: brand.magenta,
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Icon name="plus" size={16} />
            Add UPI ID
          </button>
        )}
      </Box>
    </Panel>
  );
}
