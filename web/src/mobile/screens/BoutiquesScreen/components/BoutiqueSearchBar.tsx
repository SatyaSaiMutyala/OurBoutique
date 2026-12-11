import { Icon } from '../../../../components/common';
import { app } from '../../../theme';

type Props = {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
};

/** White search field sitting inside the gradient header. */
export function BoutiqueSearchBar({ value, onChange, placeholder = 'Search boutiques or styles' }: Props) {
  return (
    <div style={{ padding: '0 16px 14px' }}>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          height: 44,
          padding: '0 14px',
          borderRadius: 12,
          background: app.colors.surface,
        }}
      >
        <Icon name="search" size={18} color={app.colors.primary} strokeWidth={2} />
        <input
          type="search"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search boutiques"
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
            color: app.colors.text,
            caretColor: app.colors.accent,
          }}
        />
      </label>
    </div>
  );
}
