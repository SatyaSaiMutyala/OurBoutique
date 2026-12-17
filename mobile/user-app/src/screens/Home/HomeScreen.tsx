import { ScrollView, View } from 'react-native';
import { createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { ActionTile, Section } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { ResponsiveGrid, Screen } from '../../components/layout';
import { BoutiqueCard, HomeHeader, OrderStatusBanner, PromoBanner } from '../../components/home';
import { useSnackbar } from '../../components/feedback';
import { boutiques, currentUser, promoSlides, quickActions, stitchingCategories } from '../../data';
import type { QuickAction } from '../../data/home';
import { Routes, type MainTabScreenProps } from '../../navigation';
import { useAccount, useOrders } from '../../store';
import { formatINR } from '../../utils/format';
import { orderStage, orderTotal, pickSpotlightOrder, stageIndex, workProgress } from '../../utils/orders';
import type { Order } from '../../types/models';

/** Home banner copy for the order that needs attention. */
function spotlightCopy(order: Order) {
  switch (orderStage(order)) {
    case 'paymentDue':
      return { title: `#${order.id} measured · pay ${formatINR(orderTotal(order))}`, action: 'Pay' };
    case 'outForDelivery':
      return { title: `#${order.id} is out for delivery`, action: 'Track' };
    case 'requested':
      return { title: `Waiting for ${order.boutique} to accept`, action: 'View' };
    case 'visitScheduled':
      return { title: `Tailor visit ${order.visit.date} · ${order.visit.time}`, action: 'View' };
    default:
      return { title: `#${order.id} is being stitched`, action: 'Track' };
  }
}

/** Banner progress: steps of the Track header, or the partner's work progress while stitching. */
function spotlightProgress(order: Order) {
  const work = workProgress(order);
  if (work) return (2 + work.progress / 100) / 5;
  return (stageIndex(orderStage(order)) + 1) / 5;
}

export default function HomeScreen({ navigation }: MainTabScreenProps<'Home'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { showSnackbar } = useSnackbar();
  const { orders } = useOrders();
  const { profile, selectedAddress } = useAccount();
  const spotlight = pickSpotlightOrder(orders);

  const goBoutiques = () => navigation.navigate(Routes.Boutiques);
  const goTrack = () =>
    spotlight ? navigation.navigate(Routes.TrackOrder, { orderId: spotlight.id }) : navigation.navigate(Routes.Orders);
  const onSpotlightPress = () => {
    if (!spotlight) return;
    if (orderStage(spotlight) === 'paymentDue') navigation.navigate(Routes.Payment, { orderId: spotlight.id });
    else goTrack();
  };

  const onQuickAction = (action: QuickAction) => {
    switch (action.id) {
      case 'home-visit':
        // A home visit is booked with a boutique — pick one first.
        return navigation.navigate(Routes.Boutiques);
      case 'upload-design':
        return navigation.navigate(Routes.ChooseDesign);
      case 'measurements':
        return navigation.navigate(Routes.MyMeasurements);
      case 'rewards':
        return navigation.navigate(Routes.Rewards);
    }
  };

  return (
    <Screen
      header={
        <HomeHeader
          user={{ ...currentUser, name: profile.name }}
          address={selectedAddress}
          hasNotifications={!!spotlight}
          onAvatarPress={() => navigation.navigate(Routes.Account)}
          onLocationPress={() => navigation.navigate(Routes.Addresses, { pick: true })}
          onNotificationsPress={goTrack}
          onHelpPress={() => navigation.navigate(Routes.Help)}
          onSearchPress={goBoutiques}
          onVoicePress={() => showSnackbar({ message: 'Voice search is coming soon', type: 'info' })}
        />
      }
    >
      {spotlight && (
        <OrderStatusBanner
          title={spotlightCopy(spotlight).title}
          actionLabel={spotlightCopy(spotlight).action}
          progress={spotlightProgress(spotlight)}
          onPress={onSpotlightPress}
        />
      )}

      <Section title="Book stitching" actionLabel="See all" onActionPress={goBoutiques} first>
        <ResponsiveGrid columns={{ phone: 4, tablet: 8 }} rowGap={16}>
          {stitchingCategories.map((category, i) => (
            <FadeInUp key={category.id} index={i + 1}>
              <ActionTile
                label={category.name}
                image={category.image}
                icon={category.icon}
                tint={category.tint}
                iconColor={category.iconColor}
                tileSize={54}
                onPress={() => navigation.navigate(Routes.Boutiques, { category: category.id })}
                style={styles.categoryTile}
              />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      </Section>

      <PromoBanner
        slides={promoSlides}
        onPress={slide => navigation.navigate(Routes.Boutiques, slide.id === 'fastrack' ? { category: 'fastrack' } : undefined)}
      />

      <Section title="Quick actions" animateIndex={1}>
        <ResponsiveGrid columns={4} rowGap={18}>
          {quickActions.map((action, i) => (
            <FadeInUp key={action.id} index={i + 1}>
              <ActionTile label={action.label} icon={action.icon} badge={action.badge} onPress={() => onQuickAction(action)} />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      </Section>

      <Section title="Top boutiques near you" actionLabel="View all" onActionPress={goBoutiques} animateIndex={2}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.carousel}
          contentContainerStyle={styles.carouselContent}
        >
          {boutiques.map(b => (
            <BoutiqueCard
              key={b.id}
              boutique={b}
              width={select({ phone: 150, tablet: 180 })}
              onPress={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: b.id })}
            />
          ))}
          <View style={styles.carouselEnd} />
        </ScrollView>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  categoryTile: { gap: s(6) },
  carousel: { marginRight: -s(16) },
  carouselContent: { gap: s(10) },
  carouselEnd: { width: s(6) },
}));
