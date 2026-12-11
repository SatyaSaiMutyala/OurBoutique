import { useId } from 'react';
import { Icon } from '../../../../components/common';
import { app } from '../../../theme';
import { srOnly } from './authStyles';

type Props = {
  /** Raw digits. */
  value: string;
  onChange: (digits: string) => void;
  countryCode?: string;
  flag?: string;
  /** Digits required for a valid number (default 10). */
  maxLength?: number;
};

/** "98765 43210" while typing. */
const display = (digits: string) => (digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits);

/**
 * Underlined mobile-number field: flag + code | 98765 43210 ✓ — the app's PhoneNumberField,
 * as a real numeric input (the phone's own keyboard replaces the app's keypad).
 */
export function PhoneNumberField({ value, onChange, countryCode = '+91', flag = '🇮🇳', maxLength = 10 }: Props) {
  const id = useId();
  const valid = value.length === maxLength;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        borderBottom: `2px solid ${app.colors.primary}`,
        paddingBottom: 10,
      }}
    >
      <label htmlFor={id} style={srOnly}>
        Mobile number
      </label>
      <span aria-hidden style={{ fontFamily: app.fonts.sans, fontSize: 20, fontWeight: 600, color: app.colors.text, whiteSpace: 'nowrap' }}>
        {`${flag} ${countryCode}`}
      </span>
      <span aria-hidden style={{ width: 1, height: 26, background: app.colors.border, flexShrink: 0 }} />
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        autoFocus
        placeholder="98765 43210"
        maxLength={maxLength + 1}
        value={display(value)}
        onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, maxLength))}
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 28,
          border: 'none',
          outline: 'none',
          padding: 0,
          background: 'transparent',
          fontFamily: app.fonts.sans,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: 1,
          color: app.colors.text,
          caretColor: app.colors.primary,
        }}
      />
      {valid && (
        <span
          className="pop"
          aria-hidden
          style={{
            width: 22,
            height: 22,
            flex: '0 0 22px',
            borderRadius: 11,
            background: app.colors.success,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="check" size={13} color={app.colors.white} strokeWidth={3} />
        </span>
      )}
    </div>
  );
}
