import { DashedTile } from './DashedTile';
import { app } from '../../../theme';

export type ReferenceOption = { key: string; src: string; label: string; selected: boolean; onSelect: () => void };

type Props = { options: ReferenceOption[]; onUpload: () => void };

const TILE = { width: 86, height: 96, borderRadius: 12, flex: '0 0 86px' } as const;

/** Upload tile + horizontally scrolling reference photos; the chosen one gets an accent ring. */
export function ReferencePhotoRow({ options, onUpload }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Reference photo"
      className="no-scrollbar"
      style={{ display: 'flex', gap: 10, overflowX: 'auto', margin: '0 -14px', padding: '2px 14px' }}
    >
      <DashedTile
        icon="uploadCloud"
        label="Upload"
        ariaLabel="Upload a reference photo"
        iconSize={28}
        strokeWidth={1.8}
        animateIcon
        onClick={onUpload}
        style={{ ...TILE, borderRadius: 12 }}
      />
      {options.map(o => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={o.selected}
          aria-label={o.label}
          onClick={o.onSelect}
          className="press"
          style={{
            ...TILE,
            padding: 0,
            overflow: 'hidden',
            boxSizing: 'border-box',
            border: `2.5px solid ${o.selected ? app.brand.magenta : 'transparent'}`,
            background: app.brand.chipTile,
            cursor: 'pointer',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <img src={o.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </button>
      ))}
    </div>
  );
}
