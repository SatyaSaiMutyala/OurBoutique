import { useEffect, useId, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Box } from '@mui/material';
import { BoutiqueLogo, BrandStepper, LocationLine, ProductTile, RatingLine, TAILOR_STEPS, TagChip } from '../../components/brand';
import { Button, Card, Icon } from '../../components/common';
import { PageLoader, useSnackbar } from '../../components/feedback';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { PRODUCTS } from '../../data/shop';
import { BoutiqueGallery } from '../../features/boutiques/components/BoutiqueGallery';
import { useBoutiquePage } from '../../features/boutiques/hooks/useBoutiquePage';
import { VerifiedTailor } from '../../features/boutiques/components/BoutiqueListCard';
import { BoutiqueReviews } from '../../features/boutiques/components/BoutiqueReviews';
import { BoutiqueStats } from '../../features/boutiques/components/BoutiqueStats';
import { BoutiqueTabs } from '../../features/boutiques/components/BoutiqueTabs';
import { ServiceRow } from '../../features/boutiques/components/ServiceRow';
import { YourOrderBar, YourOrderCard } from '../../features/boutiques/components/YourOrder';
import { boutiqueCover } from '../../mobile/screens/BoutiquesScreen/boutiqueImages';
import { useBooking, useSavedBoutiques } from '../../store';
import { brand, colors, fonts } from '../../theme/tokens';
import type { Boutique } from '../../types/models';
import { shareOrCopy } from '../../utils/contact';
import { formatCount, formatINR } from '../../utils/format';

const COUPON = 'FIRST100';

/** Photos first (default), then Services; Shop only when the boutique sells ready-made dresses (same as the app). */
type BoutiqueTab = 'Photos' | 'Services' | 'Shop' | 'Reviews' | 'About';
const ALL_TABS: BoutiqueTab[] = ['Photos', 'Services', 'Shop', 'Reviews', 'About'];

const iconButton = {
  width: 44,
  height: 44,
  borderRadius: '50%',
  border: `1px solid ${brand.cardBorder}`,
  background: colors.white,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
} as const;

/**
 * Boutique & services (redesign, step 1 "Select Tailor" of the tailoring flow): stepper · lavender header card
 * (cover · crest · name · ★ · 📍 · Verified Tailor · tags · stats · FIRST100) · tabs (Photos reels grid → Services
 * with ADD / stepper → Shop → Reviews → About) · sticky "Your order" card with Continue → /book.
 */
export function BoutiqueDetail() {
  const { boutiqueId } = useParams();
  const { boutique, loading } = useBoutiquePage(boutiqueId);
  if (loading) return <PageLoader />;
  return boutique ? <BoutiqueView key={boutique.id} boutique={boutique} /> : <BoutiqueNotFound />;
}

function BoutiqueNotFound() {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: paths.home }, { label: 'Boutiques', to: paths.boutiques }, { label: 'Not found' }]} />
      <section className="wrap" style={{ paddingTop: 28, paddingBottom: 80 }}>
        <Card tint className="fu" sx={{ p: { xs: '32px 20px', md: '56px 32px' }, textAlign: 'center' }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              mx: 'auto',
              borderRadius: '50%',
              background: brand.pinkCard,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="store" size={30} color={brand.plum} />
          </Box>
          <Box component="h1" sx={{ m: '16px 0 6px', fontFamily: fonts.heading, fontSize: { xs: 26, md: 32 }, fontWeight: 700, color: brand.heading }}>
            Boutique not found
          </Box>
          <Box component="p" sx={{ m: '0 0 22px', fontSize: 15, color: colors.textMuted }}>
            This boutique may have moved or the link is incorrect. Pick one from the boutiques near you.
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button to={paths.boutiques} size="md" endIcon="arrowRight">
              Browse boutiques
            </Button>
          </Box>
        </Card>
      </section>
    </>
  );
}

function BoutiqueView({ boutique: b }: { boutique: Boutique }) {
  const { draft, summary, selectBoutique, setQty, patch } = useBooking();
  const { showError, showSuccess } = useSnackbar();
  const [params] = useSearchParams();
  const savedBoutiques = useSavedBoutiques();
  const saved = savedBoutiques.has(b.id);
  /** Style picked on Book Tailor (`?style=`) — preselected and highlighted when this boutique offers it. */
  const style = params.get('style') ?? undefined;
  const pickedService = b.services.find(s => s.id === style)?.id;
  const products = useMemo(() => PRODUCTS.filter(p => p.boutiqueId === b.id), [b.id]);
  const tabs = products.length ? ALL_TABS : ALL_TABS.filter(t => t !== 'Shop');
  const requested = tabs.find(t => t.toLowerCase() === params.get('tab')?.toLowerCase());
  const [tab, setTab] = useState<BoutiqueTab>(requested ?? 'Photos');
  const tabsId = useId();
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    selectBoutique(b.id, pickedService);
  }, [b.id, pickedService, selectBoutique]);

  const count = summary.itemCount;
  const countLabel = `${count} ${count === 1 ? 'item' : 'items'} selected`;
  const total = formatINR(summary.quote.stitching);
  const visitLabel = b.homeVisitToday ? 'Home visit today from 4:00 PM' : 'Next home visit tomorrow from 10:00 AM';
  const couponSaved = draft.couponCode === COUPON;

  const showServices = () => {
    setTab('Services');
    tabsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    document.getElementById(`${tabsId}-tab-Services`)?.focus({ preventScroll: true });
  };

  const onContinue = (e: MouseEvent<HTMLElement>) => {
    if (count === 0) {
      e.preventDefault();
      showError('Add at least one item to continue');
      showServices();
    }
  };

  const saveCoupon = () => {
    patch({ couponCode: COUPON });
    showSuccess(`${COUPON} saved — ₹100 off at checkout`);
  };

  const toggleSave = () => {
    // Saved to the account (the heart turns at once); logged out → asks to log in.
    if (savedBoutiques.toggle(b.id)) showSuccess(saved ? 'Removed from saved' : 'Saved to your boutiques');
  };

  const onShare = () =>
    shareOrCopy({
      title: b.name,
      text: `${b.name} · ${b.area}, Hyderabad`,
      url: `${window.location.origin}${paths.boutique(b.id)}`,
      onCopied: () => showSuccess('Boutique link copied'),
      onError: showError,
    });

  const aboutRows = [
    { label: 'Owner', value: b.owner },
    { label: 'Address', value: b.address },
    { label: 'Since', value: String(b.since) },
    { label: 'Orders done', value: formatCount(b.ordersDone) },
    { label: 'On time', value: `${b.onTimePct}%` },
    { label: 'Delivery', value: b.deliveryDays },
  ];

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: paths.home }, { label: 'Boutiques', to: paths.boutiques }, { label: b.name }]} />

      <section className="wrap" style={{ paddingTop: 18 }}>
        <Box className="fu" sx={{ maxWidth: 620, mx: 'auto', mb: 2.5 }}>
          <BrandStepper steps={TAILOR_STEPS} active={0} />
        </Box>

        {/* Header card: cover · crest + name · rating · area · verified · tags · stats · FIRST100 */}
        <Card tint className="fu d1" sx={{ p: { xs: 2, md: 2.5 } }}>
          <GridContainer spacing={{ xs: 2, md: 3 }} sx={{ alignItems: 'stretch' }}>
            <GridItem size={{ xs: 12, md: 5 }}>
              <Box sx={{ position: 'relative', height: '100%', minHeight: 240, borderRadius: '14px', overflow: 'hidden', background: brand.chipTile }}>
                <img
                  src={boutiqueCover(b)}
                  alt={`Inside ${b.name}`}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                {b.offer && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: brand.magenta,
                      color: colors.white,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {b.offer}
                  </span>
                )}
              </Box>
            </GridItem>
            <GridItem size={{ xs: 12, md: 7 }} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                <BoutiqueLogo name={b.name} size={76} />
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Box
                    component="h1"
                    sx={{ m: 0, fontFamily: fonts.heading, fontSize: { xs: 26, md: 34 }, fontWeight: 700, lineHeight: 1.15, color: brand.heading }}
                  >
                    {b.name}
                  </Box>
                  <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={15.5} />
                  <LocationLine size={15}>{`${b.address} · ${b.distanceKm.toFixed(1)} km`}</LocationLine>
                  <VerifiedTailor size={15} />
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <button
                    type="button"
                    aria-label={saved ? 'Remove from saved' : 'Save'}
                    aria-pressed={saved}
                    onClick={toggleSave}
                    className="press"
                    style={iconButton}
                  >
                    <Icon name="heart" size={20} color={saved ? brand.magenta : brand.plum} fill={saved ? brand.magenta : 'none'} />
                  </button>
                  <button type="button" aria-label="Share" onClick={() => void onShare()} className="press" style={iconButton}>
                    <Icon name="send" size={19} color={brand.plum} />
                  </button>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {b.fastrack ? <TagChip>⚡ Fastrack</TagChip> : null}
                {b.tags.map(t => (
                  <TagChip key={t}>{t}</TagChip>
                ))}
                <TagChip>{`by ${b.owner} · since ${b.since}`}</TagChip>
              </Box>
              <BoutiqueStats boutique={b} />
              {/* FIRST100 — tap to save the coupon for checkout */}
              <Box
                component="button"
                type="button"
                onClick={saveCoupon}
                aria-label={couponSaved ? `${COUPON} saved` : `Save coupon ${COUPON}: ₹100 off your first order`}
                className="press"
                sx={{
                  mt: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  p: '12px 16px',
                  border: `1.5px dashed ${brand.magenta}`,
                  borderRadius: '14px',
                  background: brand.pinkCard,
                  color: brand.heading,
                  fontFamily: 'inherit',
                  fontWeight: 600,
                  fontSize: 15,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <Icon name="tag" size={20} color={brand.magenta} />
                <span style={{ flex: 1 }}>{COUPON} — ₹100 off your first order with this boutique</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13.5, fontWeight: 700, color: brand.magenta }}>
                  {couponSaved ? (
                    <>
                      <Icon name="check" size={16} color={brand.magenta} strokeWidth={2.4} />
                      Saved
                    </>
                  ) : (
                    'Save'
                  )}
                </span>
              </Box>
            </GridItem>
          </GridContainer>
        </Card>
      </section>

      <Box component="section" className="wrap" sx={{ pt: { xs: 3, md: 3.5 }, pb: { xs: 4, md: 10 } }}>
        <GridContainer spacing={{ xs: 3, md: 3.75 }}>
          <GridItem size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
            <div ref={tabsRef} style={{ scrollMarginTop: 110 }}>
              <BoutiqueTabs tabs={tabs} value={tab} onChange={setTab} idPrefix={tabsId} counts={{ Shop: products.length, Services: b.services.length }} />
            </div>
            <Box role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-tab-${tab}`} sx={{ pt: 3 }}>
              {tab === 'Photos' && <BoutiqueGallery photos={b.gallery} name={b.name} />}

              {tab === 'Services' && (
                <Box component="section" aria-labelledby="services-title">
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', justifyContent: 'space-between', alignItems: 'flex-end', mb: 1.5 }}>
                    <Box component="h2" id="services-title" sx={{ m: 0, fontFamily: fonts.heading, fontSize: 24, fontWeight: 700, color: brand.heading }}>
                      Services &amp; prices
                    </Box>
                    <span style={{ fontSize: 13.5, color: colors.textMuted }}>Final price confirmed at home visit</span>
                  </Box>
                  <Card sx={{ overflow: 'hidden' }}>
                    {b.services.map(s => (
                      <ServiceRow
                        key={s.id}
                        service={s}
                        qty={draft.quantities[s.id] ?? 0}
                        onChange={q => setQty(s.id, q)}
                        highlighted={s.id === pickedService}
                      />
                    ))}
                  </Card>
                </Box>
              )}

              {tab === 'Shop' && (
                <Box component="section" aria-labelledby="shop-title">
                  <Box sx={{ mb: 2 }}>
                    <Box component="h2" id="shop-title" sx={{ m: 0, fontFamily: fonts.heading, fontSize: 24, fontWeight: 700, color: brand.heading }}>
                      Ready-made dresses
                    </Box>
                    <span style={{ fontSize: 14.5, color: colors.textMuted }}>
                      From {b.name} · free delivery, no platform fee
                    </span>
                  </Box>
                  <Box
                    role="list"
                    aria-label="Dresses from this boutique"
                    sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5 }}
                  >
                    {products.map((p, i) => (
                      <div key={p.id} role="listitem" className={`fu d${Math.min(i + 1, 9)}`} style={{ minWidth: 0 }}>
                        <ProductTile product={p} />
                      </div>
                    ))}
                  </Box>
                </Box>
              )}

              {tab === 'Reviews' && <BoutiqueReviews boutiqueId={b.id} rating={b.rating} reviewsLabel={b.reviewsLabel} />}

              {tab === 'About' && (
                <Box component="section" aria-labelledby="about-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box component="h2" id="about-title" sx={{ m: 0, fontFamily: fonts.heading, fontSize: 24, fontWeight: 700, color: brand.heading }}>
                    About {b.name}
                  </Box>
                  <Card tint sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
                    <img
                      src={b.ownerAvatar}
                      alt={`${b.owner}, owner`}
                      style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${brand.pinkCard}` }}
                    />
                    <div>
                      <b style={{ fontSize: 17, color: brand.heading }}>{b.owner}</b>
                      <div style={{ fontSize: 14, color: colors.textMuted }}>Owner · Verified Tailor</div>
                    </div>
                  </Card>
                  <Card sx={{ p: '4px 20px' }}>
                    <Box component="dl" sx={{ m: 0 }}>
                      {aboutRows.map((r, i) => (
                        <Box
                          key={r.label}
                          sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1.5, borderTop: i ? `1px solid ${brand.divider}` : 'none' }}
                        >
                          <Box component="dt" sx={{ fontSize: 14.5, color: colors.textMuted }}>
                            {r.label}
                          </Box>
                          <Box component="dd" sx={{ m: 0, fontSize: 14.5, fontWeight: 600, color: colors.text, textAlign: 'right' }}>
                            {r.value}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Card>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {b.tags.map(t => (
                      <TagChip key={t}>{t}</TagChip>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          </GridItem>

          <GridItem size={{ md: 4 }} sx={{ display: { xs: 'none', md: 'block' } }}>
            <YourOrderCard countLabel={countLabel} total={total} visitLabel={visitLabel} onContinue={onContinue} />
          </GridItem>
        </GridContainer>
      </Box>

      <YourOrderBar countLabel={countLabel} total={total} onContinue={onContinue} />
    </>
  );
}
