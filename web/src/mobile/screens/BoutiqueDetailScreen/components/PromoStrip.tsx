import { Icon } from '../../../../components/common';
import { app } from '../../../theme';

type Props = { message: string; saved: boolean; onSave: () => void; ariaLabel: string; className?: string };

/** Pink coupon card — tap saves the coupon for checkout. */
export function PromoStrip({ message, saved, onSave, ariaLabel, className }: Props) {
  return (
    <button
      type="button"
      onClick={onSave}
      aria-label={ariaLabel}
      className={`press ${className ?? ''}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        marginTop: 10,
        padding: '10px 14px',
        borderRadius: 14,
        border: `1px dashed #E7A6CB`,
        background: app.brand.pinkCard,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: app.fonts.sans,
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <Icon name="tag" size={18} color={app.brand.magenta} strokeWidth={2} />
      <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: app.brand.plum }}>{message}</span>
      {saved ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700, color: app.colors.success }}>
          <Icon name="check" size={14} color={app.colors.success} strokeWidth={2.4} />
          Saved
        </span>
      ) : (
        <span style={{ fontSize: 12, fontWeight: 700, color: app.brand.magenta }}>Save</span>
      )}
    </button>
  );
}
