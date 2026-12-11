import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = { label: string; /** SVG path in a 34 × 30 viewBox. */ path: string; selected?: boolean; onClick?: () => void };

/** Selectable card with a line-drawn neck / sleeve glyph and caption. */
export function StyleOptionCard({ label, path, selected, onClick }: Props) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={!!selected}
      aria-label={label}
      onClick={onClick}
      className="press"
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        padding: '10px 2px',
        borderRadius: 12,
        border: `2px solid ${selected ? app.colors.primary : app.colors.border}`,
        background: selected ? app.colors.surfaceSelected : app.colors.surface,
        cursor: 'pointer',
        boxSizing: 'border-box',
        minWidth: 0,
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <svg width={34} height={30} viewBox="0 0 34 30" fill="none" aria-hidden>
        <path d={path} stroke={app.colors.primary} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      </svg>
      <AppText as="span" size={11.5} weight="semibold" lines={1} style={{ maxWidth: '100%' }}>
        {label}
      </AppText>
    </button>
  );
}
