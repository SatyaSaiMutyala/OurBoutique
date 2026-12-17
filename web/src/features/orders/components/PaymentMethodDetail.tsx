import { useId, useState, type CSSProperties } from 'react';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { NET_BANKS, type PaymentMethod } from '../../../data/payments';
import { brand, colors } from '../../../theme/tokens';
import { isValidUpiId } from '../utils/payment';

const label: CSSProperties = { display: 'block', fontSize: 13, fontWeight: 700, color: colors.textBody, marginBottom: 6 };

const field: CSSProperties = {
  height: 44,
  padding: '0 14px',
  borderRadius: 12,
  border: `1.5px solid ${colors.borderStrong}`,
  background: colors.white,
  fontSize: 15,
  color: colors.text,
  minWidth: 0,
};

const linkButton: CSSProperties = {
  background: 'none',
  border: 'none',
  padding: 0,
  color: colors.primary,
  fontWeight: 700,
  fontSize: 13.5,
  cursor: 'pointer',
};

const savedRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, color: colors.textBody };

function UpiDetail({ vpa, onChange }: { vpa: string; onChange: (vpa: string) => void }) {
  const { showError, showSuccess } = useSnackbar();
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(vpa);

  const save = () => {
    if (!isValidUpiId(draft)) {
      showError('Enter a valid UPI ID, e.g. name@bank');
      return;
    }
    onChange(draft.trim());
    setEditing(false);
    showSuccess('UPI ID updated');
  };

  if (!editing) {
    return (
      <div style={savedRow}>
        <Icon name="check" size={16} color={colors.success} strokeWidth={2.6} />
        Request will be sent to <b style={{ color: colors.text }}>{vpa}</b>
        <button
          type="button"
          style={linkButton}
          onClick={() => {
            setDraft(vpa);
            setEditing(true);
          }}
        >
          Change UPI ID
        </button>
      </div>
    );
  }
  return (
    <div>
      <label htmlFor={id} style={label}>
        UPI ID
      </label>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          id={id}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              save();
            }
          }}
          placeholder="name@bank"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          style={{ ...field, flex: '1 1 180px' }}
        />
        <button
          type="button"
          className="press"
          onClick={save}
          style={{ ...field, flex: '0 0 auto', border: 'none', background: brand.plum, color: colors.white, fontWeight: 700, cursor: 'pointer' }}
        >
          Save
        </button>
        <button type="button" style={linkButton} onClick={() => setEditing(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function CardDetail({ card, cvv, onChange }: { card: string; cvv: string; onChange: (cvv: string) => void }) {
  const id = useId();
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ ...savedRow, flex: '1 1 180px', minHeight: 44 }}>
        <Icon name="creditCard" size={18} color={colors.primary} />
        Saved card · <b style={{ color: colors.text }}>{card}</b>
      </div>
      <div>
        <label htmlFor={id} style={label}>
          CVV
        </label>
        <input
          id={id}
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
          maxLength={3}
          value={cvv}
          onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, 3))}
          placeholder="•••"
          style={{ ...field, width: 96, letterSpacing: 3 }}
        />
      </div>
    </div>
  );
}

function NetBankingDetail({ bank, onChange }: { bank: string; onChange: (bank: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} style={label}>
        Your bank
      </label>
      <select
        id={id}
        value={bank}
        required
        onChange={e => onChange(e.target.value)}
        style={{ ...field, width: '100%', maxWidth: 360, cursor: 'pointer', fontFamily: 'inherit' }}
      >
        <option value="" disabled>
          Select your bank
        </option>
        {NET_BANKS.map(b => (
          <option key={b} value={b}>
            {b}
          </option>
        ))}
      </select>
    </div>
  );
}

type Props = {
  method: PaymentMethod;
  vpa: string;
  onVpaChange: (vpa: string) => void;
  cvv: string;
  onCvvChange: (cvv: string) => void;
  bank: string;
  onBankChange: (bank: string) => void;
};

/** Fields for the selected method: UPI ID (changeable), card CVV, or the net-banking bank. */
export function PaymentMethodDetail({ method, vpa, onVpaChange, cvv, onCvvChange, bank, onBankChange }: Props) {
  switch (method.kind) {
    case 'upi':
      return <UpiDetail key={method.id} vpa={vpa} onChange={onVpaChange} />;
    case 'card':
      return <CardDetail card={method.sub} cvv={cvv} onChange={onCvvChange} />;
    case 'netbanking':
      return <NetBankingDetail bank={bank} onChange={onBankChange} />;
  }
}
