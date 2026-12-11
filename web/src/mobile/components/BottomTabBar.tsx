import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../../components/common';
import { paths } from '../../constants/routes';
import { normalizePath, TABS, type Tab } from '../tabs';
import { app } from '../theme';

/** The app's bottom tab bar with the raised gradient "Book" button in the middle. */
export function BottomTabBar() {
  const { pathname } = useLocation();
  const current = normalizePath(pathname);

  const renderTab = (tab: Tab) => {
    const focused = current === tab.to;
    const color = focused ? app.colors.primary : app.colors.textSubtle;
    return (
      <Link
        key={tab.to}
        to={tab.to}
        replace
        aria-current={focused ? 'page' : undefined}
        className="press"
        style={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          paddingTop: 8,
          textDecoration: 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        {focused && (
          <span
            aria-hidden
            style={{
              position: 'absolute',
              top: 0,
              width: 28,
              height: 3,
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
              background: app.colors.primary,
            }}
          />
        )}
        <Icon name={tab.icon} size={23} color={color} />
        <span style={{ fontFamily: app.fonts.sans, fontSize: 11.5, fontWeight: focused ? 700 : 500, color }}>{tab.label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="App tabs"
      data-testid="bottom-tab-bar"
      style={{
        position: 'sticky',
        bottom: 0,
        zIndex: 40,
        display: 'flex',
        alignItems: 'flex-start',
        background: app.colors.surface,
        borderTop: `1px solid ${app.colors.border}`,
        boxShadow: app.shadows.tabBar,
        padding: '0 6px',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)',
      }}
    >
      {renderTab(TABS[0])}
      {renderTab(TABS[1])}
      <Link
        to={paths.boutiques}
        aria-label="Book stitching"
        className="press"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
          marginTop: -26,
          textDecoration: 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <span
          className="shine"
          style={{
            width: 58,
            height: 58,
            borderRadius: 29,
            border: `4px solid ${app.colors.white}`,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: app.gradients.button,
            boxShadow: app.shadows.fab,
          }}
        >
          <Icon name="scissors" size={26} color="white" strokeWidth={2} />
        </span>
        <span style={{ fontFamily: app.fonts.sans, fontSize: 11.5, fontWeight: 700, color: app.colors.primary }}>Book</span>
      </Link>
      {renderTab(TABS[2])}
      {renderTab(TABS[3])}
    </nav>
  );
}
