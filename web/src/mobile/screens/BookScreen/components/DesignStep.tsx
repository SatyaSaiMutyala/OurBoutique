import { useRef, useState, type ChangeEvent } from 'react';
import { useSnackbar } from '../../../../components/feedback';
import { MEASURED_AT_VISIT_NOTE, NECK_STYLES, REFERENCE_PHOTOS } from '../../../../data/booking';
import { findLook } from '../../../../data/looks';
import { useBooking } from '../../../../store';
import { AppButton, AppHeader, AppScreen, StickyFooter } from '../../../components';
import { app } from '../../../theme';
import { InfoBanner } from './InfoBanner';
import { PillChip } from './PillChip';
import { ReferencePhotoRow, type ReferenceOption } from './ReferencePhotoRow';
import { Section } from './Section';
import { StepProgress } from './StepProgress';
import { StyleGrid } from './StyleGrid';
import { INSTRUCTION_CHIPS, itemNoun, MAX_UPLOAD_BYTES, SLEEVE_STYLES } from './steps';

type Props = {
  backTo: string;
  onNext: () => void;
  sleeve: number;
  onSleeveChange: (index: number) => void;
};

/** Toggles "<chip>." at the end of the instructions (app: ChooseDesign `toggleChip`). */
function toggleChip(instructions: string, chip: string): string {
  if (instructions.includes(`${chip}.`)) {
    return instructions.replace(` ${chip}.`, '').replace(`${chip}.`, '').trim();
  }
  const base = instructions.trim();
  return base ? `${base}${/[.!?]$/.test(base) ? '' : '.'} ${chip}.` : `${chip}.`;
}

/** Step 1 · Choose design (app: ChooseDesignScreen) — neck, sleeve, reference photo, tailor notes. */
export function DesignStep({ backTo, onNext, sleeve, onSleeveChange }: Props) {
  const { draft, summary, patch } = useBooking();
  const { showInfo, showError } = useSnackbar();
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  /** Kept locally so the customer can switch back to their upload after trying an example. */
  const [upload, setUpload] = useState<string | null>(draft.uploadedReference);
  /** The look the booking started from ("Get this stitched"), shown first. */
  const [lookId] = useState(draft.referenceLookId);
  const look = findLook(lookId);

  const none = { uploadedReference: null, referenceLookId: null, referenceIndex: null };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return showError('Please choose an image file');
    if (file.size > MAX_UPLOAD_BYTES) return showError('Photo is too large — max 10 MB');
    const url = URL.createObjectURL(file);
    if (upload) URL.revokeObjectURL(upload);
    setUpload(url);
    patch({ uploadedReference: url, referenceIndex: null });
  };

  const usingUpload = !!draft.uploadedReference;
  const options: ReferenceOption[] = [];
  if (upload) {
    const selected = draft.uploadedReference === upload;
    options.push({
      key: 'upload',
      src: upload,
      label: 'Your uploaded photo',
      selected,
      onSelect: () => patch(selected ? none : { uploadedReference: upload, referenceIndex: null }),
    });
  }
  if (look) {
    const selected = !usingUpload && draft.referenceLookId === look.id;
    options.push({
      key: look.id,
      src: look.image,
      label: look.title,
      selected,
      onSelect: () => patch(selected ? none : { referenceLookId: look.id, referenceIndex: null, uploadedReference: null }),
    });
  }
  REFERENCE_PHOTOS.forEach((src, i) => {
    const selected = !usingUpload && draft.referenceLookId === null && draft.referenceIndex === i;
    options.push({
      key: `example-${i}`,
      src,
      label: `Reference photo ${i + 1}`,
      selected,
      onSelect: () => patch(selected ? none : { referenceIndex: i, referenceLookId: null, uploadedReference: null }),
    });
  });

  const count = summary.itemCount;
  const forWhom = count === 2 ? `both ${itemNoun(summary.cart, count)}` : `${count} ${itemNoun(summary.cart, count)}`;

  const header = (
    <>
      <AppHeader title="Choose design" subtitle={`Step 1 of 2 · for ${forWhom}`} backTo={backTo} />
      <StepProgress step={1} total={2} />
    </>
  );

  const footer = (
    <StickyFooter>
      <AppButton onClick={onNext}>Next: Schedule Visit</AppButton>
    </StickyFooter>
  );

  return (
    <AppScreen header={header} footer={footer} padding="0 0 16px">
      <InfoBanner tone="tip" icon="ruler" message={`${MEASURED_AT_VISIT_NOTE}.`} className="fu" />
      <Section title="Neck style" first>
        <StyleGrid label="Neck style" options={NECK_STYLES} value={draft.neckIndex} onChange={i => patch({ neckIndex: i })} />
      </Section>

      <Section title="Sleeve style" animateIndex={1}>
        <StyleGrid label="Sleeve style" options={SLEEVE_STYLES} value={sleeve} onChange={onSleeveChange} />
      </Section>

      <Section
        title="Reference photo"
        actionLabel="Gallery"
        actionAriaLabel="Design gallery"
        onAction={() => showInfo('Design gallery is coming soon')}
        animateIndex={2}
      >
        <ReferencePhotoRow options={options} onUpload={() => inputRef.current?.click()} />
        <input ref={inputRef} type="file" accept="image/*" hidden aria-label="Upload a reference photo file" onChange={onFile} />
      </Section>

      <Section title="Instructions for tailor" titleId="tailor-notes-title" animateIndex={3}>
        <textarea
          aria-labelledby="tailor-notes-title"
          value={draft.instructions}
          onChange={e => patch({ instructions: e.target.value })}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Anything the tailor should know?"
          rows={2}
          maxLength={500}
          enterKeyHint="done"
          style={{
            display: 'block',
            width: '100%',
            boxSizing: 'border-box',
            minHeight: 62,
            padding: 12,
            borderRadius: 12,
            border: `1px solid ${focused ? app.colors.accent : app.colors.border}`,
            outline: 'none',
            background: app.colors.white,
            fontFamily: app.fonts.sans,
            fontSize: 14,
            lineHeight: '20px',
            color: app.colors.text,
            resize: 'vertical',
            caretColor: app.colors.accent,
          }}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {INSTRUCTION_CHIPS.map(chip => (
            <PillChip
              key={chip}
              label={`+ ${chip}`}
              weight="regular"
              selected={draft.instructions.includes(`${chip}.`)}
              onClick={() => patch({ instructions: toggleChip(draft.instructions, chip) })}
            />
          ))}
        </div>
      </Section>
    </AppScreen>
  );
}
