import { Suspense } from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { colors, fonts } from '../../theme/tokens';
import MobileShell from '../../mobile/MobileShell';
import { useIsMobile } from '../../mobile/useIsMobile';
import { PageLoader } from '../feedback/PageLoader';
import { useStartupPending } from '../../services/startup/startupContext';
import { AnnouncementBar } from './AnnouncementBar';
import { ScrollToTop } from './ScrollToTop';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/**
 * Page shell from the design: marquee · header · page · footer on white.
 * At phone widths the site becomes the customer app instead (app headers + bottom tab bar).
 */
export default function AppLayout() {
  const isMobile = useIsMobile();
  // Header and footer from the first moment; the page itself once the settings, boutiques and account are in.
  const pending = useStartupPending();
  if (isMobile) return <MobileShell />;
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: colors.page,
        fontFamily: fonts.body,
        color: colors.text,
        overflowX: 'clip',
      }}
    >
      <ScrollToTop />
      <AnnouncementBar />
      <SiteHeader />
      <Box component="main" sx={{ flex: 1 }}>
        <Suspense fallback={<PageLoader />}>{pending ? <PageLoader /> : <Outlet />}</Suspense>
      </Box>
      <SiteFooter />
    </Box>
  );
}
