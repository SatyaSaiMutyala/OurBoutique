import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { AppButton, AppHeader, AppScreen, AppText } from '../../../components';
import { app } from '../../../theme';

/** Unknown order id (e.g. another account's booking) — same message as the website. */
export function OrderNotFound() {
  return (
    <AppScreen header={<AppHeader title="Order not found" backTo={paths.home} />}>
      <div
        className="fu"
        style={{
          background: app.colors.surface,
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
            background: app.colors.tintPink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="search" size={30} color={app.colors.primary} strokeWidth={1.8} />
        </span>
        <AppText size={15} color="textBody" lineHeight={22}>
          We couldn’t find this booking. It may belong to another account — your bookings are listed under My orders.
        </AppText>
        <AppButton to={paths.account('orders')} iconRight="chevronRight" style={{ marginTop: 4 }}>
          Go to my orders
        </AppButton>
      </div>
    </AppScreen>
  );
}
