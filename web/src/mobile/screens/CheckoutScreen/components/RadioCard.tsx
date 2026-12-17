import type { ReactNode } from 'react';
import { app } from '../../../theme';

type Props = {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  /** Accessible name of the radio ("Home", "PhonePe UPI"). */
  label: string;
  /** Leading tile (icon / logo). */
  leading?: ReactNode;
  children: ReactNode;
};

/** Selectable card with a real radio input (address / payment method). Selected = pink tint + plum ring. */
export function RadioCard({ name, value, checked, onSelect, label, leading, children }: Props) {
  return (
    <label
      className="press"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 14px',
        borderRadius: 16,
        cursor: 'pointer',
        background: checked ? app.colors.surfaceSelected : '#fff',
        border: `1.5px solid ${checked ? app.brand.plum : app.brand.cardBorder}`,
        boxShadow: checked ? '0 4px 14px rgba(110,10,94,0.10)' : app.brand.cardShadow,
        transition: 'border-color .2s ease, background .2s ease',
      }}
    >
      {leading}
      <span style={{ flex: 1, minWidth: 0, fontFamily: app.fonts.sans, color: app.brand.text }}>{children}</span>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        aria-label={label}
        style={{ width: 20, height: 20, margin: 0, flex: '0 0 20px', accentColor: app.brand.plum, cursor: 'pointer' }}
      />
    </label>
  );
}
