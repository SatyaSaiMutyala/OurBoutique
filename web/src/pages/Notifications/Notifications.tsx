import { Box } from '@mui/material';
import { SectionTitle } from '../../components/brand';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { paths } from '../../constants/routes';
import { NotificationList } from '../../features/notifications';

/** Desktop "Notifications" (/notifications): updates on her orders, newest first. */
export function Notifications() {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: paths.home }, { label: 'My Account', to: paths.account() }, { label: 'Notifications' }]} />
      <Box component="section" className="wrap" sx={{ pt: 3, pb: 10, maxWidth: 760 }}>
        <SectionTitle as="h1" subtitle="Updates on your bookings and dress orders">
          Notifications
        </SectionTitle>
        <NotificationList />
      </Box>
    </>
  );
}
