import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = {
  label: string;
  subtitle: string;
  glyph: string;
  tint: string;
  glyphColor: string;
  selected: boolean;
  onSelect: () => void;
};

/** Selectable payment method card: logo tile · name / subtitle · plum radio. Selected = magenta border on lavender. */
export function PaymentMethodOption({ label, subtitle, glyph, tint, glyphColor, selected, onSelect }: Props) {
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
        padding: '12px 14px',
        borderRadius: 14,
        border: `${selected ? 1.5 : 1}px solid ${selected ? app.brand.magenta : app.brand.cardBorder}`,
        background: selected ? app.brand.lavenderCard : app.colors.white,
        boxShadow: selected ? app.brand.cardShadow : 'none',
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: app.fonts.sans,
        transition: 'border-color .15s ease, background .15s ease',
      }}
    >
      <span
        aria-hidden
        style={{
          width: 42,
          height: 42,
          flex: '0 0 42px',
          borderRadius: 12,
          background: tint,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppText as="span" size={14} weight="extrabold" color={glyphColor}>
          {glyph}
        </AppText>
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <AppText as="span" size={15} weight="semibold" color={app.brand.text} lines={1} style={{ display: 'block' }}>
          {label}
        </AppText>
        <AppText as="span" size={12.5} color={app.brand.textMuted} lines={1} style={{ display: 'block' }}>
          {subtitle}
        </AppText>
      </span>
      <span
        aria-hidden
        style={{
          width: 22,
          height: 22,
          flex: '0 0 22px',
          borderRadius: 11,
          border: `2px solid ${selected ? app.brand.plum : app.brand.stepIdle}`,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected ? <span className="pop" style={{ width: 11, height: 11, borderRadius: 6, background: app.brand.plum }} /> : null}
      </span>
    </button>
  );
}
