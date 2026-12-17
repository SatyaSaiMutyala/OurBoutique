import { AppText } from '../../../components';
import { TagChip } from '../../../components/brand';
import { app } from '../../../theme';
import { Avatar } from '../../TrackOrderScreen/components/Avatar';

type Props = { avatar: string; payee: string; amount: string; note: string };

/** Pink amount card: boutique photo · "Paying …" · big serif amount · note tag. */
export function PaymentAmountCard({ avatar, payee, amount, note }: Props) {
  return (
    <section
      aria-label="Amount to pay"
      className="fu"
      style={{
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        borderRadius: 18,
        boxShadow: app.brand.cardShadow,
        padding: '20px 16px 18px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <Avatar src={avatar} size={58} borderColor={app.colors.white} borderWidth={3} style={{ boxShadow: app.brand.cardShadow }} />
      <AppText size={14} color={app.brand.textMuted} align="center" style={{ marginTop: 6 }}>
        {`Paying ${payee}`}
      </AppText>
      <AppText family="serif" size={40} weight="bold" color={app.brand.heading} letterSpacing={-0.5} lineHeight={48}>
        {amount}
      </AppText>
      <TagChip>{note}</TagChip>
    </section>
  );
}
