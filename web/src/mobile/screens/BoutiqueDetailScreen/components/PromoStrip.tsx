import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** App colours `promoTint` / `promoText`. */
const PROMO_TINT = '#EAF5EC';
const PROMO_TEXT = '#1D5E37';

type Props = { message: string; saved: boolean; onSave: () => void; ariaLabel: string; className?: string };

/** Green coupon strip (the app's InfoBanner tone "promo") — tap saves the coupon for checkout. */
export function PromoStrip({ message, saved, onSave, ariaLabel, className }: Props) {
  return (
    <button
      type="button"
      onClick={onSave}
      aria-label={ariaLabel}
      className={className}
      style={{
        display: 'block',
        width: '100%',
        padding: '11px 16px',
        border: 'none',
        background: PROMO_TINT,
        cursor: 'pointer',
        textAlign: 'left',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: app.maxWidth, margin: '0 auto' }}>
        <Icon name="tag" size={18} color={app.colors.success} strokeWidth={2} />
        <AppText as="span" size={13} weight="semibold" color={PROMO_TEXT} style={{ flex: 1 }}>
          {message}
        </AppText>
        {saved ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Icon name="check" size={14} color={app.colors.success} strokeWidth={2.4} />
            <AppText as="span" size={12} weight="bold" color="success">
              Saved
            </AppText>
          </span>
        ) : null}
      </span>
    </button>
  );
}
