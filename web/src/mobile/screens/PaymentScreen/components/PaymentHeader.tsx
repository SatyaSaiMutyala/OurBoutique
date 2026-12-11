import { useNavigate } from 'react-router-dom';
import { AppText, IconButton } from '../../../components';
import { Avatar } from '../../TrackOrderScreen/components/Avatar';
import { orderColors } from '../../TrackOrderScreen/tokens';

/** Title row inside the gradient header: back chevron + "Pay for stitching" (the screen's h1). */
export function PaymentTitleRow({ backTo }: { backTo: string }) {
  const navigate = useNavigate();
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(backTo, { replace: true });
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', minHeight: 36 }}>
      <span style={{ marginLeft: -6 }}>
        <IconButton icon="chevronLeft" label="Back" variant="plain" size={36} iconSize={24} strokeWidth={2.4} onClick={goBack} />
      </span>
      <AppText as="h1" size={17} weight="bold" color="white">
        Pay for stitching
      </AppText>
    </div>
  );
}

type HeroProps = { avatar: string; payee: string; amount: string; note: string };

/** Payee hero on the gradient: avatar ring · "Paying …" · big amount · note pill. */
export function PaymentHero({ avatar, payee, amount, note }: HeroProps) {
  return (
    <div className="fu" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 16px 22px' }}>
      <Avatar src={avatar} size={54} borderColor={orderColors.white80} borderWidth={3} />
      <AppText size={14} color="white" align="center" style={{ marginTop: 8, opacity: 0.9 }}>
        {`Paying ${payee}`}
      </AppText>
      <AppText size={44} weight="bold" color="white" letterSpacing={-1} style={{ marginTop: 2 }}>
        {amount}
      </AppText>
      <div style={{ padding: '5px 12px', borderRadius: 14, background: orderColors.white16 }}>
        <AppText size={12.5} color="white" align="center">
          {note}
        </AppText>
      </div>
    </div>
  );
}

