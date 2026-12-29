import { useEffect, useMemo, useState } from 'react';
import { Image, Share, View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { BoutiqueLogo, BrandStepper, EmptyState, LocationLine, PillButton, RatingLine, TagChip, TAILOR_STEPS, VerifiedLine } from '../../components/brand';
import { AppText, IconButton, Tabs } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { FIRST_ORDER_COUPON, servicesFor, type BoutiqueTab } from '../../data/booking';
import type { GalleryPhoto } from '../../data/boutiqueGallery';
import { useBoutiquePage } from '../../hooks/useBoutiquePage';
import { products as allProducts } from '../../data/shop';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { createBookingDraft, summarizeBooking, useAccount, useBooking } from '../../store';
import { brand, createStyles } from '../../theme';
import type { Boutique } from '../../types/models';
import { formatINR } from '../../utils/format';
import { AboutPanel, ReviewsPanel, ShopPanel } from './components/InfoPanels';
import { PhotoGallery } from './components/PhotoGallery';
import { PhotoViewer } from './components/PhotoViewer';
import { PromoStrip } from './components/PromoStrip';
import { ServiceItem } from './components/ServiceItem';
import { StatsStrip, type StatItem } from './components/StatsStrip';
import { ShimmerGroup } from '../../components/feedback/Shimmer';
import { BoutiqueDetailSkeleton } from '../../components/feedback/skeletons';

type Props = RootStackScreenProps<'BoutiqueDetail'>;

/** Boutique & services — step 1 of the tailoring flow (Photos → Services → Shop → Reviews → About). */
export default function BoutiqueDetailScreen(props: Props) {
  const goToTab = useGoToTab();
  const { boutique, photos, loading } = useBoutiquePage(props.route.params.boutiqueId);
  if (loading) {
    return (
      <Screen header={<AppHeader title="" />}>
        <ShimmerGroup label="Loading the boutique">
          <BoutiqueDetailSkeleton />
        </ShimmerGroup>
      </Screen>
    );
  }
  if (!boutique) {
    return (
      <Screen header={<AppHeader title="Boutique not found" />}>
        <EmptyState icon="store" title="We couldn’t find this boutique" message="This boutique may have moved. Pick one from the boutiques near you.">
          <PillButton title="Browse boutiques" onPress={() => goToTab(Routes.Boutiques)} />
        </EmptyState>
      </Screen>
    );
  }
  return <BoutiqueView key={boutique.id} {...props} boutique={boutique} photos={photos} />;
}

function BoutiqueView({ navigation, route, boutique, photos }: Props & { boutique: Boutique; photos: GalleryPhoto[] }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { serviceId, tab: requestedTab } = route.params;
  const products = useMemo(() => allProducts.filter(p => p.boutiqueId === boutique.id), [boutique.id]);
  // Shop only when the boutique sells ready-made dresses.
  const tabs: BoutiqueTab[] = products.length ? ['Photos', 'Services', 'Shop', 'Reviews', 'About'] : ['Photos', 'Services', 'Reviews', 'About'];
  const [tab, setTab] = useState<BoutiqueTab>(requestedTab ?? (serviceId ? 'Services' : 'Photos'));
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  // The boutique changes when its latest prices arrive.
  const services = useMemo(() => servicesFor(boutique.id), [boutique]);
  const { isSaved, toggleSavedBoutique, profile } = useAccount();
  const saved = isSaved(boutique.id);
  const booking = useBooking();
  const { selectBoutique, setQuantity, applyCoupon } = booking;

  // The cart belongs to the boutique on screen (a different boutique starts a fresh cart).
  useEffect(() => selectBoutique(boutique.id, serviceId), [boutique.id, serviceId, selectBoutique]);
  const isCurrent = booking.draft.boutiqueId === boutique.id;
  const draft = useMemo(
    () => (isCurrent ? booking.draft : createBookingDraft(boutique.id, serviceId)),
    [isCurrent, booking.draft, boutique.id, serviceId],
  );
  const summary = useMemo(() => (isCurrent ? booking.summary : summarizeBooking(draft, profile.rewardsBalance)), [isCurrent, booking.summary, draft, profile.rewardsBalance]);
  const { count } = summary;

  const stats: StatItem[] = [
    { value: boutique.rating.toFixed(1), label: `${boutique.reviews} reviews`, icon: 'star' },
    { value: `${boutique.distanceKm.toFixed(1)} km`, label: 'Distance' },
    { value: boutique.deliveryDays, label: 'Delivery' },
    { value: boutique.homeVisitToday ? 'Today' : 'Tomorrow', label: 'Home visit' },
  ];

  // Away from the service list with an empty cart, the CTA leads to the services first.
  const chooseServicesFirst = count === 0 && tab !== 'Services';

  // Measurements are taken by the tailor at the home visit, so booking goes straight to the design.
  const onContinue = () => {
    if (chooseServicesFirst) return setTab('Services');
    if (count === 0) return showSnackbar({ message: 'Add at least one service to continue', type: 'error' });
    navigation.navigate(Routes.ChooseDesign);
  };

  const saveCoupon = async () => {
    const error = await applyCoupon(FIRST_ORDER_COUPON);
    showSnackbar(error ? { message: error, type: 'error' } : { message: `${FIRST_ORDER_COUPON} saved — ₹100 off at checkout`, type: 'success' });
  };

  const share = () =>
    Share.share({ message: `${boutique.name} · ${boutique.area}, Hyderabad · ${boutique.rating.toFixed(1)}★ — book a free home visit on My Style Boutique` }).catch(() =>
      showSnackbar({ message: 'Could not open share sheet', type: 'error' }),
    );

  return (
    <Screen
      constrain={false}
      header={
        <AppHeader
          title={boutique.name}
          right={
            <>
              <IconButton
                icon="heart"
                variant="plain"
                size={34}
                accessibilityLabel={saved ? 'Remove from saved' : 'Save'}
                color={saved ? brand.magenta : brand.plum}
                fill={saved ? brand.magenta : undefined}
                onPress={() => showSnackbar({ message: toggleSavedBoutique(boutique.id) ? 'Saved to your boutiques' : 'Removed from saved', type: 'success' })}
              />
              <IconButton icon="send" variant="plain" size={34} accessibilityLabel="Share" color={brand.plum} onPress={share} />
            </>
          }
        />
      }
      footer={
        <StickyFooter caption={`${count} ${count === 1 ? 'item' : 'items'} · ${boutique.name.replace(/\s+Boutique$/i, '')}`} value={formatINR(summary.quote.stitching)}>
          <PillButton title={chooseServicesFirst ? 'Choose services' : 'Continue'} onPress={onContinue} style={styles.cta} />
        </StickyFooter>
      }
    >
      <ResponsiveContainer>
        <FadeInUp style={styles.stepper}>
          <BrandStepper steps={TAILOR_STEPS} active={0} />
        </FadeInUp>
        <View style={styles.gutter}>
          <FadeInUp index={1} style={styles.coverWrap}>
            <Image source={boutique.cover ?? boutique.image} style={styles.cover} resizeMode="cover" accessibilityLabel={`Inside ${boutique.name}`} />
            {boutique.offer ? (
              <View style={styles.offer}>
                <AppText size={12} weight="bold" color="white">
                  {boutique.offer}
                </AppText>
              </View>
            ) : null}
          </FadeInUp>

          <FadeInUp index={2}>
            <View style={styles.identity}>
              <BoutiqueLogo name={boutique.name} size={60} />
              <View style={styles.identityText}>
                <AppText size={19} weight="bold" color={brand.heading}>
                  {boutique.name}
                </AppText>
                <RatingLine rating={boutique.rating} reviews={boutique.reviews} size={14} />
                <LocationLine size={13.5}>{`${boutique.address} · ${boutique.distanceKm.toFixed(1)} km`}</LocationLine>
                <VerifiedLine size={13.5} />
              </View>
            </View>
            <View style={styles.tags}>
              {boutique.fastrack ? <TagChip label="⚡ Fastrack" /> : null}
              {boutique.tags.map(t => (
                <TagChip key={t} label={t} />
              ))}
            </View>
          </FadeInUp>
          <FadeInUp index={3}>
            <StatsStrip stats={stats} />
          </FadeInUp>
          <FadeInUp index={4}>
            <PromoStrip message={`${FIRST_ORDER_COUPON}: ₹100 off on your first order`} saved={draft.couponCode === FIRST_ORDER_COUPON} onSave={saveCoupon} />
          </FadeInUp>
        </View>
      </ResponsiveContainer>

      <Tabs tabs={tabs.map(t => ({ key: t, label: t }))} value={tab} onChange={setTab} style={styles.tabs} />

      {tab === 'Photos' ? (
        // Edge to edge, also on tablets (4 columns there).
        <PhotoGallery photos={photos} onOpen={setViewerIndex} />
      ) : (
        <ResponsiveContainer>
          {tab === 'Services' ? (
            <View style={styles.gutter}>
              {services.map(service => (
                <ServiceItem
                  key={service.id}
                  service={service}
                  quantity={draft.quantities[service.id] ?? 0}
                  onChangeQuantity={q => setQuantity(service.id, q)}
                  highlighted={service.id === serviceId}
                />
              ))}
            </View>
          ) : tab === 'Shop' ? (
            <ShopPanel products={products} />
          ) : tab === 'Reviews' ? (
            <ReviewsPanel boutique={boutique} />
          ) : (
            <AboutPanel boutique={boutique} />
          )}
        </ResponsiveContainer>
      )}

      {viewerIndex !== null ? (
        <PhotoViewer photos={photos} initialIndex={viewerIndex} boutiqueName={boutique.name} onClose={() => setViewerIndex(null)} />
      ) : null}
    </Screen>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  cta: { alignSelf: 'flex-end', minWidth: s(168) },
  stepper: { marginTop: s(2), marginHorizontal: s(20), marginBottom: s(12) },
  gutter: { paddingHorizontal: s(brand.gutter) },
  coverWrap: { borderRadius: s(16), backgroundColor: brand.chipTile, ...shadows.brandCard },
  cover: { width: '100%', height: s(170), borderRadius: s(16) },
  offer: { position: 'absolute', top: s(10), left: s(10), paddingVertical: s(4), paddingHorizontal: s(10), borderRadius: 999, backgroundColor: brand.magenta },
  identity: { flexDirection: 'row', alignItems: 'flex-start', gap: s(12), marginTop: s(12) },
  identityText: { flex: 1, minWidth: 0, gap: s(3) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(10) },
  tabs: { marginTop: s(8) },
}));
