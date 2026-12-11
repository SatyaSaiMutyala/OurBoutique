import { AppText } from '../../../components';
import { app } from '../../../theme';
import { orderColors } from '../../TrackOrderScreen/tokens';

type Props = {
  label: string;
  subtitle: string;
  glyph: string;
  tint: string;
  glyphColor: string;
  selected: boolean;
  onSelect: () => void;
};

/** Selectable payment method row: logo tile · name / subtitle · purple radio. */
export function PaymentMethodOption({ label, subtitle, glyph, tint, glyphColor, selected, onSelect }: Props) {
  const accent = orderColors.purple;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${label}, ${subtitle}`}
      onClick={onSelect}
      className="press"
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '12px 16px',
        border: 'none',
        borderTop: `1px solid ${app.colors.border}`,
        background: selected ? orderColors.surfaceSelectedSoft : app.colors.surface,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: app.fonts.sans,
      }}
    >
      <span
        aria-hidden
        style={{
          width: 40,
          height: 40,
          flex: '0 0 40px',
          borderRadius: 12,
          background: tint,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppText as="span" size={13} weight="extrabold" color={glyphColor}>
          {glyph}
        </AppText>
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <AppText as="span" size={15} weight="bold" lines={1} style={{ display: 'block' }}>
          {label}
        </AppText>
        <AppText as="span" size={12} color="textMuted" lines={1} style={{ display: 'block' }}>
          {subtitle}
        </AppText>
      </span>
      <span
        aria-hidden
        style={{
          width: 20,
          height: 20,
          flex: '0 0 20px',
          borderRadius: 10,
          border: `2px solid ${selected ? accent : orderColors.borderMuted}`,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected ? <span style={{ width: 10, height: 10, borderRadius: 5, background: accent }} /> : null}
      </span>
    </button>
  );
}
