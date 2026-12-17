import { useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { REFERENCE_PHOTOS } from '../../../data/booking';
import { findLook } from '../../../data/looks';
import { useBooking } from '../../../store';
import { colors } from '../../../theme/tokens';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const UPLOAD_BORDER = colors.borderAccent;

const tile: CSSProperties = { width: 120, height: 150, borderRadius: 16, flexShrink: 0 };

type Option = { key: string; src: string; label: string; selected: boolean; pick: () => void };

function ReferenceTile({ src, label, selected, pick }: Omit<Option, 'key'>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={pick}
      className="press"
      style={{
        ...tile,
        position: 'relative',
        padding: 0,
        overflow: 'hidden',
        border: `3px solid ${selected ? colors.accent : colors.white}`,
        cursor: 'pointer',
        background: colors.white,
      }}
    >
      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
      {selected && (
        <span
          className="pop"
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 26,
            height: 26,
            borderRadius: '50%',
            background: colors.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="check" size={15} color={colors.white} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

/**
 * Reference photo: Upload tile + own upload + the look the booking started from + example photos.
 * Exactly one is selected (pink border + ✓).
 */
export function ReferencePhotoPicker() {
  const { draft, patch } = useBooking();
  const { showError } = useSnackbar();
  const inputRef = useRef<HTMLInputElement>(null);
  /** Kept locally so the customer can switch back to their upload after trying an example. */
  const [upload, setUpload] = useState<string | null>(draft.uploadedReference);
  /** The look the booking started from ("Get this stitched"), shown first. */
  const [lookId] = useState(draft.referenceLookId);
  const look = findLook(lookId);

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
  const options: Option[] = [];
  if (upload) {
    options.push({
      key: 'upload',
      src: upload,
      label: 'Your uploaded photo',
      selected: draft.uploadedReference === upload,
      pick: () => patch({ uploadedReference: upload, referenceIndex: null }),
    });
  }
  if (look) {
    options.push({
      key: look.id,
      src: look.image,
      label: look.title,
      selected: !usingUpload && draft.referenceLookId === look.id,
      pick: () => patch({ referenceLookId: look.id, referenceIndex: null, uploadedReference: null }),
    });
  }
  REFERENCE_PHOTOS.forEach((src, i) =>
    options.push({
      key: `example-${i}`,
      src,
      label: `Reference look ${i + 1}`,
      selected: !usingUpload && draft.referenceLookId === null && draft.referenceIndex === i,
      pick: () => patch({ referenceIndex: i, referenceLookId: null, uploadedReference: null }),
    }),
  );

  return (
    <div role="group" aria-labelledby="reference-title">
      <b id="reference-title" style={{ fontSize: 15 }}>
        Reference photo
      </b>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="press"
          style={{
            ...tile,
            border: `2px dashed ${UPLOAD_BORDER}`,
            background: 'transparent',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            fontWeight: 700,
            fontSize: 13,
            color: colors.primary,
            cursor: 'pointer',
          }}
        >
          <span className="bounce" style={{ display: 'flex' }}>
            <Icon name="uploadCloud" size={30} strokeWidth={1.8} />
          </span>
          Upload
        </button>
        <input ref={inputRef} type="file" accept="image/*" hidden aria-label="Upload a reference photo" onChange={onFile} />
        {options.map(({ key, ...o }) => (
          <ReferenceTile key={key} {...o} />
        ))}
      </div>
    </div>
  );
}
