import { useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from '../../../../components/feedback';
import { paths } from '../../../../constants/routes';
import { MEASURED_AT_VISIT_NOTE, REFERENCE_PHOTOS } from '../../../../data/booking';
import { findLook } from '../../../../data/looks';
import { DesignLevelPicker } from '../../../../features/booking/components/DesignLevelPicker';
import { useBooking } from '../../../../store';
import { AppHeader, AppScreen, StickyFooter } from '../../../components';
import { BrandStepper, PillButton, TAILOR_STEPS } from '../../../components/brand';
import { app } from '../../../theme';
import { InfoBanner } from './InfoBanner';
import { PillChip } from './PillChip';
import { ReferencePhotoRow, type ReferenceOption } from './ReferencePhotoRow';
import { Section } from './Section';
import { INSTRUCTION_CHIPS, itemNoun, MAX_UPLOAD_BYTES } from './steps';

type Props = {
  backTo: string;
  onNext: () => void;
};

/** Toggles "<chip>." at the end of the instructions (app: ChooseDesign `toggleChip`). */
function toggleChip(instructions: string, chip: string): string {
  if (instructions.includes(`${chip}.`)) {
    return instructions.replace(` ${chip}.`, '').replace(`${chip}.`, '').trim();
  }
  const base = instructions.trim();
  return base ? `${base}${/[.!?]$/.test(base) ? '' : '.'} ${chip}.` : `${chip}.`;
}

/** Step 2 of the tailoring flow · Choose Design — design level per item, reference photo and tailor notes (no measurements). */
export function DesignStep({ backTo, onNext }: Props) {
  const { draft, summary, patch } = useBooking();
  const { showError } = useSnackbar();
  const navigate = useNavigate();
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

  const header = <AppHeader title="Choose Design" subtitle={`Step 2 of 3 · for ${forWhom}`} backTo={backTo} />;

  const footer = (
    <StickyFooter>
      <PillButton fullWidth size="lg" onClick={onNext} style={{ boxSizing: 'border-box' }}>
        Next: Book Appointment
      </PillButton>
    </StickyFooter>
  );

  return (
    <AppScreen header={header} footer={footer} padding="0 0 20px">
      <div className="fu" style={{ margin: '2px 20px 12px' }}>
        <BrandStepper steps={TAILOR_STEPS} active={1} />
      </div>
      <InfoBanner tone="tip" icon="ruler" message={`${MEASURED_AT_VISIT_NOTE}.`} className="fu d1" style={{ margin: `0 ${app.brand.gutter}px 12px` }} />
      <Section title="Design level" first animateIndex={1}>
        <DesignLevelPicker compact />
      </Section>

      <Section
        title="Reference photo"
        actionLabel="Gallery"
        actionAriaLabel="Design gallery"
        onAction={() => navigate(paths.boutiquePhotos(summary.boutique.id))}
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
            border: `1px solid ${focused ? app.brand.magenta : app.brand.cardBorder}`,
            outline: 'none',
            background: app.colors.white,
            fontFamily: app.fonts.sans,
            fontSize: 14,
            lineHeight: '20px',
            color: app.brand.text,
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
