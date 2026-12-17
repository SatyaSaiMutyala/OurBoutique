import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../../../../constants/routes';
import { findBoutique } from '../../../../data/boutiques';
import type { Order } from '../../../../types/models';
import { formatINR } from '../../../../utils/format';
import { customerStage, orderTotal, workProgress } from '../../../../utils/orders';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { StatusPill } from './StatusPill';
import { brandCard } from './tokens';

/** "Sri Vani Boutique" → "Sri Vani" (design's compact card title). */
const shortBoutique = (name: string) => name.replace(/\s+(Boutique|Studio|Hub)$/i, '');

/** The app's pill copy (RN utils/orders `orderStatusLabel`), built on the web order helpers. */
function pillLabel(order: Order): string {
  switch (customerStage(order)) {
    case 'requested':
      return 'Awaiting boutique';
    case 'visitScheduled':
      return `Home visit · ${order.visit.date}`;
    case 'paymentDue':
      return `Measured · Pay ${formatINR(orderTotal(order))}`;
    case 'stitching':
      return `${workProgress(order)?.label ?? 'Stitching'} · Ready ${order.readyBy ?? 'soon'}`;
    case 'outForDelivery':
      return 'Out for delivery';
    case 'delivered':
      return `Delivered · ${order.deliveredOn ?? ''}`.trim();
    case 'cancelled':
      return 'Cancelled';
  }
}

export type OrderCardAction = {
  label: string;
  /** Router path → link; otherwise a button calling onClick. */
  to?: string;
  onClick?: () => void;
  /** Primary = plum pill; secondary = magenta outline pill. */
  primary?: boolean;
};

export type OrderCardProps = {
  order: Order;
  actions?: OrderCardAction[];
};

/** Soft bordered order card: photo · title / #id · status pill · small pill actions. Title links to tracking. */
export function OrderCard({ order, actions = [] }: OrderCardProps) {
  const boutique = shortBoutique(findBoutique(order.boutiqueId)?.name ?? '');
  const title = boutique ? `${order.item} · ${boutique}` : order.item;
  return (
    <article style={{ ...brandCard, display: 'flex', gap: 12, height: '100%', padding: 12 }}>
      <img
        src={order.image}
        alt=""
        width={72}
        height={84}
        style={{ width: 72, height: 84, flex: '0 0 72px', borderRadius: 12, objectFit: 'cover', background: app.brand.productBg }}
      />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <Link
            to={paths.track(order.id)}
            aria-label={`${title}, order #${order.id}`}
            style={{ flexShrink: 1, minWidth: 0, textDecoration: 'none' }}
          >
            <AppText as="h2" size={15} weight="bold" color={app.brand.text} lines={2}>
              {title}
            </AppText>
          </Link>
          <AppText as="span" size={12} color={app.brand.textMuted} style={{ whiteSpace: 'nowrap' }}>
            #{order.id}
          </AppText>
        </div>
        <StatusPill status={customerStage(order)} label={pillLabel(order)} />
        {actions.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto' }}>
            {actions.map(action => {
              const css: CSSProperties = {
                display: 'inline-flex',
                alignItems: 'center',
                height: 30,
                padding: '0 13px',
                boxSizing: 'border-box',
                borderRadius: 999,
                background: action.primary ? app.gradients.button : '#fff',
                border: action.primary ? 'none' : `1.5px solid ${app.brand.magenta}`,
                boxShadow: action.primary ? app.shadows.button : 'none',
                fontFamily: app.fonts.sans,
                fontSize: 12.5,
                fontWeight: 600,
                color: action.primary ? '#fff' : app.brand.plum,
                whiteSpace: 'nowrap',
                textDecoration: 'none',
                cursor: 'pointer',
                WebkitTapHighlightColor: 'transparent',
              };
              const label = `${action.label} order ${order.id}`;
              return action.to ? (
                <Link key={action.label} to={action.to} className="press" style={css} aria-label={label}>
                  {action.label}
                </Link>
              ) : (
                <button key={action.label} type="button" className="press" style={css} onClick={action.onClick} aria-label={label}>
                  {action.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
