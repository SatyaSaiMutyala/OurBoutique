import type { CSSProperties } from 'react';
import { useSnackbar } from '../../../components/feedback';
import { LoadingRegion, Shimmer } from '../../../components/feedback/skeleton/Shimmer';
import { referralAmount, scratchUpTo, wonMessage } from '../../../data/rewards';
import { failureMessage } from '../../../services/api/baseQuery';
import { useGetRewardsQuery, useScratchCardMutation } from '../../../services/api/api';
import { colors, fonts, gradients, shadows } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

const CARD: CSSProperties = {
  position: 'relative',
  display: 'block',
  height: '100%',
  borderRadius: 22,
  padding: 22,
  background: gradients.primaryButton,
  boxShadow: shadows.button,
  color: colors.white,
  overflow: 'hidden',
};

const TILE: CSSProperties = {
  flex: 1,
  minWidth: 0,
  height: 80,
  borderRadius: 14,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 700,
};

const WHITE_TILE: CSSProperties = { ...TILE, background: colors.white, color: colors.primaryDeep };

/**
 * Violet "Scratch card waiting!" card. A card she hasn't scratched yet is the first tile (tap to
 * scratch); the ones she has scratched sit next to it. Every delivered order she rates gives one.
 */
export function ScratchCard({ className = 'fu d3' }: { className?: string }) {
  const { showSuccess, showError } = useSnackbar();
  const { data, isLoading } = useGetRewardsQuery();
  const [scratch, scratching] = useScratchCardMutation();
  const cards = data?.cards ?? [];
  const waiting = cards.find(c => !c.scratched);
  const won = cards.filter(c => c.scratched);
  const latest = won[0];
  const tiles = won.slice(waiting ? 0 : 1, waiting ? 2 : 3);

  const reveal = async () => {
    if (!waiting) return;
    try {
      const next = await scratch({ id: waiting.id }).unwrap();
      showSuccess(wonMessage(next.cards.find(c => c.id === waiting.id)?.amount ?? 0));
    } catch (e) {
      showError(failureMessage(e));
    }
  };

  if (isLoading) {
    return (
      <LoadingRegion label="Loading scratch cards" className={className} style={CARD}>
        <Shimmer onDark w="60%" h={22} r={8} />
        <Shimmer onDark w="85%" h={13} style={{ marginTop: 10 }} />
        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <Shimmer onDark h={80} r={14} style={{ flex: 1 }} />
          <Shimmer onDark h={80} r={14} style={{ flex: 1 }} />
        </div>
      </LoadingRegion>
    );
  }

  return (
    <div className={`${className} shine`} style={CARD}>
      <b style={{ fontFamily: fonts.heading, fontSize: 20 }}>
        {waiting ? 'Scratch card waiting!' : latest ? `You won ${formatINR(latest.amount)}!` : 'Win a scratch card'}
      </b>
      <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>
        {waiting
          ? `For rating order #${waiting.orderId} · tap to win up to ${scratchUpTo()}.`
          : latest
            ? `Added to your rewards for rating order #${latest.orderId}.`
            : `Rate a delivered order to win up to ${scratchUpTo()}. Refer a friend for ${referralAmount()}.`}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 16 }} aria-live="polite">
        {waiting ? (
          <button
            type="button"
            onClick={() => void reveal()}
            disabled={scratching.isLoading}
            className="bob press"
            aria-label={`Scratch the card for order #${waiting.orderId}`}
            style={{ ...TILE, border: 0, background: 'rgba(255,255,255,0.2)', color: colors.white, cursor: 'pointer', font: 'inherit', fontWeight: 700 }}
          >
            ? ? ?
          </button>
        ) : latest ? (
          <span className="pop" style={{ ...WHITE_TILE, boxShadow: '0 0 0 3px rgba(255,209,92,0.9)' }}>
            {formatINR(latest.amount)}
            <span style={{ fontSize: 11, fontWeight: 600, color: colors.textMuted }}>New</span>
          </span>
        ) : (
          <span style={{ ...TILE, background: 'rgba(255,255,255,0.2)', color: colors.white }}>? ? ?</span>
        )}
        {tiles.map(c => (
          <span key={c.id} style={WHITE_TILE}>
            {formatINR(c.amount)}
          </span>
        ))}
      </div>
    </div>
  );
}
