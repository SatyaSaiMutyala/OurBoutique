import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = {
  name: string;
  subtitle?: string;
  /** Photo URL; people added on the web have none → initial. */
  image?: string;
  selected?: boolean;
  onClick?: () => void;
};

/** Selectable person card (avatar · name · subtitle) — "Priya (Me) / Blouse · Main". */
export function ProfileCard({ name, subtitle, image, selected, onClick }: Props) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={!!selected}
      onClick={onClick}
      className="press"
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 10px',
        borderRadius: 14,
        border: `2px solid ${selected ? app.colors.primary : app.colors.border}`,
        background: selected ? app.colors.surfaceSelected : app.colors.surface,
        cursor: 'pointer',
        textAlign: 'left',
        boxSizing: 'border-box',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {image ? (
        <img src={image} alt="" width={38} height={38} style={{ borderRadius: 19, objectFit: 'cover', background: app.colors.tintPink, flexShrink: 0 }} />
      ) : (
        <span
          aria-hidden
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            flexShrink: 0,
            background: app.colors.tintPink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppText as="span" size={16} weight="bold" color="primary">
            {name.charAt(0).toUpperCase()}
          </AppText>
        </span>
      )}
      <span style={{ flex: 1, minWidth: 0 }}>
        <AppText as="span" size={14} weight="bold" lines={1} style={{ display: 'block' }}>
          {name}
        </AppText>
        {subtitle ? (
          <AppText as="span" size={11.5} color="textMuted" lines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </span>
    </button>
  );
}
