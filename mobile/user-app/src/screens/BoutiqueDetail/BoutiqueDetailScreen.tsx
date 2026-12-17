import { useEffect, useMemo, useState } from 'react';
import { Share, View } from 'react-native';
import { AppText, Button, Icon, ProgressBar } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { ServiceItem, StatsStrip, type StatItem } from '../../components/booking';
import { InfoBanner, Tabs } from '../../components/common';
import { getBoutique } from '../../data';
import { boutiqueServices, firstOrderPromo, type BoutiqueTab } from '../../data/booking';
import { getBoutiqueGallery } from '../../data/boutiqueGallery';
import { boutiqueAbout, boutiqueReviews, ratingBreakdown } from '../../data/boutiqueInfo';
import { KeyValueRow } from '../../components/orders';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { createBookingDraft, summarizeBooking, useAccount, useBooking } from '../../store';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { BoutiqueHero } from './components/BoutiqueHero';
import { PhotoGallery } from './components/PhotoGallery';
import { PhotoViewer } from './components/PhotoViewer';

/** Photos lead (explore-style gallery), services come second. */
const TABS: BoutiqueTab[] = ['Photos', 'Services', 'Reviews', 'About'];

export default function BoutiqueDetailScreen({ navigation, route }: RootStackScreenProps<'BoutiqueDetail'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const boutique = getBoutique(route.params.boutiqueId);
  const serviceId = route.params.serviceId;
  // From a category tile the services lead (that service is already in the cart).
  const [tab, setTab] = useState<BoutiqueTab>(serviceId ? 'Services' : 'Photos');
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const photos = useMemo(() => getBoutiqueGallery(boutique.id), [boutique.id]);
  const { isSaved, toggleSavedBoutique } = useAccount();
  const saved = isSaved(boutique.id);
  const booking = useBooking();
  const { selectBoutique, setQuantity } = booking;

  // The cart belongs to the boutique on screen (a different boutique starts a fresh cart).
  useEffect(() => selectBoutique(boutique.id, serviceId), [boutique.id, serviceId, selectBoutique]);
  const isCurrent = booking.draft.boutiqueId === boutique.id;
  const draft = useMemo(
    () => (isCurrent ? booking.draft : createBookingDraft(boutique.id, serviceId)),
    [isCurrent, booking.draft, boutique.id, serviceId],
  );
  const reviews = useMemo(() => boutiqueReviews(boutique), [boutique]);
  const about = useMemo(() => boutiqueAbout(boutique), [boutique]);
  const summary = useMemo(() => (isCurrent ? booking.summary : summarizeBooking(draft)), [isCurrent, booking.summary, draft]);
  const { count } = summary;
  const quantities = draft.quantities;

  const stats: StatItem[] = [
    { value: boutique.rating.toFixed(1), label: `${boutique.reviews} reviews`, icon: 'star' },
    { value: `${boutique.distanceKm.toFixed(1)} km`, label: 'Distance' },
    { value: boutique.deliveryDays, label: 'Delivery' },
    { value: boutique.visit.replace(/^Visit\s+/i, '').replace(/^./, c => c.toUpperCase()), label: 'Home visit' },
  ];

  const shortName = boutique.name.replace(/\s+Boutique$/i, '');
  const caption = `${count} ${count === 1 ? 'item' : 'items'} · ${shortName}`;

  // Away from the service list with an empty cart, the CTA leads to the services first.
  const chooseServicesFirst = count === 0 && tab !== 'Services';

  // Measurements are taken by the tailor at the home visit, so booking goes straight to the design.
  const onContinue = () => {
    if (chooseServicesFirst) {
      setTab('Services');
      return;
    }
    if (count === 0) {
      showSnackbar({ message: 'Add at least one service to continue', type: 'error' });
      return;
    }
    navigation.navigate(Routes.ChooseDesign);
  };

  const footer = (
    <StickyFooter caption={caption} value={formatINR(summary.quote.stitching)}>
      <Button
        title={chooseServicesFirst ? 'Choose services' : 'Continue'}
        iconRight="chevronRight"
        fullWidth={false}
        onPress={onContinue}
        style={styles.cta}
      />
    </StickyFooter>
  );

  return (
    <Screen footer={footer} constrain={false}>
      <BoutiqueHero
        image={boutique.cover ?? boutique.image}
        title={boutique.name}
        subtitle={`${boutique.tagline} · ${boutique.address}`}
        saved={saved}
        onBack={() => navigation.goBack()}
        onToggleSave={() => {
          const nowSaved = toggleSavedBoutique(boutique.id);
          showSnackbar({ message: nowSaved ? 'Saved to your boutiques' : 'Removed from saved', type: 'success' });
        }}
        onShare={() =>
          Share.share({
            message: `${boutique.name} · ${boutique.tagline} · ${boutique.rating.toFixed(1)}★ — book a free home visit on My Style Boutique`,
          }).catch(() => showSnackbar({ message: 'Could not open share sheet', type: 'error' }))
        }
      />

      <FadeInUp index={1}>
        <StatsStrip stats={stats} />
      </FadeInUp>
      <FadeInUp index={2}>
        <InfoBanner tone="promo" message={firstOrderPromo} />
      </FadeInUp>

      <Tabs tabs={TABS.map(t => ({ key: t, label: t }))} value={tab} onChange={setTab} style={styles.tabs} />

      <View style={styles.list}>
        {tab === 'Photos' ? (
          // Edge to edge, also on tablets (4 columns there).
          <PhotoGallery photos={photos} onOpen={setViewerIndex} />
        ) : (
          <ResponsiveContainer>
            {tab === 'Services' ? (
              boutiqueServices.map(service => (
                <ServiceItem
                  key={service.id}
                  service={service}
                  quantity={quantities[service.id] ?? 0}
                  onChangeQuantity={q => setQuantity(service.id, q)}
                />
              ))
            ) : tab === 'Reviews' ? (
              <View style={styles.pane}>
                <View style={styles.ratingSummary}>
                  <View style={styles.ratingBig}>
                    <AppText size={34} weight="bold">
                      {boutique.rating.toFixed(1)}
                    </AppText>
                    <AppText size={12.5} color="textMuted">
                      {`${boutique.reviews} reviews`}
                    </AppText>
                  </View>
                  <View style={styles.bars}>
                    {ratingBreakdown.map((share, i) => (
                      <View key={i} style={styles.barRow}>
                        <AppText size={12} color="textMuted" style={styles.barLabel}>
                          {`${5 - i}★`}
                        </AppText>
                        <ProgressBar progress={share} height={6} style={styles.bar} />
                      </View>
                    ))}
                  </View>
                </View>
                {reviews.map(r => (
                  <View key={r.id} style={styles.review}>
                    <View style={styles.reviewHead}>
                      <AppText size={14} weight="bold" style={styles.flex}>
                        {r.name}
                      </AppText>
                      <Icon name="star" size={14} color="star" fill="star" />
                      <AppText size={13} weight="bold">
                        {String(r.rating)}
                      </AppText>
                    </View>
                    <AppText size={12} color="textMuted">
                      {`${r.item} · ${r.date}`}
                    </AppText>
                    <AppText size={13.5} color="textBody" style={styles.reviewText}>
                      {r.text}
                    </AppText>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.pane}>
                {about.map(row => (
                  <KeyValueRow key={row.label} label={row.label} value={row.value} />
                ))}
              </View>
            )}
          </ResponsiveContainer>
        )}
      </View>

      {viewerIndex !== null ? (
        <PhotoViewer photos={photos} initialIndex={viewerIndex} boutiqueName={boutique.name} onClose={() => setViewerIndex(null)} />
      ) : null}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  cta: { alignSelf: 'flex-end' },
  tabs: { marginTop: s(8) },
  list: { backgroundColor: colors.surface },
  pane: { paddingVertical: s(12), paddingHorizontal: s(16) },
  ratingSummary: { flexDirection: 'row', alignItems: 'center', gap: s(18), paddingBottom: s(12) },
  ratingBig: { alignItems: 'center' },
  bars: { flex: 1, gap: s(4) },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: s(8) },
  barLabel: { width: s(24) },
  bar: { flex: 1 },
  review: { paddingVertical: s(12), borderTopWidth: 1, borderTopColor: colors.border, gap: s(2) },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: s(4) },
  flex: { flex: 1 },
  reviewText: { marginTop: s(4) },
}));
