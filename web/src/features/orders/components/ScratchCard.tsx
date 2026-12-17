import { useState } from 'react';
import { useSnackbar } from '../../../components/feedback';
import { brand, colors, gradients } from '../../../theme/tokens';
import { scratchRewardFor } from '../utils/rewards';

const tile = {
  height: 96,
  borderRadius: 14,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 700,
  width: '100%',
} as const;

/** Violet "Scratch card" (design 09 "Scratch card waiting!") — tap to reveal the order's reward. */
export function ScratchCard({ orderId, className = 'fu d3' }: { orderId: string; className?: string }) {
  const { showSuccess } = useSnackbar();
  const [revealed, setRevealed] = useState(false);
  const reward = scratchRewardFor(orderId);

  const scratch = () => {
    setRevealed(true);
    showSuccess(reward.message);
  };

  return (
    <div
      className={`${className} shine`}
      style={{ position: 'relative', borderRadius: 18, padding: 22, background: gradients.primaryButton, color: colors.white, overflow: 'hidden', boxShadow: brand.cardShadowHover }}
    >
      <b style={{ fontSize: 18 }}>{revealed ? 'You won!' : 'Scratch card unlocked!'}</b>
      <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>
        {revealed ? `Reward for order #${orderId} · see My rewards` : `Thanks for rating order #${orderId}. Tap to reveal your reward.`}
      </div>
      <div style={{ marginTop: 16 }} aria-live="polite">
        {revealed ? (
          <div className="pop" style={{ ...tile, background: colors.white, color: brand.plum }}>
            <span style={{ fontSize: 30, lineHeight: 1.1 }}>{reward.headline}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: colors.textMuted }}>{reward.caption}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={scratch}
            className="bob press"
            aria-label="Scratch to reveal your reward"
            style={{
              ...tile,
              border: '2px dashed rgba(255,255,255,0.55)',
              background: 'rgba(255,255,255,0.2)',
              color: colors.white,
              cursor: 'pointer',
              gap: 4,
              fontSize: 16,
            }}
          >
            <span style={{ fontSize: 20, letterSpacing: 4 }}>? ? ?</span>
            <span style={{ fontSize: 13, opacity: 0.9 }}>Scratch</span>
          </button>
        )}
      </div>
    </div>
  );
}
