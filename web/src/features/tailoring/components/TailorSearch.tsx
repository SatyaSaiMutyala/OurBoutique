import { useState } from 'react';
import { Icon } from '../../../components/common';
import { brand, colors } from '../../../theme/tokens';

/** Design 02 search field at desktop scale: 🔍 "Search by location or tailor name…". */
export function TailorSearch({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <label
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        height: 54,
        padding: '0 20px',
        boxSizing: 'border-box',
        borderRadius: 999,
        border: `1.5px solid ${focused ? brand.magenta : '#E2DAE6'}`,
        background: '#fff',
        boxShadow: focused ? `0 0 0 4px ${brand.tagBg}` : brand.cardShadow,
        transition: 'border-color .2s ease, box-shadow .2s ease',
      }}
    >
      <Icon name="search" size={22} color={colors.text} strokeWidth={1.9} />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search by location or tailor name..."
        aria-label="Search tailors"
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          padding: 0,
          border: 'none',
          outline: 'none',
          background: 'transparent',
          fontFamily: 'inherit',
          fontSize: 16,
          color: colors.text,
          caretColor: brand.magenta,
        }}
      />
    </label>
  );
}
