import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../../components/common';
import { TABS, tabFor, type Tab } from '../tabs';
import { app } from '../theme';

/**
 * Bottom tab bar of the redesign: Home · Tailoring · Shop Dresses (always on a pink pill) · Boutiques · My Account.
 * Active tab = plum icon + label and an underline bar at the bottom edge.
 */
export function BottomTabBar() {
  const { pathname } = useLocation();
  const active = tabFor(pathname);

  const renderTab = (tab: Tab) => {
    const focused = tab.key === active;
    const pill = tab.key === 'shop';
    const color = focused ? app.brand.navActive : app.brand.navInactive;
    return (
      <Link
        key={tab.key}
        to={tab.to}
        aria-current={focused ? 'page' : undefined}
        className="press"
        style={{
          position: 'relative',
          flex: pill ? 1.25 : 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          minHeight: 52,
          margin: pill ? '4px 2px' : 0,
          borderRadius: 14,
          background: pill ? app.brand.navPill : 'transparent',
          textDecoration: 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <Icon
          name={tab.icon}
          size={24}
          color={color}
          fill={focused && tab.key === 'home' ? app.brand.navActive : undefined}
          strokeWidth={1.8}
        />
        <span
          style={{
            fontFamily: app.fonts.sans,
            fontSize: 12,
            fontWeight: focused ? 700 : 500,
            color,
            whiteSpace: 'nowrap',
          }}
        >
          {tab.label}
        </span>
        {focused && (
          <span
            aria-hidden
            style={{
              position: 'absolute',
              bottom: -4,
              left: '18%',
              right: '18%',
              height: 3,
              borderRadius: 3,
              background: app.brand.navActive,
            }}
          />
        )}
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
        alignItems: 'stretch',
        background: '#fff',
        borderTop: `1px solid ${app.brand.divider}`,
        boxShadow: '0 -4px 16px rgba(60,10,50,0.05)',
        padding: '2px 4px',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 6px)',
      }}
    >
      {TABS.map(renderTab)}
    </nav>
  );
}
