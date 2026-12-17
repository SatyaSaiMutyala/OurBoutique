import { useState } from 'react';
import { Icon } from '../../../../components/common';
import { app } from '../../../theme';

type Props = {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  /** Accessible name of the search box. */
  label: string;
  onOpenFilters: () => void;
  /** Ticked filters (badge on the pill). */
  activeCount?: number;
  className?: string;
};

/** Design 02: rounded search field (🔍 "Search by location or tailor name…") + outline "Filters" pill. */
export function SearchFilterBar({ value, onChange, placeholder, label, onOpenFilters, activeCount = 0, className }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <div className={className} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <label
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          height: 44,
          padding: '0 14px',
          boxSizing: 'border-box',
          borderRadius: 999,
          border: `1.3px solid ${focused ? app.brand.magenta : '#E2DAE6'}`,
          background: '#fff',
          transition: 'border-color .2s ease',
        }}
      >
        <Icon name="search" size={21} color={app.brand.text} strokeWidth={1.9} />
        <input
          type="search"
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          aria-label={label}
          enterKeyHint="search"
          autoCorrect="off"
          style={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            padding: 0,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontFamily: app.fonts.sans,
            fontSize: 14,
            color: app.brand.text,
            caretColor: app.brand.magenta,
          }}
        />
      </label>
      <button
        type="button"
        onClick={onOpenFilters}
        aria-haspopup="dialog"
        aria-label={activeCount ? `Filters, ${activeCount} applied` : 'Filters'}
        className="press"
        style={{
          position: 'relative',
          flex: '0 0 auto',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          height: 44,
          padding: '0 15px',
          boxSizing: 'border-box',
          borderRadius: 999,
          border: '1.3px solid #E7B9D6',
          background: '#fff',
          color: app.brand.plum,
          fontFamily: app.fonts.sans,
          fontSize: 15,
          fontWeight: 700,
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <Icon name="filter" size={18} color={app.brand.plum} strokeWidth={2} />
        Filters
        {activeCount > 0 ? (
          <span
            aria-hidden
            style={{
              position: 'absolute',
              top: -5,
              right: -3,
              minWidth: 18,
              height: 18,
              padding: '0 5px',
              boxSizing: 'border-box',
              borderRadius: 9,
              background: app.brand.badge,
              color: '#fff',
              fontSize: 11,
              lineHeight: '18px',
              textAlign: 'center',
              border: '1.5px solid #fff',
            }}
          >
            {activeCount}
          </span>
        ) : null}
      </button>
    </div>
  );
}
