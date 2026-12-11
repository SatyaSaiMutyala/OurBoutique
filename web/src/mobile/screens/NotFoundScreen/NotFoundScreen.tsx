import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { AppButton, AppHeader, AppScreen, AppText } from '../../components';
import { app } from '../../theme';

type QuickLink = { icon: IconName; label: string; sub: string; to: string };

const QUICK_LINKS: QuickLink[] = [
  { icon: 'truck', label: 'Track order', sub: 'See where your outfit is', to: paths.trackLatest },
  { icon: 'sparkle', label: 'Festive Edit', sub: 'Bridal & festive looks', to: paths.festive },
  { icon: 'user', label: 'My account', sub: 'Orders, measurements & more', to: paths.account() },
];

/** App-styled 404 for unknown routes on phones. */
export function NotFoundScreen() {
  return (
    <AppScreen header={<AppHeader title="Page not found" subtitle="Error 404" backTo={paths.home} />} padding={0}>
      <section style={{ background: app.colors.surface, padding: '32px 20px 24px', textAlign: 'center' }}>
        <div
          className="pop"
          style={{
            width: 104,
            height: 104,
            margin: '0 auto',
            borderRadius: '50%',
            background: app.colors.tintPink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="hanger" size={56} color={app.colors.primaryDark} strokeWidth={1.6} className="bob" />
        </div>
        <AppText size={13} weight="bold" color="accent" letterSpacing={2} className="fu d1" style={{ marginTop: 20 }}>
          ERROR 404
        </AppText>
        <AppText as="h2" size={22} weight="bold" className="fu d2" style={{ marginTop: 6 }}>
          This page went out for alterations
        </AppText>
        <AppText size={14} color="textMuted" lineHeight={21} className="fu d3" style={{ margin: '8px auto 0', maxWidth: 420 }}>
          The link may be broken or the page may have moved. Let’s get you back to something that fits.
        </AppText>
        <div className="fu d4" style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 420, margin: '22px auto 0' }}>
          <AppButton to={paths.home} iconLeft="home">
            Go home
          </AppButton>
          <AppButton to={paths.boutiques} variant="outline" size="md" iconLeft="search" shine={false}>
            Find a tailor
          </AppButton>
        </div>
      </section>
      <nav aria-label="Popular pages" className="fu d5" style={{ marginTop: 8, background: app.colors.surface }}>
        {QUICK_LINKS.map((q, i) => (
          <Link
            key={q.label}
            to={q.to}
            className="press"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px 16px',
              borderTop: i > 0 ? `1px solid ${app.colors.border}` : undefined,
              textDecoration: 'none',
            }}
          >
            <span
              aria-hidden
              style={{
                width: 44,
                height: 44,
                flex: '0 0 44px',
                borderRadius: 14,
                background: app.colors.tintPink,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={q.icon} size={22} color={app.colors.primary} strokeWidth={1.9} />
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <AppText as="span" size={15} weight="semibold" lines={1} style={{ display: 'block' }}>
                {q.label}
              </AppText>
              <AppText as="span" size={12.5} color="textMuted" lines={1} style={{ display: 'block', marginTop: 2 }}>
                {q.sub}
              </AppText>
            </span>
            <Icon name="chevronRight" size={18} color={app.colors.textPlaceholder} strokeWidth={2} />
          </Link>
        ))}
      </nav>
    </AppScreen>
  );
}
