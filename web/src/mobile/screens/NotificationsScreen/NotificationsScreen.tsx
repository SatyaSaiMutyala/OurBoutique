import { paths } from '../../../constants/routes';
import { NotificationList } from '../../../features/notifications';
import { AppHeader, AppScreen } from '../../components';
import { app } from '../../theme';

/** "Notifications" (/notifications, header bell): updates on her orders, newest first. */
export function NotificationsScreen() {
  return (
    <AppScreen header={<AppHeader title="Notifications" backTo={paths.home} />} padding={`4px ${app.brand.gutter}px 24px`}>
      <NotificationList />
    </AppScreen>
  );
}
