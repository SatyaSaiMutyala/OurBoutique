import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../components/common';
import { paths } from '../../constants/routes';
import { BellLink } from '../../features/notifications/BellLink';
import { useCart } from '../../store';
import { v2Images } from '../assetsV2';
import { app } from '../theme';
import { AppText } from './AppText';

export type AppHeaderProps = {
  /** Page title under the logo bar ("Book Tailor", "Shop by Category"). Omit on Home/Shop. */
  title?: string;
  subtitle?: string;
  /** Back arrow before the title (default true). Goes back in history, or to `backTo` / home. */
  showBack?: boolean;
  onBack?: () => void;
  backTo?: string;
  /** Right side of the title row ("View All", actions). */
  right?: ReactNode;
  /** Replaces the title row entirely. */
  titleRow?: ReactNode;
  /** Extra content under the title row (search, stepper…), on white. */
  children?: ReactNode;
  /** Kept for API compatibility (tab roots). */
  large?: boolean;
  /** Kept for API compatibility. */
  decoration?: boolean;
  /** Hide the search + bag actions (e.g. checkout). */
  hideActions?: boolean;
};

/** Bag icon with the magenta count badge (design: top-right of every screen). */
export function BagButton() {
  const { count } = useCart();
  return (
    <Link
      to={paths.cart}
      aria-label={count ? `Bag, ${count} item${count === 1 ? '' : 's'}` : 'Bag'}
      className="press"
      style={{ position: 'relative', display: 'inline-flex', padding: 6, color: app.brand.text }}
    >
      <Icon name="bag" size={29} color={app.brand.text} strokeWidth={1.8} />
      {count > 0 && (
        <span
          data-testid="bag-badge"
          style={{
            position: 'absolute',
            top: -1,
            right: -3,
            minWidth: 19,
            height: 19,
            padding: '0 5px',
            boxSizing: 'border-box',
            borderRadius: 10,
            background: app.brand.badge,
            color: '#fff',
            fontFamily: app.fonts.sans,
            fontSize: 11.5,
            fontWeight: 700,
            lineHeight: '19px',
            textAlign: 'center',
            border: '1.5px solid #fff',
          }}
        >
          {count}
        </span>
      )}
    </Link>
  );
}

/**
 * Header of the phone redesign (web/design/mobile-v2): white logo bar with search + bag,
 * then "← Title" (+ right action) on pushed screens. Sticky via AppScreen.
 */
export function AppHeader({ title, subtitle, showBack = true, onBack, backTo, right, titleRow, children, hideActions }: AppHeaderProps) {
  const navigate = useNavigate();
  const goBack =
    onBack ??
    (() => {
      const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (idx > 0) navigate(-1);
      else navigate(backTo ?? '/', { replace: true });
    });

  return (
    <header style={{ background: '#fff', paddingTop: 'env(safe-area-inset-top, 0px)', color: app.brand.text }}>
      <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px 2px 6px' }}>
          <Link to={paths.home} aria-label="My Style Boutique — home" style={{ display: 'inline-flex' }}>
            <img src={v2Images.logo} alt="My Style Boutique" width={146} height={61} style={{ display: 'block', objectFit: 'contain' }} />
          </Link>
          {!hideActions && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Link to={paths.search()} aria-label="Search" className="press" style={{ display: 'inline-flex', padding: 6 }}>
                <Icon name="search" size={27} color={app.brand.text} strokeWidth={1.9} />
              </Link>
              <BellLink size={27} color={app.brand.text} />
              <BagButton />
            </div>
          )}
        </div>
        {titleRow ??
          (title ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 14px 10px 10px' }}>
              {showBack && (
                <button
                  type="button"
                  aria-label="Back"
                  onClick={goBack}
                  className="press"
                  style={{ border: 'none', background: 'transparent', padding: 4, display: 'inline-flex', cursor: 'pointer' }}
                >
                  <Icon name="arrowLeft" size={24} color={app.brand.plum} strokeWidth={2.2} />
                </button>
              )}
              <div style={{ flex: 1, minWidth: 0, paddingLeft: showBack ? 0 : 4 }}>
                <AppText as="h1" size={21} weight="bold" color={app.brand.heading} letterSpacing={-0.2} lines={1}>
                  {title}
                </AppText>
                {subtitle ? (
                  <AppText size={12.5} color={app.brand.textMuted} lines={1} style={{ marginTop: 1 }}>
                    {subtitle}
                  </AppText>
                ) : null}
              </div>
              {right ? <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{right}</div> : null}
            </div>
          ) : null)}
        {children}
      </div>
    </header>
  );
}
