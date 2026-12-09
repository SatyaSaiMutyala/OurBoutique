import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { ServiceItem, StatsStrip, type StatItem } from '../../components/booking';
import { InfoBanner, Tabs } from '../../components/common';
import { getBoutique } from '../../data';
import { boutiqueServices, boutiqueTabs, firstOrderPromo, type BoutiqueTab } from '../../data/booking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { createBookingDraft, summarizeBooking, useBooking } from '../../store';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { BoutiqueHero } from './components/BoutiqueHero';

export default function BoutiqueDetailScreen({ navigation, route }: RootStackScreenProps<'BoutiqueDetail'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const boutique = getBoutique(route.params.boutiqueId);
  const [tab, setTab] = useState<BoutiqueTab>('Services');
  const [saved, setSaved] = useState(false);
  const booking = useBooking();
  const { selectBoutique, setQuantity } = booking;

  // The cart belongs to the boutique on screen (a different boutique starts a fresh cart).
  useEffect(() => selectBoutique(boutique.id), [boutique.id, selectBoutique]);
  const isCurrent = booking.draft.boutiqueId === boutique.id;
  const draft = useMemo(() => (isCurrent ? booking.draft : createBookingDraft(boutique.id)), [isCurrent, booking.draft, boutique.id]);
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

  const goToMeasurements = () => {
    if (count === 0) {
      showSnackbar({ message: 'Add at least one service to continue', type: 'error' });
      return;
    }
    navigation.navigate(Routes.Measurements);
  };

  const footer = (
    <StickyFooter caption={caption} value={formatINR(summary.quote.stitching)}>
      <Button
        title="Add measurements"
        iconRight="chevronRight"
        fullWidth={false}
        onPress={goToMeasurements}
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
          setSaved(v => !v);
          showSnackbar({ message: saved ? 'Removed from saved' : 'Saved to your boutiques', type: 'success' });
        }}
        onShare={() => showSnackbar({ message: 'Sharing is coming soon', type: 'info' })}
      />

      <FadeInUp index={1}>
        <StatsStrip stats={stats} />
      </FadeInUp>
      <FadeInUp index={2}>
        <InfoBanner tone="promo" message={firstOrderPromo} />
      </FadeInUp>

      <Tabs tabs={boutiqueTabs.map(t => ({ key: t, label: t }))} value={tab} onChange={setTab} style={styles.tabs} />

      <View style={styles.list}>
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
          ) : (
            <View style={styles.placeholder}>
              <AppText size={14} color="textMuted" align="center">
                {tab} for {boutique.name} will appear here.
              </AppText>
            </View>
          )}
        </ResponsiveContainer>
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  cta: { alignSelf: 'flex-end' },
  tabs: { marginTop: s(8) },
  list: { backgroundColor: colors.surface },
  placeholder: { paddingVertical: s(40), paddingHorizontal: s(24) },
}));
