import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { AppHeader, AppScreen, AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';

/** Unknown order id (e.g. another account's booking) — same message as the website. */
export function OrderNotFound() {
  return (
    <AppScreen header={<AppHeader title="Order not found" backTo={paths.home} />} padding={`16px ${app.brand.gutter}px 24px`}>
      <div
        className="fu"
        style={{
          background: app.brand.lavenderCard,
          border: `1px solid ${app.brand.cardBorder}`,
          borderRadius: 16,
          padding: '28px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          textAlign: 'center',
        }}
      >
        <span
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            background: app.brand.pinkCard,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="search" size={30} color={app.brand.plum} strokeWidth={1.8} />
        </span>
        <AppText size={15} color={app.brand.text} lineHeight={22}>
          We couldn’t find this booking. It may belong to another account — your bookings are listed under My orders.
        </AppText>
        <PillButton to={paths.account('orders')} style={{ marginTop: 4 }}>
          Go to my orders
        </PillButton>
      </div>
    </AppScreen>
  );
}
