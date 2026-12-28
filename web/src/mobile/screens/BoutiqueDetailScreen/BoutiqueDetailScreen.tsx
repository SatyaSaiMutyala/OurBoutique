import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { PageLoader, useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { DEFAULT_QUANTITIES } from '../../../data/booking';
import { PRODUCTS } from '../../../data/shop';
import { useBoutiquePage } from '../../../features/boutiques/hooks/useBoutiquePage';
import { useBooking, useSavedBoutiques } from '../../../store';
import type { Boutique } from '../../../types/models';
import { shareOrCopy } from '../../../utils/contact';
import { formatINR } from '../../../utils/format';
import { AppHeader, AppScreen, IconButton, StickyFooter } from '../../components';
import { BoutiqueLogo, BrandStepper, LocationLine, PillButton, RatingLine, TAILOR_STEPS, TagChip } from '../../components/brand';
import { app } from '../../theme';
import { boutiqueCover } from '../BoutiquesScreen/boutiqueImages';
import { VerifiedLine } from '../TailoringScreen/components/VerifiedLine';
import { PromoStrip } from './components/PromoStrip';
import { ServiceItem } from './components/ServiceItem';
import { StatsStrip, type StatItem } from './components/StatsStrip';
import { AboutPanel, PhotosPanel, ReviewsPanel, ShopPanel } from './components/TabPanels';
import { Tabs } from './components/Tabs';

/** Photos first (default), then Services; Shop only when the boutique sells ready-made dresses. */
type BoutiqueTab = 'Photos' | 'Services' | 'Shop' | 'Reviews' | 'About';

const COUPON = 'FIRST100';

/**
 * Boutique & services (step 1 of the tailoring flow): stepper · cover · logo, name, rating, area, Verified Tailor, tags ·
 * stats · FIRST100 · tabs (Photos reel grid → Services with ADD / stepper → Shop → Reviews → About) · sticky footer: "Choose services" (Photos tab, empty cart → Services tab) or "Continue" (→ booking; the tailor
 * measures at the home visit, so there is no measurements step).
 */
export function BoutiqueDetailScreen() {
  const { boutiqueId } = useParams();
  const { boutique, loading } = useBoutiquePage(boutiqueId);
  if (loading) return <PageLoader />;
  return boutique ? <BoutiqueView key={boutique.id} boutique={boutique} /> : <BoutiqueNotFound />;
}

function BoutiqueNotFound() {
  return (
    <AppScreen header={<AppHeader title="Boutique not found" backTo={paths.boutiques} />} padding={`16px ${app.brand.gutter}px 24px`}>
      <div
        className="fu"
        style={{
          padding: '28px 20px',
          borderRadius: 16,
          background: app.brand.lavenderCard,
          border: `1px solid ${app.brand.cardBorder}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          textAlign: 'center',
          fontFamily: app.fonts.sans,
        }}
      >
        <span style={{ width: 64, height: 64, borderRadius: 32, background: app.brand.pinkCard, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="store" size={28} color={app.brand.plum} />
        </span>
        <h2 style={{ margin: '8px 0 0', fontFamily: app.fonts.serif, fontSize: 20, color: app.brand.heading }}>We couldn’t find this boutique</h2>
        <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', color: app.brand.textMuted }}>
          This boutique may have moved or the link is incorrect. Pick one from the boutiques near you.
        </p>
        <div style={{ marginTop: 12 }}>
          <PillButton to={paths.boutiques}>Browse boutiques</PillButton>
        </div>
      </div>
    </AppScreen>
  );
}

function BoutiqueView({ boutique: b }: { boutique: Boutique }) {
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { draft, summary, selectBoutique, setQty, patch } = useBooking();
  const [params] = useSearchParams();
  const savedBoutiques = useSavedBoutiques();
  const saved = savedBoutiques.has(b.id);
  /** Style picked on Book Tailor (`?style=`) — preselected and highlighted when this boutique offers it. */
  const pickedService = b.services.find(s => s.id === params.get('style'))?.id;
  const products = useMemo(() => PRODUCTS.filter(p => p.boutiqueId === b.id), [b.id]);
  const tabs: BoutiqueTab[] = products.length ? ['Photos', 'Services', 'Shop', 'Reviews', 'About'] : ['Photos', 'Services', 'Reviews', 'About'];
  // `?tab=services|shop|…` opens that tab (e.g. "Edit items" on the review screen, "Shop" on boutique cards).
  const requested = tabs.find(t => t.toLowerCase() === params.get('tab')?.toLowerCase());
  const [tab, setTab] = useState<BoutiqueTab>(requested ?? 'Photos');
  const tabsId = useId();
  const tabsRef = useRef<HTMLDivElement>(null);

  // The cart belongs to the boutique on screen (a different boutique starts a fresh cart).
  useEffect(() => {
    selectBoutique(b.id, pickedService);
  }, [b.id, pickedService, selectBoutique]);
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

  const onShare = () =>
    shareOrCopy({
      title: b.name,
      text: `${b.name} · ${b.area}, Hyderabad`,
      url: `${window.location.origin}${paths.boutique(b.id)}`,
      onCopied: () => showSuccess('Boutique link copied'),
      onError: showError,
    });

  const chooseServices = tab === 'Photos' && count === 0;

  const showServices = () => {
    setTab('Services');
    tabsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    document.getElementById(`${tabsId}-tab-Services`)?.focus({ preventScroll: true });
  };

  const onContinue = () => {
    if (chooseServices) {
      showServices();
      return;
    }
    if (count === 0) {
      showError('Add at least one service to continue');
      return;
    }
    navigate(paths.book);
  };

  const footer = (
    <StickyFooter caption={caption} value={formatINR(stitching)}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <PillButton onClick={onContinue} style={{ minWidth: 168 }}>
          {chooseServices ? 'Choose services' : 'Continue'}
        </PillButton>
      </div>
    </StickyFooter>
  );

  const toggleSave = () => {
    // Saved to the account (the heart turns at once); logged out → asks to log in.
    if (savedBoutiques.toggle(b.id)) showSuccess(saved ? 'Removed from saved' : 'Saved to your boutiques');
  };

  const header = (
    <AppHeader
      title={b.name}
      backTo={paths.boutiques}
      right={
        <>
          <IconButton
            icon="heart"
            label={saved ? 'Remove from saved' : 'Save'}
            variant="plain"
            size={34}
            color={saved ? app.brand.magenta : app.brand.plum}
            fill={saved ? app.brand.magenta : undefined}
            pressed={saved}
            onClick={toggleSave}
          />
          <IconButton icon="send" label="Share" variant="plain" size={34} color={app.brand.plum} onClick={() => void onShare()} />
        </>
      }
    />
  );

  const gutter = { padding: `0 ${app.brand.gutter}px` };

  return (
    <AppScreen header={header} footer={footer} padding="0 0 16px">
      <div className="fu" style={{ margin: '2px 20px 12px' }}>
        <BrandStepper steps={TAILOR_STEPS} active={0} />
      </div>

      <div style={gutter}>
        <div className="fu d1" style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', boxShadow: app.brand.cardShadow }}>
          <img
            src={boutiqueCover(b)}
            alt={`Inside ${b.name}`}
            style={{ width: '100%', height: 170, objectFit: 'cover', display: 'block', background: app.brand.chipTile }}
          />
          {b.offer ? (
            <span
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                padding: '4px 10px',
                borderRadius: 999,
                background: app.brand.magenta,
                color: '#fff',
                fontFamily: app.fonts.sans,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {b.offer}
            </span>
          ) : null}
        </div>

        <div className="fu d2" style={{ display: 'flex', gap: 12, marginTop: 12, alignItems: 'flex-start' }}>
          <BoutiqueLogo name={b.name} size={60} />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <p style={{ margin: 0, fontFamily: app.fonts.sans, fontWeight: 700, fontSize: 19, lineHeight: 1.2, color: app.brand.heading }}>{b.name}</p>
            <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={14} />
            <LocationLine size={13.5}>{`${b.address} · ${b.distanceKm.toFixed(1)} km`}</LocationLine>
            <VerifiedLine size={13.5} />
          </div>
        </div>
        <div className="fu d2" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {b.fastrack ? <TagChip>⚡ Fastrack</TagChip> : null}
          {b.tags.map(t => (
            <TagChip key={t}>{t}</TagChip>
          ))}
        </div>

        <StatsStrip stats={stats} className="fu d3" />
        <PromoStrip
          className="fu d4"
          message={`${COUPON}: ₹100 off on your first order`}
          saved={couponSaved}
          ariaLabel={couponSaved ? `${COUPON} saved` : `Save coupon ${COUPON}: ₹100 off your first order`}
          onSave={() => {
            patch({ couponCode: COUPON });
            showSuccess(`${COUPON} saved — ₹100 off at checkout`);
          }}
        />
      </div>

      <div ref={tabsRef} style={{ marginTop: 8, scrollMarginTop: 120 }}>
        <Tabs tabs={tabs} value={tab} onChange={setTab} idPrefix={tabsId} />
      </div>

      <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-tab-${tab}`}>
        {tab === 'Photos' && <PhotosPanel boutique={b} />}
        <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
          {tab === 'Services' && (
            <div style={gutter}>
              {b.services.map(s => (
                <ServiceItem
                  key={s.id}
                  service={s}
                  quantity={quantities[s.id] ?? 0}
                  onChangeQuantity={q => setQty(s.id, q)}
                  highlighted={s.id === pickedService}
                />
              ))}
            </div>
          )}
          {tab === 'Shop' && <ShopPanel products={products} />}
          {tab === 'Reviews' && <ReviewsPanel boutique={b} />}
          {tab === 'About' && <AboutPanel boutique={b} />}
        </div>
      </div>
    </AppScreen>
  );
}
