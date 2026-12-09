import { Button } from '../../../components/common';
import { colors } from '../../../theme/tokens';
import type { Boutique, Order } from '../../../types/models';
import { telHref } from '../utils/copy';
import { OrderCard } from './OrderCard';

type Props = {
  tailor: Order['tailor'];
  boutique: Boutique | undefined;
  onChat: () => void;
  className?: string;
};

/** Tailor avatar · name · boutique & rating · Chat / Call. */
export function TailorCard({ tailor, boutique, onChat, className = 'fu d1' }: Props) {
  return (
    <OrderCard className={className} padding={22}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', textAlign: 'center' }}>
        <img
          src={tailor.avatar}
          alt={tailor.name}
          style={{ width: 96, height: 96, borderRadius: '50%', objectFit: 'cover', border: `4px solid ${colors.tintPink}` }}
        />
        <div>
          <b style={{ fontSize: 18 }}>{tailor.name}</b>
          {boutique && (
            <div style={{ fontSize: 13.5, color: colors.textMuted }}>
              {boutique.name} · {boutique.rating}★
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, width: '100%' }}>
          <Button size="sm" shine endIcon="messageCircle" onClick={onChat} style={{ flex: 1, padding: '0 12px' }}>
            Chat
          </Button>
          <Button
            size="sm"
            variant="outline"
            endIcon="phone"
            href={telHref(tailor.phone)}
            style={{ flex: 1, padding: '0 12px' }}
            aria-label={`Call ${tailor.name}`}
          >
            Call
          </Button>
        </div>
      </div>
    </OrderCard>
  );
}
