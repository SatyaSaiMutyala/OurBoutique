import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';

type Props = { title: string; onClick: () => void; caption?: string };

/** Plum pill payment CTA (lock icon, shine) + "100% secure" caption. */
export function PayButton({ title, onClick, caption = '100% secure · Powered by Razorpay' }: Props) {
  return (
    <div>
      <div className="shine" style={{ borderRadius: 999, boxShadow: app.shadows.button }}>
        <PillButton fullWidth size="lg" icon="arrowRight" onClick={onClick}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Icon name="lock" size={17} color={app.colors.white} strokeWidth={2.2} />
            {title}
          </span>
        </PillButton>
      </div>
      {caption ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <Icon name="shieldCheck" size={13} color={app.colors.success} strokeWidth={2} />
          <AppText size={11.5} color={app.brand.textMuted}>
            {caption}
          </AppText>
        </div>
      ) : null}
    </div>
  );
}
