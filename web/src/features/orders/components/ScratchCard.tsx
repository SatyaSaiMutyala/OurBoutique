import { useSnackbar } from '../../../components/feedback';
import { LoadingRegion, Shimmer } from '../../../components/feedback/skeleton/Shimmer';
import { scratchUpTo, wonMessage } from '../../../data/rewards';
import { failureMessage } from '../../../services/api/baseQuery';
import { useGetRewardsQuery, useScratchCardMutation } from '../../../services/api/api';
import { brand, colors, gradients } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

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

/**
 * Violet "Scratch card" (design 09 "Scratch card waiting!") — the card this order earned by being
 * rated (from the server); tap to reveal what she won. It goes into her rewards balance.
 */
export function ScratchCard({ orderId, className = 'fu d3' }: { orderId: string; className?: string }) {
  const { showSuccess, showError } = useSnackbar();
  const rewards = useGetRewardsQuery();
  const [scratchCard, scratching] = useScratchCardMutation();
  const card = rewards.data?.cards.find(c => c.orderId === orderId);
  const revealed = !!card?.scratched;

  const scratch = async () => {
    if (!card) return;
    try {
      const next = await scratchCard({ id: card.id }).unwrap();
      showSuccess(wonMessage(next.cards.find(c => c.id === card.id)?.amount ?? 0));
    } catch (e) {
      showError(failureMessage(e));
    }
  };
  const box = { position: 'relative', borderRadius: 18, padding: 22, background: gradients.primaryButton, color: colors.white, overflow: 'hidden', boxShadow: brand.cardShadowHover } as const;
  if (rewards.isLoading) {
    return (
      <LoadingRegion label="Loading your scratch card" className={className} style={box}>
        <Shimmer onDark w="55%" h={20} r={8} />
        <Shimmer onDark w="85%" h={13} style={{ marginTop: 10 }} />
        <Shimmer onDark h={96} r={14} style={{ marginTop: 16 }} />
      </LoadingRegion>
    );
  }
  // Delivered without stars: no card for this order.
  if (rewards.data && !card) {
    return (
      <div
        className={`${className} shine`}
        style={box}
      >
        <b style={{ fontSize: 18 }}>Rate to win a scratch card</b>
        <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>Rate order #{orderId} from My orders and win up to {scratchUpTo()} off your next booking.</div>
      </div>
    );
  }

  return (
    <div
      className={`${className} shine`}
      style={box}
    >
      <b style={{ fontSize: 18 }}>{revealed ? 'You won!' : 'Scratch card unlocked!'}</b>
      <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>
        {revealed ? `Reward for order #${orderId} · see My rewards` : `Thanks for rating order #${orderId}. Tap to reveal your reward.`}
      </div>
      <div style={{ marginTop: 16 }} aria-live="polite">
        {revealed ? (
          <div className="pop" style={{ ...tile, background: colors.white, color: brand.plum }}>
            <span style={{ fontSize: 30, lineHeight: 1.1 }}>{formatINR(card?.amount ?? 0)}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: colors.textMuted }}>off your next booking</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => void scratch()}
            disabled={!card || scratching.isLoading}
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
