import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = { weekday: string; day: string; caption: string; label: string; selected?: boolean; onClick?: () => void };

/** Mon / 1 / Today date pill — filled brand colour when selected. */
export function DateChip({ weekday, day, caption, label, selected, onClick }: Props) {
  const fg = selected ? 'white' : app.brand.text;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={!!selected}
      aria-label={caption === 'Today' ? `${label}, today` : label}
      onClick={onClick}
      className="press"
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        padding: '10px 0',
        borderRadius: 14,
        border: `1.5px solid ${selected ? app.brand.plum : app.brand.cardBorder}`,
        background: selected ? app.gradients.button : '#fff',
        boxShadow: selected ? app.shadows.button : 'none',
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <AppText as="span" size={11.5} color={fg}>
        {weekday}
      </AppText>
      <AppText as="span" size={18} weight="bold" color={fg}>
        {day}
      </AppText>
      <AppText as="span" size={10} color={fg}>
        {caption}
      </AppText>
    </button>
  );
}
