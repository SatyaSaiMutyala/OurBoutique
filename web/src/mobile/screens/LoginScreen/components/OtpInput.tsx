import { useId, useState } from 'react';
import { app } from '../../../theme';
import { srOnly } from './authStyles';

type Props = {
  value: string;
  onChange: (digits: string) => void;
  /** Number of boxes (default 4). */
  length?: number;
};

/**
 * Row of OTP digit boxes (the app's OtpInput) driven by one real one-time-code input laid over
 * the boxes, so SMS autofill and the phone's numeric keyboard work.
 * Active box = plum border, filled = pink tint, empty = soft lavender.
 */
export function OtpInput({ value, onChange, length = 4 }: Props) {
  const id = useId();
  const [focused, setFocused] = useState(true);
  return (
    <div style={{ position: 'relative' }}>
      <label htmlFor={id} style={srOnly}>
        {`${length}-digit one-time password`}
      </label>
      <div aria-hidden style={{ display: 'flex', gap: 12 }}>
        {Array.from({ length }, (_, i) => {
          const digit = value[i] ?? '';
          const active = focused && i === Math.min(value.length, length - 1) && value.length < length;
          return (
            <span
              key={i}
              style={{
                flex: 1,
                height: 60,
                borderRadius: 16,
                border: `${active ? 2 : 1.5}px solid ${active ? app.brand.plum : digit ? app.colors.borderAccent : app.brand.cardBorder}`,
                background: digit ? app.brand.pinkCard : active ? '#fff' : app.brand.lavenderCard,
                boxShadow: active ? `0 0 0 4px ${app.brand.chipTile}` : 'none',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: app.fonts.sans,
                fontSize: 26,
                fontWeight: 700,
                color: app.brand.plum,
              }}
            >
              {digit}
            </span>
          );
        })}
      </div>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        autoFocus
        maxLength={length}
        value={value}
        onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          border: 'none',
          padding: 0,
          fontSize: 16,
          cursor: 'text',
        }}
      />
    </div>
  );
}
