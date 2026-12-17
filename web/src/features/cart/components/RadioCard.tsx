import type { ReactNode } from 'react';
import { brand, colors } from '../../../theme/tokens';

type Props = {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  /** Accessible name of the radio ("Home: Flat 302, …", "PhonePe UPI"). */
  label: string;
  leading?: ReactNode;
  children: ReactNode;
};

/** Selectable card with a real radio input. Selected = pink tint + plum ring (same as the phone checkout). */
export function RadioCard({ name, value, checked, onSelect, label, leading, children }: Props) {
  return (
    <label
      className="press"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        height: '100%',
        boxSizing: 'border-box',
        padding: '16px 18px',
        borderRadius: 18,
        cursor: 'pointer',
        background: checked ? brand.lavenderCard : colors.white,
        border: `1.5px solid ${checked ? brand.plum : brand.cardBorder}`,
        boxShadow: checked ? brand.cardShadowHover : brand.cardShadow,
        transition: 'border-color .2s ease, background .2s ease, box-shadow .2s ease',
      }}
    >
      {leading}
      <span style={{ flex: 1, minWidth: 0, color: colors.text }}>{children}</span>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        aria-label={label}
        style={{ width: 20, height: 20, margin: 0, flex: '0 0 20px', accentColor: brand.plum, cursor: 'pointer' }}
      />
    </label>
  );
}
