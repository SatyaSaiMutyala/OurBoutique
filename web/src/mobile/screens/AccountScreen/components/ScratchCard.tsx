import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { buttonReset, extraColors } from './tokens';

export type ScratchCardProps = {
  /** Value shown once revealed ("₹100", "FREE"). */
  value: string;
  label: string;
  revealed: boolean;
  /** Order the card came from — shown while unscratched. */
  orderId?: string;
  /** Called half-way through the flip; flip `revealed` to true here. */
  onReveal?: () => void;
};

/** Half of the flip (RN: 180ms ease-in out, then a spring back). */
const FLIP_MS = 180;

const fill: CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0 8px',
  boxSizing: 'border-box',
  borderRadius: 16,
};

/**
 * Reward scratch card. Unrevealed → plum gradient "Tap to scratch" with shine;
 * tapping flips the card and reveals the reward.
 */
export function ScratchCard({ value, label, revealed, orderId, onReveal }: ScratchCardProps) {
  const [flipping, setFlipping] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const scratch = () => {
    if (flipping || revealed) return;
    setFlipping(true);
    timer.current = window.setTimeout(() => {
      onReveal?.();
      setFlipping(false);
    }, FLIP_MS);
  };

  const card: CSSProperties = {
    position: 'relative',
    height: 150,
    borderRadius: 16,
    overflow: 'hidden',
    transform: flipping ? 'perspective(800px) rotateY(90deg) scale(0.92)' : 'perspective(800px) rotateY(0deg) scale(1)',
    transition: flipping
      ? `transform ${FLIP_MS}ms cubic-bezier(.55,.085,.68,.53)`
      : 'transform .45s cubic-bezier(.2,.9,.3,1.3)',
  };

  return (
    <div style={card}>
      {revealed ? (
        <div role="group" aria-label={`${value} ${label}`} style={{ ...fill, gap: 4, background: app.brand.lavenderCard, border: `1px solid ${app.brand.cardBorder}` }}>
          <span className="pop" style={{ display: 'inline-flex' }}>
            <Icon name="gift" size={30} color={app.brand.plum} fill={app.brand.pinkCard} strokeWidth={1.6} />
          </span>
          <AppText size={22} weight="bold" family="serif" color={app.brand.plum} lines={1}>
            {value}
          </AppText>
          <AppText size={12} color={app.brand.textMuted} lines={1}>
            {label}
          </AppText>
        </div>
      ) : (
        <button
          type="button"
          aria-label={orderId ? `Tap to scratch, from order #${orderId}` : 'Tap to scratch'}
          onClick={scratch}
          className="shine"
          style={{ ...buttonReset, ...fill, gap: 6, width: '100%', background: app.gradients.button, boxShadow: app.shadows.button }}
        >
          <span className="bob" style={{ display: 'inline-flex' }}>
            <Icon name="sparkle" size={34} color={app.colors.highlight} fill={app.colors.highlight} strokeWidth={1.6} />
          </span>
          <AppText as="span" size={14} weight="bold" color="white" lines={1}>
            Tap to scratch
          </AppText>
          {orderId ? (
            <AppText as="span" size={11} color={extraColors.white80} lines={1}>
              from order #{orderId}
            </AppText>
          ) : null}
        </button>
      )}
    </div>
  );
}
