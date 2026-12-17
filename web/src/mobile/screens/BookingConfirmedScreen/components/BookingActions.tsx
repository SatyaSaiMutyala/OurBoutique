import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { fadeInUp } from '../../BookScreen/components/tokens';

export type BookingAction = { key: string; label: string; ariaLabel?: string; icon: IconName; onClick: () => void };

/** Share / Details / Add to calendar / Chat tiles under the receipt. */
export function BookingActions({ actions }: { actions: BookingAction[] }) {
  return (
    <div style={{ marginTop: 12, padding: '14px 6px', borderRadius: 16, background: app.brand.lavenderCard, border: `1px solid ${app.brand.cardBorder}` }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${actions.length}, minmax(0, 1fr))` }}>
        {actions.map((a, i) => (
          <button
            key={a.key}
            type="button"
            onClick={a.onClick}
            aria-label={a.ariaLabel}
            className={`${fadeInUp(i + 1)} press`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 7,
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <span
              style={{
                width: 50,
                height: 50,
                borderRadius: 16,
                background: app.brand.chipTile,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={a.icon} size={24} color={app.brand.plum} strokeWidth={1.9} />
            </span>
            <AppText as="span" size={12} weight="semibold" color={app.brand.text} align="center" lineHeight={14.4} style={{ whiteSpace: 'pre-line' }}>
              {a.label}
            </AppText>
          </button>
        ))}
      </div>
    </div>
  );
}
