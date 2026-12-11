import { Icon } from '../../../../components/common';
import { app } from '../../../theme';
import { extraColors } from './tokens';

/** Full-width dashed "+ Add …" tile (the app's DashedTile). */
export function DashedAddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="press"
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '13px 16px',
        borderRadius: 12,
        border: `1.5px dashed ${extraColors.borderAccent}`,
        background: app.colors.surfaceSelected,
        fontFamily: app.fonts.sans,
        fontSize: 14,
        fontWeight: 700,
        color: app.colors.primary,
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <Icon name="plus" size={17} color={app.colors.primary} strokeWidth={2.2} />
      {label}
    </button>
  );
}
