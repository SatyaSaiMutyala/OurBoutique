import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { AppHeader, AppScreen, AppText } from '../../components';
import { PillButton } from '../../components/brand';
import { app } from '../../theme';

type QuickLink = { icon: IconName; label: string; sub: string; to: string };

const QUICK_LINKS: QuickLink[] = [
  { icon: 'scissors', label: 'Book a tailor', sub: 'Doorstep measurements & stitching', to: paths.tailoring },
  { icon: 'bag', label: 'Shop Dresses', sub: 'From top boutiques', to: paths.shop },
  { icon: 'truck', label: 'Track order', sub: 'See where your outfit is', to: paths.trackLatest },
  { icon: 'user', label: 'My Account', sub: 'Orders, measurements & more', to: paths.account() },
];

const gutter = app.brand.gutter;

/** Phone 404 in the redesign's language: pink hero card, serif message, plum pills, quick links card. */
export function NotFoundScreen() {
  return (
    <AppScreen header={<AppHeader title="Page not found" subtitle="Error 404" backTo={paths.home} />} padding={`4px ${gutter}px 28px`}>
      <section
        style={{
          padding: '28px 18px 24px',
          borderRadius: 18,
          background: app.brand.heroPink,
          border: `1px solid ${app.brand.cardBorder}`,
          boxShadow: app.brand.cardShadow,
          textAlign: 'center',
        }}
      >
        <div
          className="pop"
          style={{
            width: 96,
            height: 96,
            margin: '0 auto',
            borderRadius: '50%',
            background: '#fff',
            border: `1px solid ${app.brand.cardBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="hanger" size={50} color={app.brand.plum} strokeWidth={1.6} className="bob" />
        </div>
        <AppText size={12.5} weight="bold" color={app.brand.magenta} letterSpacing={2} className="fu d1" style={{ marginTop: 18 }}>
          ERROR 404
        </AppText>
        <h2
          className="fu d2"
          style={{ margin: '6px 0 0', fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 23, lineHeight: 1.2, color: app.brand.heading }}
        >
          This page went out for alterations
        </h2>
        <AppText size={14} color={app.brand.textMuted} lineHeight={20} className="fu d3" style={{ margin: '8px auto 0', maxWidth: 420 }}>
          The link may be broken or the page may have moved. Let’s get you back to something that fits.
        </AppText>
        <div className="fu d4" style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 420, margin: '20px auto 0' }}>
          <PillButton to={paths.home} icon="home" fullWidth>
            Go home
          </PillButton>
          <PillButton to={paths.tailoring} variant="outline" icon="scissors" fullWidth>
            Find a tailor
          </PillButton>
        </div>
      </section>

      <h2 className="fu d5" style={{ margin: '22px 0 10px', fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 19, color: app.brand.heading }}>
        Popular pages
      </h2>
      <nav
        aria-label="Popular pages"
        className="fu d6"
        style={{ background: '#fff', border: `1px solid ${app.brand.cardBorder}`, borderRadius: 16, boxShadow: app.brand.cardShadow, overflow: 'hidden' }}
      >
        {QUICK_LINKS.map((q, i) => (
          <Link
            key={q.label}
            to={q.to}
            className="press"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 13,
              padding: '12px 14px',
              borderTop: i > 0 ? `1px solid ${app.brand.divider}` : undefined,
              textDecoration: 'none',
            }}
          >
            <span
              aria-hidden
              style={{
                width: 42,
                height: 42,
                flex: '0 0 42px',
                borderRadius: 12,
                background: i % 2 === 0 ? app.brand.chipTile : app.brand.lavenderCard,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={q.icon} size={21} color={app.brand.plum} strokeWidth={1.9} />
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <AppText as="span" size={15} weight="semibold" color={app.brand.text} lines={1} style={{ display: 'block' }}>
                {q.label}
              </AppText>
              <AppText as="span" size={12.5} color={app.brand.textMuted} lines={1} style={{ display: 'block', marginTop: 2 }}>
                {q.sub}
              </AppText>
            </span>
            <Icon name="chevronRight" size={18} color={app.brand.stepIdle} strokeWidth={2} />
          </Link>
        ))}
      </nav>
    </AppScreen>
  );
}
