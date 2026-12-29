import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageLoader } from '../components/feedback/PageLoader';
import { ScrollToTop } from '../components/layout/ScrollToTop';
import { useStartupPending } from '../services/startup/startupContext';
import { BottomTabBar } from './components/BottomTabBar';
import { showsTabBar } from './tabs';
import { app } from './theme';

/**
 * Phone-width shell: no marquee / site header / footer — each screen brings its own app header,
 * and tab roots get the app's bottom tab bar (Home · Orders · Book · Rewards · Account).
 */
export default function MobileShell() {
  const { pathname } = useLocation();
  // Tab bar from the first moment; the screen itself once the settings, boutiques and account are in.
  const pending = useStartupPending();
  return (
    <div
      data-testid="mobile-shell"
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        background: app.colors.background,
        fontFamily: app.fonts.sans,
        color: app.colors.text,
        overflowX: 'clip',
      }}
    >
      <ScrollToTop />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Suspense fallback={<PageLoader />}>{pending ? <PageLoader /> : <Outlet />}</Suspense>
      </main>
      {showsTabBar(pathname) && <BottomTabBar />}
    </div>
  );
}
