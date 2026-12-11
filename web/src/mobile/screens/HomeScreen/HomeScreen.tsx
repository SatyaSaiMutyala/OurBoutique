import { useMediaQuery } from '@mui/material';
import { paths } from '../../../constants/routes';
import { addresses } from '../../../data/user';
import { homePromos } from '../../../data/home';
import { boutiques } from '../../../data/boutiques';
import { useSnackbar } from '../../../components/feedback';
import { useAuth, useOrders } from '../../../store';
import { appImages } from '../../assets';
import { AppScreen } from '../../components';
import { ActionTile } from './components/ActionTile';
import { BoutiqueCard } from './components/BoutiqueCard';
import { HomeHeader } from './components/HomeHeader';
import { OrderStatusBanner } from './components/OrderStatusBanner';
import { PromoBanner } from './components/PromoBanner';
import { Section } from './components/Section';
import { fadeInUp } from './components/anim';
import { STITCHING_CATEGORIES, QUICK_ACTIONS } from './homeData';
import { liveSpotlight, spotlightCopy, spotlightProgress, spotlightTo } from './spotlight';

const TABLET = '(min-width: 600px)';
const fastrackPromo = homePromos[0];

/** Customer app Home: header · live order strip · categories · promo · quick actions · top boutiques. */
export function HomeScreen() {
  const tablet = useMediaQuery(TABLET, { noSsr: true });
  const { showInfo } = useSnackbar();
  const { user } = useAuth();
  const { spotlight: storeSpotlight } = useOrders();
  const spotlight = liveSpotlight(storeSpotlight);
  const address = addresses.find(a => a.isDefault) ?? addresses[0];
  const copy = spotlight ? spotlightCopy(spotlight) : null;

  const header = (
    <HomeHeader
      title={`Hi ${user.name}`}
      avatar={appImages.people.priya}
      address={address}
      notificationsTo={spotlight ? paths.track(spotlight.id) : null}
      onLocationPress={() => showInfo('Changing your location is coming soon')}
      onNotificationsPress={() => showInfo('No new notifications')}
      onHelpPress={() => showInfo('Help & support is coming soon')}
      onVoicePress={() => showInfo('Voice search is coming soon')}
    />
  );

  return (
    <AppScreen header={header} padding="0 0 16px">
      {spotlight && copy && (
        <OrderStatusBanner
          title={copy.title}
          actionLabel={copy.action}
          progress={spotlightProgress(spotlight)}
          to={spotlightTo(spotlight)}
        />
      )}

      <Section title="Book stitching" actionLabel="See all" actionTo={paths.boutiques} first>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${tablet ? 8 : 4}, minmax(0, 1fr))`, rowGap: 16 }}>
          {STITCHING_CATEGORIES.map((c, i) => (
            <ActionTile
              key={c.id}
              label={c.name}
              to={c.to}
              image={c.image}
              icon={c.icon}
              tint={c.tint}
              iconColor={c.iconColor}
              tileSize={54}
              gap={6}
              className={fadeInUp(i + 1)}
            />
          ))}
        </div>
      </Section>

      <PromoBanner
        title={fastrackPromo.title}
        subtitle="Perfect fit in 24 working hours"
        ctaLabel="Book for +₹300"
        image={appImages.banners.fastrack}
        to={fastrackPromo.to}
        imageWidth={tablet ? 160 : 110}
      />

      <Section title="Quick actions" animateIndex={1}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', rowGap: 18 }}>
          {QUICK_ACTIONS.map((a, i) => (
            <ActionTile key={a.id} label={a.label} to={a.to} icon={a.icon} badge={a.badge} className={fadeInUp(i + 1)} />
          ))}
        </div>
      </Section>

      <Section title="Top boutiques near you" actionLabel="View all" actionTo={paths.boutiques} animateIndex={2}>
        <div
          className="no-scrollbar"
          style={{ display: 'flex', gap: 10, overflowX: 'auto', marginRight: -16, WebkitOverflowScrolling: 'touch' }}
        >
          {boutiques.map(b => (
            <BoutiqueCard key={b.id} boutique={b} width={tablet ? 180 : 150} />
          ))}
          <span aria-hidden style={{ flex: `0 0 6px` }} />
        </div>
      </Section>
    </AppScreen>
  );
}
