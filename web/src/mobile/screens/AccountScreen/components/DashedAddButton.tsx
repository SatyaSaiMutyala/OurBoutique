import { Icon } from '../../../../components/common';
import { app } from '../../../theme';

/** Full-width dashed "+ Add …" tile on a soft lavender tint. */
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
        borderRadius: 14,
        border: `1.5px dashed ${app.colors.borderDashed}`,
        background: app.brand.lavenderCard,
        fontFamily: app.fonts.sans,
        fontSize: 14.5,
        fontWeight: 700,
        color: app.brand.plum,
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <Icon name="plus" size={17} color={app.brand.plum} strokeWidth={2.2} />
      {label}
    </button>
  );
}
