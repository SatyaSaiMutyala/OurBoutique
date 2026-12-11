import { app } from '../../../theme';

type Props = { /** 1-based */ step: number; total: number };

/** Thin full-bleed pink progress strip under the header ("Step 2 of 3" → 66%), grows in on mount. */
export function StepProgress({ step, total }: Props) {
  const pct = Math.round(Math.min(1, Math.max(0, step / total)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={`Step ${step} of ${total}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="fade"
      style={{ height: 4, background: app.colors.progressTrack, overflow: 'hidden' }}
    >
      <div className="hfill" style={{ height: '100%', width: `${pct}%`, background: app.colors.accent }} />
    </div>
  );
}
