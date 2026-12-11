import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { orderColors } from '../../TrackOrderScreen/tokens';

type Props = { title: string; onClick: () => void; caption?: string };

/** Solid purple payment CTA (54px, lock icon, shine) + "100% secure" caption. */
export function PayButton({ title, onClick, caption = '100% secure · Powered by Razorpay' }: Props) {
  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        className="press shine"
        style={{
          width: '100%',
          height: 54,
          borderRadius: 12,
          border: 'none',
          background: orderColors.purple,
          boxShadow: '0 8px 18px rgba(102,40,140,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          padding: '0 16px',
          cursor: 'pointer',
          fontFamily: app.fonts.sans,
        }}
      >
        <Icon name="lock" size={18} color={app.colors.white} strokeWidth={2.2} />
        <AppText as="span" size={17} weight="bold" color="white" lines={1}>
          {title}
        </AppText>
      </button>
      {caption ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <Icon name="shieldCheck" size={13} color={app.colors.success} strokeWidth={2} />
          <AppText size={11.5} color="textMuted">
            {caption}
          </AppText>
        </div>
      ) : null}
    </div>
  );
}
