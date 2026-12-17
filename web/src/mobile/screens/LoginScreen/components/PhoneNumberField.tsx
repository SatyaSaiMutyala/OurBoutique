import { useId, useState } from 'react';
import { Icon } from '../../../../components/common';
import { app } from '../../../theme';
import { fieldLabel } from './authStyles';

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

/** Rounded mobile-number field: flag + code | 98765 43210 ✓, a real numeric tel input. */
export function PhoneNumberField({ value, onChange, countryCode = '+91', flag = '🇮🇳', maxLength = 10 }: Props) {
  const id = useId();
  const [focused, setFocused] = useState(true);
  const valid = value.length === maxLength;
  return (
    <div>
      <label htmlFor={id} style={fieldLabel}>
        Mobile number
      </label>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          height: 56,
          padding: '0 16px',
          borderRadius: 16,
          border: `1.5px solid ${focused ? app.brand.plum : app.brand.cardBorder}`,
          background: focused ? '#fff' : app.brand.lavenderCard,
          boxShadow: focused ? `0 0 0 4px ${app.brand.chipTile}` : 'none',
          transition: 'border-color .2s ease, box-shadow .2s ease',
        }}
      >
        <span aria-hidden style={{ fontFamily: app.fonts.sans, fontSize: 17, fontWeight: 600, color: app.brand.text, whiteSpace: 'nowrap' }}>
          {`${flag} ${countryCode}`}
        </span>
        <span aria-hidden style={{ width: 1, height: 24, background: app.brand.cardBorder, flexShrink: 0 }} />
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
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            border: 'none',
            outline: 'none',
            padding: 0,
            background: 'transparent',
            fontFamily: app.fonts.sans,
            fontSize: 19,
            fontWeight: 600,
            letterSpacing: 0.8,
            color: app.brand.text,
            caretColor: app.brand.plum,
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
            <Icon name="check" size={13} color="#fff" strokeWidth={3} />
          </span>
        )}
      </div>
    </div>
  );
}
