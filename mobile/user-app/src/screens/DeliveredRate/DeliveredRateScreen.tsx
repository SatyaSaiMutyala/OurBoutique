import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { PillButton } from '../../components/brand';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { ADVANCE_PCT } from '../../contract';
import { SuccessHero, withOrder } from '../../components/orders';
import { ratingDefaults, ratingLabels, ratingTags } from '../../data/payments';
import { useOrders } from '../../store';
import { orderTotal } from '../../utils/orders';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import type { Order } from '../../types/models';
import { createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { scratchUpTo } from '../../data/rewards';
import { RatingCard } from './components/RatingCard';
import { ScratchCardBanner } from './components/ScratchCardBanner';

function DeliveredRateContent({ navigation, order }: RootStackScreenProps<'DeliveredRate'> & { order: Order }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { rateOrder } = useOrders();
  const [rating, setRating] = useState(ratingDefaults.rating);
  const [tags, setTags] = useState<number[]>(ratingDefaults.tags);

  const leaveTo = useCallback(
    (name: 'Orders' | 'Rewards') => navigation.reset({ index: 1, routes: [{ name: Routes.MainTabs, params: { screen: Routes.Account } }, { name }] }),
    [navigation],
  );
  const goToOrders = useCallback(() => leaveTo(Routes.Orders), [leaveTo]);

  // The order is complete — back leaves the flow instead of returning to "Confirm delivery".
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goToOrders();
      return true;
    });
    return () => sub.remove();
  }, [navigation, goToOrders]);

  const toggleTag = (i: number) => setTags(prev => (prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]));

  /** Rating unlocks the scratch card; "View" on the banner rates too and opens Rewards. */
  const [sending, setSending] = useState(false);
  const submit = async (then: 'Orders' | 'Rewards' = Routes.Orders) => {
    if (!rating) {
      showSnackbar({ message: 'Tap a star to rate your experience', type: 'info' });
      return;
    }
    if (sending) return;
    if (!order.rated) {
      setSending(true);
      const saved = await rateOrder(order.id, rating, tags.map(i => ratingTags[i]).filter(Boolean).join(', ') || undefined);
      setSending(false);
      // The snackbar already says why it couldn't be saved.
      if (!saved) return;
    }
    leaveTo(then);
    showSnackbar({ message: `Thanks for rating ${order.boutique}! Your scratch card is in Rewards`, type: 'success' });
  };

  return (
    <Screen
      gutter
      contentStyle={styles.content}
      header={<AppHeader title="Order delivered" subtitle={`Order #${order.id} · ${order.item}`} onBack={goToOrders} />}
      footer={
        <StickyFooter>
          <PillButton title="Submit Rating" fullWidth size="lg" icon="star" onPress={() => submit()} />
        </StickyFooter>
      }
    >
      <SuccessHero
        title="Your outfit has arrived!"
        amount={formatINR(orderTotal(order))}
        caption={`Order #${order.id} complete · ${ADVANCE_PCT}% advance + ${order.balance?.method === 'cash' ? 'cash' : 'online'} balance`}
      />
      <FadeInUp index={4} style={styles.gap}>
        <RatingCard
          avatar={order.boutiqueImage}
          boutique={order.boutique}
          rating={rating}
          onRate={setRating}
          label={ratingLabels[rating]}
          tags={ratingTags}
          selectedTags={tags}
          onToggleTag={toggleTag}
        />
      </FadeInUp>
      <FadeInUp index={5} style={styles.gap}>
        <ScratchCardBanner
          title="You won a scratch card!"
          subtitle={`Rate to unlock up to ${scratchUpTo()}`}
          onView={() => submit(Routes.Rewards)}
        />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(14) },
  gap: { marginTop: s(14) },
}));

/** Waits for the order (her list loads after login) before showing it. */
export default withOrder(DeliveredRateContent);
