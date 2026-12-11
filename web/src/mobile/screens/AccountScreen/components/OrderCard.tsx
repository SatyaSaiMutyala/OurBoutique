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
  /** Primary = brand outline + bold label; secondary = hairline border. */
  primary?: boolean;
};

export type OrderCardProps = {
  order: Order;
  actions?: OrderCardAction[];
  /** Hairline divider above the card (every row but the first). */
  divider?: boolean;
  /** Hairline divider on the left (2nd column on tablets). */
  colDivider?: boolean;
};

/** Order row: photo · title / #id · status pill · small outline buttons. Title links to tracking. */
export function OrderCard({ order, actions = [], divider, colDivider }: OrderCardProps) {
  const boutique = shortBoutique(findBoutique(order.boutiqueId)?.name ?? '');
  const title = boutique ? `${order.item} · ${boutique}` : order.item;
  return (
    <article
      style={{
        display: 'flex',
        gap: 12,
        height: '100%',
        boxSizing: 'border-box',
        padding: '14px 16px',
        background: app.colors.surface,
        borderTop: divider ? `1px solid ${app.colors.border}` : undefined,
        borderLeft: colDivider ? `1px solid ${app.colors.border}` : undefined,
      }}
    >
      <img
        src={order.image}
        alt=""
        width={60}
        height={66}
        style={{ width: 60, height: 66, flex: '0 0 60px', borderRadius: 10, objectFit: 'cover' }}
      />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <Link
            to={paths.track(order.id)}
            aria-label={`${title}, order #${order.id}`}
            style={{ flexShrink: 1, minWidth: 0, textDecoration: 'none' }}
          >
            <AppText as="h2" size={15} weight="bold" lines={2}>
              {title}
            </AppText>
          </Link>
          <AppText as="span" size={12} color="textMuted" style={{ whiteSpace: 'nowrap' }}>
            #{order.id}
          </AppText>
        </div>
        <StatusPill status={customerStage(order)} label={pillLabel(order)} />
        {actions.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {actions.map(action => {
              const css: CSSProperties = {
                display: 'inline-flex',
                alignItems: 'center',
                padding: action.primary ? '3.5px 10.5px' : '4px 11px',
                borderRadius: 8,
                background: app.colors.surface,
                border: action.primary ? `1.5px solid ${app.colors.primary}` : `1px solid ${app.colors.border}`,
                fontFamily: app.fonts.sans,
                fontSize: 12.5,
                lineHeight: '16px',
                fontWeight: action.primary ? 700 : 600,
                color: action.primary ? app.colors.primary : app.colors.text,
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
