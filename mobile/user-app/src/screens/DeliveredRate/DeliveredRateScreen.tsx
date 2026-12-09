import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { Button } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { SuccessHero } from '../../components/orders';
import { ratingDefaults, ratingLabels, ratingTags } from '../../data/payments';
import { useOrder, useOrders } from '../../store';
import { orderTotal } from '../../utils/orders';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { RatingCard } from './components/RatingCard';
import { ScratchCardBanner } from './components/ScratchCardBanner';

export default function DeliveredRateScreen({ navigation, route }: RootStackScreenProps<'DeliveredRate'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const order = useOrder(route.params?.orderId);
  const { rateOrder } = useOrders();
  const [rating, setRating] = useState(ratingDefaults.rating);
  const [tags, setTags] = useState<number[]>(ratingDefaults.tags);

  const goToOrders = useCallback(
    () => navigation.reset({ index: 0, routes: [{ name: Routes.MainTabs, params: { screen: Routes.Orders } }] }),
    [navigation],
  );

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

  const submit = () => {
    if (!rating) {
      showSnackbar({ message: 'Tap a star to rate your experience', type: 'info' });
      return;
    }
    rateOrder(order.id);
    goToOrders();
    showSnackbar({ message: `Thanks for rating ${order.boutique}!`, type: 'success' });
  };

  return (
    <Screen
      constrain={false}
      footer={
        <StickyFooter>
          <Button title="Submit Rating" onPress={submit} />
        </StickyFooter>
      }
    >
      <SuccessHero
        title="Order delivered"
        amount={formatINR(orderTotal(order))}
        caption={`Order #${order.id} complete · paid after measurements`}
        height={252}
      />
      <ResponsiveContainer>
        <FadeInUp index={4}>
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
            subtitle="Rate to unlock it"
            onView={() => navigation.navigate(Routes.MainTabs, { screen: Routes.Rewards })}
          />
        </FadeInUp>
      </ResponsiveContainer>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  gap: { marginTop: s(8) },
}));
