import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { brandCard } from '../../TrackOrderScreen/ui';

type Props = { title: string; items: readonly string[]; checked: boolean[]; onToggle: (index: number) => void };

/** "Quick check before confirming" — tappable rows with plum checkboxes. */
export function DeliveryChecklist({ title, items, checked, onToggle }: Props) {
  return (
    <section style={brandCard({ padding: '14px 16px 8px' })}>
      <AppText as="h2" family="serif" size={19} weight="bold" color={app.brand.heading} style={{ marginBottom: 6 }}>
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
            padding: '10px 0',
            border: 'none',
            borderTop: i > 0 ? `1px solid ${app.brand.divider}` : 'none',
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
              borderRadius: 6,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: checked[i] ? app.brand.plum : app.colors.white,
              border: checked[i] ? 'none' : `1.5px solid ${app.brand.stepIdle}`,
              transition: 'background .15s ease',
            }}
          >
            {checked[i] ? <Icon name="check" size={14} color={app.colors.white} strokeWidth={3} /> : null}
          </span>
          <AppText as="span" size={14.5} color={app.brand.text} style={{ flex: 1 }}>
            {label}
          </AppText>
        </button>
      ))}
    </section>
  );
}
