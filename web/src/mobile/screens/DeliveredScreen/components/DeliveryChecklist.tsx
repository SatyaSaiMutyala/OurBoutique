import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { orderColors } from '../../TrackOrderScreen/tokens';

type Props = { title: string; items: readonly string[]; checked: boolean[]; onToggle: (index: number) => void };

/** "Quick check before confirming" — tappable rows with the green checkbox. */
export function DeliveryChecklist({ title, items, checked, onToggle }: Props) {
  return (
    <div style={{ background: app.colors.surface, padding: '14px 16px' }}>
      <AppText as="h2" size={15} weight="bold" style={{ marginBottom: 10 }}>
        {title}
      </AppText>
      {items.map((label, i) => (
        <button
          key={label}
          type="button"
          role="checkbox"
          aria-checked={checked[i]}
          onClick={() => onToggle(i)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '9px 0',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            textAlign: 'left',
            fontFamily: app.fonts.sans,
          }}
        >
          <span
            aria-hidden
            style={{
              width: 22,
              height: 22,
              flex: '0 0 22px',
              borderRadius: 5,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: checked[i] ? app.colors.success : app.colors.white,
              border: checked[i] ? 'none' : `1.5px solid ${orderColors.borderMuted}`,
              transition: 'background .15s ease',
            }}
          >
            {checked[i] ? <Icon name="check" size={14} color={app.colors.white} strokeWidth={3} /> : null}
          </span>
          <AppText as="span" size={14.5} style={{ flex: 1 }}>
            {label}
          </AppText>
        </button>
      ))}
    </div>
  );
}
