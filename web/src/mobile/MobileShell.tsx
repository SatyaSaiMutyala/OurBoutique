import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageLoader } from '../components/feedback/PageLoader';
import { ScrollToTop } from '../components/layout/ScrollToTop';
import { BottomTabBar } from './components/BottomTabBar';
import { showsTabBar } from './tabs';
import { app } from './theme';

/**
 * Phone-width shell: no marquee / site header / footer — each screen brings its own app header,
 * and tab roots get the app's bottom tab bar (Home · Orders · Book · Rewards · Account).
 */
export default function MobileShell() {
  const { pathname } = useLocation();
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
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      {showsTabBar(pathname) && <BottomTabBar />}
    </div>
  );
}
