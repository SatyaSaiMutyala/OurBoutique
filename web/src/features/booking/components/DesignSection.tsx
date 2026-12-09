import { useBooking } from '../../../store';
import { colors } from '../../../theme/tokens';
import { BookingPanel } from './BookingPanel';
import { NeckStylePicker } from './NeckStylePicker';
import { ReferencePhotoPicker } from './ReferencePhotoPicker';

const MAX_INSTRUCTIONS = 300;

/** "Design" — neck style, reference photo and instructions for the tailor. */
export function DesignSection() {
  const { draft, patch } = useBooking();
  return (
    <BookingPanel id="design" title="Design" delay={1}>
      <NeckStylePicker />
      <ReferencePhotoPicker />
      <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <b style={{ fontSize: 15 }}>Instructions for tailor</b>
        <textarea
          rows={2}
          maxLength={MAX_INSTRUCTIONS}
          value={draft.instructions}
          onChange={e => patch({ instructions: e.target.value })}
          placeholder="Fitting, lining, latkans, sleeve style…"
          style={{
            border: `1px solid ${colors.border}`,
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
