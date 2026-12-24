import { useBooking } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { BookingPanel } from './BookingPanel';
import { DesignLevelPicker } from './DesignLevelPicker';
import { ReferencePhotoPicker } from './ReferencePhotoPicker';

const MAX_INSTRUCTIONS = 300;

/** "Design" — design level per item, reference photo and instructions for the tailor (the rest is discussed at the home visit). */
export function DesignSection() {
  const { draft, patch } = useBooking();
  return (
    <BookingPanel id="design" title="Design" delay={1}>
      <DesignLevelPicker />
      <ReferencePhotoPicker />
      <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <b style={{ fontSize: 15 }}>Instructions for tailor</b>
        <textarea
          rows={2}
          maxLength={MAX_INSTRUCTIONS}
          value={draft.instructions}
          onChange={e => patch({ instructions: e.target.value })}
          placeholder="Fitting, lining, latkans…"
          style={{
            border: `1px solid ${brand.cardBorder}`,
            borderRadius: 14,
            padding: 14,
            fontSize: 15,
            resize: 'none',
            color: colors.text,
            width: '100%',
          }}
        />
      </label>
    </BookingPanel>
  );
}
