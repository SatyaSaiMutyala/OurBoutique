import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** App colours not in the shared web theme (mobile/user-app theme/colors.ts). */
const WARNING_BORDER = '#F6E0C4';
const WARNING_TRACK = '#F6DDC0';

export type OrderStatusBannerProps = {
  title: string;
  /** 0 – 1 */
  progress: number;
  actionLabel: string;
  to: string;
};

/** Amber strip announcing a live order ("#MB1024 is out for delivery"), with a driving truck and a growing bar. */
export function OrderStatusBanner({ title, progress, actionLabel, to }: OrderStatusBannerProps) {
  const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
  return (
    <Link
      to={to}
      aria-label={`${title}. ${actionLabel}`}
      className="fu"
      style={{
        display: 'block',
        background: app.colors.warningTint,
        borderBottom: `1px solid ${WARNING_BORDER}`,
        padding: '12px 16px',
        textDecoration: 'none',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: app.maxWidth, margin: '0 auto' }}>
        <span
          className="drive"
          style={{
            width: 38,
            height: 38,
            flex: '0 0 38px',
            borderRadius: 12,
            background: app.colors.white,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="truck" size={22} color={app.colors.warning} />
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <AppText as="span" size={14} weight="bold" lines={1} style={{ display: 'block' }}>
            {title}
          </AppText>
          <span
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label="Order progress"
            style={{ display: 'block', marginTop: 6, height: 4, borderRadius: 2, background: WARNING_TRACK, overflow: 'hidden' }}
          >
            <span className="hfill" style={{ display: 'block', height: '100%', width: `${pct}%`, background: app.colors.warning }} />
          </span>
        </span>
        <AppText as="span" size={13} weight="bold" color="warning">
          {actionLabel}
        </AppText>
      </span>
    </Link>
  );
}
