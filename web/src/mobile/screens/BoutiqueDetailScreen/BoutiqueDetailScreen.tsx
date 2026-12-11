import { useEffect, useId, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { DEFAULT_QUANTITIES } from '../../../data/booking';
import { findBoutique } from '../../../data/boutiques';
import { useBooking } from '../../../store';
import type { Boutique } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { AppButton, AppHeader, AppScreen, AppText, StickyFooter } from '../../components';
import { app } from '../../theme';
import { boutiqueCover } from '../BoutiquesScreen/boutiqueImages';
import { BoutiqueHero } from './components/BoutiqueHero';
import { PromoStrip } from './components/PromoStrip';
import { ServiceItem } from './components/ServiceItem';
import { StatsStrip, type StatItem } from './components/StatsStrip';
import { AboutPanel, PhotosPanel, ReviewsPanel } from './components/TabPanels';
import { Tabs } from './components/Tabs';

const TABS = ['Services', 'Reviews', 'Photos', 'About'] as const;
type BoutiqueTab = (typeof TABS)[number];

const COUPON = 'FIRST100';

/** Boutique & services: hero · stats · FIRST100 · tabs (services with ADD / stepper) · sticky "Add measurements". */
export function BoutiqueDetailScreen() {
  const { boutiqueId } = useParams();
  const boutique = findBoutique(boutiqueId);
  return boutique ? <BoutiqueView key={boutique.id} boutique={boutique} /> : <BoutiqueNotFound />;
}

function BoutiqueNotFound() {
  return (
    <AppScreen header={<AppHeader title="Boutique not found" backTo={paths.boutiques} />}>
      <div
        className="fu"
        style={{
          marginTop: 24,
          padding: '32px 20px',
          borderRadius: 16,
          background: app.colors.surface,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          textAlign: 'center',
        }}
      >
        <span
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            background: app.colors.tintPink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="store" size={28} color={app.colors.primary} />
        </span>
        <AppText as="h2" size={18} weight="bold" style={{ marginTop: 8 }}>
          We couldn’t find this boutique
        </AppText>
        <AppText size={14} color="textMuted" lineHeight={20}>
          This boutique may have moved or the link is incorrect. Pick one from the boutiques near you.
        </AppText>
        <div style={{ marginTop: 12 }}>
          <AppButton to={paths.boutiques} size="md" fullWidth={false} iconRight="chevronRight">
            Browse boutiques
          </AppButton>
        </div>
      </div>
    </AppScreen>
  );
}

function BoutiqueView({ boutique: b }: { boutique: Boutique }) {
  const navigate = useNavigate();
  const { showError, showInfo, showSuccess } = useSnackbar();
  const { draft, summary, selectBoutique, setQty, patch } = useBooking();
  const [tab, setTab] = useState<BoutiqueTab>('Services');
  const [saved, setSaved] = useState(false);
  const tabsId = useId();

  // The cart belongs to the boutique on screen (a different boutique starts a fresh cart).
  useEffect(() => {
    selectBoutique(b.id);
  }, [b.id, selectBoutique]);
  const isCurrent = draft.boutiqueId === b.id;
  const quantities = isCurrent ? draft.quantities : DEFAULT_QUANTITIES;
  const count = isCurrent ? summary.itemCount : b.services.reduce((n, s) => n + (quantities[s.id] ?? 0), 0);
  const stitching = isCurrent
    ? summary.quote.stitching
    : b.services.reduce((sum, s) => sum + (quantities[s.id] ?? 0) * s.price, 0);

  const stats: StatItem[] = [
    { value: b.rating.toFixed(1), label: `${b.reviewsLabel} reviews`, icon: 'star' },
    { value: `${b.distanceKm.toFixed(1)} km`, label: 'Distance' },
    { value: b.deliveryDays, label: 'Delivery' },
    { value: b.homeVisitToday ? 'Today' : 'Tomorrow', label: 'Home visit' },
  ];

  const shortName = b.name.replace(/\s+Boutique$/i, '');
  const caption = `${count} ${count === 1 ? 'item' : 'items'} · ${shortName}`;
  const couponSaved = draft.couponCode === COUPON;

  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(paths.boutiques, { replace: true });
  };

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: b.name, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        showSuccess('Link copied');
      } else {
        showInfo('Sharing is coming soon');
      }
    } catch {
      /* Share sheet dismissed. */
    }
  };

  const goToMeasurements = () => {
    if (count === 0) {
      showError('Add at least one service to continue');
      return;
    }
    navigate(paths.book);
  };

  const footer = (
    <StickyFooter caption={caption} value={formatINR(stitching)}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <AppButton iconRight="chevronRight" fullWidth={false} onClick={goToMeasurements}>
          Add measurements
        </AppButton>
      </div>
    </StickyFooter>
  );

  return (
    <AppScreen footer={footer} constrain={false} padding="0 0 16px">
      <BoutiqueHero
        image={boutiqueCover(b)}
        title={b.name}
        subtitle={`${b.tags.join(' & ')} · ${b.address}`}
        saved={saved}
        onBack={goBack}
        onToggleSave={() => {
          setSaved(v => !v);
          showSuccess(saved ? 'Removed from saved' : 'Saved to your boutiques');
        }}
        onShare={() => void onShare()}
      />

      <StatsStrip stats={stats} className="fu d1" />
      <PromoStrip
        className="fu d2"
        message={`${COUPON}: ₹100 off on your first order`}
        saved={couponSaved}
        ariaLabel={couponSaved ? `${COUPON} saved` : `Save coupon ${COUPON}: ₹100 off your first order`}
        onSave={() => {
          patch({ couponCode: COUPON });
          showSuccess(`${COUPON} saved — ₹100 off at checkout`);
        }}
      />

      <Tabs tabs={[...TABS]} value={tab} onChange={setTab} idPrefix={tabsId} />

      <div
        role="tabpanel"
        id={`${tabsId}-panel`}
        aria-labelledby={`${tabsId}-tab-${tab}`}
        style={{ background: app.colors.surface }}
      >
        <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
          {tab === 'Services' &&
            b.services.map(s => (
              <ServiceItem key={s.id} service={s} quantity={quantities[s.id] ?? 0} onChangeQuantity={q => setQty(s.id, q)} />
            ))}
          {tab === 'Reviews' && <ReviewsPanel boutique={b} />}
          {tab === 'Photos' && <PhotosPanel boutique={b} />}
          {tab === 'About' && <AboutPanel boutique={b} />}
        </div>
      </div>
    </AppScreen>
  );
}
