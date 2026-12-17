import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { SCRATCH_CARD } from '../../../data/account';
import { useOrders } from '../../../store';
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
 * Violet "Scratch card waiting!" card. While order #MB1024 is out for delivery the whole card
 * links to its rate-&-confirm page; once rated (or no longer pending) the hidden tile is revealed.
 */
export function ScratchCard({ className = 'fu d3' }: { className?: string }) {
  const { getOrder } = useOrders();
  const order = getOrder(SCRATCH_CARD.orderId);
  const pending = order?.status === 'outForDelivery';
  const [first, second] = SCRATCH_CARD.revealedTiles;

  const body = (
    <>
      <b style={{ fontFamily: fonts.heading, fontSize: 20 }}>{pending ? 'Scratch card waiting!' : `You won ${formatINR(SCRATCH_CARD.wonAmount)}!`}</b>
      <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>
        {pending
          ? `Rate order #${SCRATCH_CARD.orderId} to unlock up to ${formatINR(SCRATCH_CARD.maxReward)}.`
          : `Added to your rewards for rating order #${SCRATCH_CARD.orderId}.`}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        {pending ? (
          <span className="bob" style={{ ...TILE, background: 'rgba(255,255,255,0.2)', color: colors.white }}>
            ? ? ?
          </span>
        ) : (
          <span className="pop" style={{ ...WHITE_TILE, boxShadow: '0 0 0 3px rgba(255,209,92,0.9)' }}>
            {formatINR(SCRATCH_CARD.wonAmount)}
            <span style={{ fontSize: 11, fontWeight: 600, color: colors.textMuted }}>New</span>
          </span>
        )}
        <span style={WHITE_TILE}>{formatINR(first)}</span>
        <span style={WHITE_TILE}>{formatINR(second)}</span>
      </div>
    </>
  );

  const cls = `${className} shine`;
  if (pending) {
    return (
      <Link
        to={paths.delivered(SCRATCH_CARD.orderId)}
        className={`${cls} press`}
        style={{ ...CARD, color: colors.white }}
        aria-label={`Scratch card waiting: rate order #${SCRATCH_CARD.orderId} to unlock up to ${formatINR(SCRATCH_CARD.maxReward)}`}
      >
        {body}
      </Link>
    );
  }
  return (
    <div className={cls} style={CARD}>
      {body}
    </div>
  );
}
