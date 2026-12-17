import { useMemo } from 'react';
import { View } from 'react-native';
import { AppText, Avatar, Icon, PressableScale } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { GradientHeader, Screen } from '../../components/layout';
import { Pill } from '../../components/work';
import { partner } from '../../data/partner';
import { seedReviews, type BoutiqueReview } from '../../data/reviews';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrders } from '../../store';
import { colors, createStyles } from '../../theme';

type Row = BoutiqueReview & { orderId?: string };

/** Customer reviews (Home → "Reviews"): delivered orders' ratings first, then older reviews. */
export default function ReviewsScreen({ navigation }: RootStackScreenProps<'Reviews'>) {
  const styles = useStyles();
  const { orders } = useOrders();

  const rows = useMemo<Row[]>(() => {
    const fromOrders: Row[] = orders
      .filter(o => o.stage === 'delivered' && o.review)
      .map(o => ({
        id: `r-${o.id}`,
        orderId: o.id,
        name: o.customer.name,
        avatar: o.customer.avatar,
        rating: o.review!.rating,
        date: o.deliveredAt?.split(' · ')[0] ?? '',
        item: o.title,
        text: o.review!.text,
        tags: o.review!.tags,
      }));
    const seen = new Set(fromOrders.map(r => r.id.toLowerCase()));
    return [...fromOrders, ...seedReviews.filter(r => !seen.has(r.id.toLowerCase()))];
  }, [orders]);

  return (
    <Screen header={<GradientHeader title="Reviews" subtitle={`${partner.rating}★ · ${partner.reviewsLabel}`} />}>
      {rows.map((r, i) => {
        const filled = Math.round(r.rating);
        const body = (
          <>
            <View style={styles.head}>
              <Avatar source={r.avatar} size={40} />
              <View style={styles.grow}>
                <AppText size={14.5} weight="bold" numberOfLines={1}>
                  {r.name}
                </AppText>
                <AppText size={12} color="textMuted" numberOfLines={1}>
                  {`${r.item} · ${r.date}${r.orderId ? ` · #${r.orderId}` : ''}`}
                </AppText>
              </View>
              <View style={styles.stars}>
                {Array.from({ length: 5 }, (_, k) => (
                  <Icon
                    key={k}
                    name="star"
                    size={14}
                    color={k < filled ? 'star' : 'starEmpty'}
                    fill={k < filled ? 'star' : 'none'}
                    strokeWidth={1}
                  />
                ))}
              </View>
            </View>
            <AppText size={13.5} color="textBody" style={styles.text}>
              {`“${r.text}”`}
            </AppText>
            {r.tags.length ? (
              <View style={styles.tags}>
                {r.tags.map(tag => (
                  <Pill key={tag} label={tag} tone="brand" />
                ))}
              </View>
            ) : null}
          </>
        );
        const label = `${r.name} rated ${r.rating} out of 5`;
        return (
          <FadeInUp key={r.id} index={Math.min(i + 1, 9)} style={styles.card}>
            {r.orderId ? (
              <PressableScale
                activeScale={0.99}
                accessibilityLabel={`${label}, open order ${r.orderId}`}
                onPress={() => navigation.navigate(Routes.OrderDetails, { orderId: r.orderId! })}
              >
                {body}
              </PressableScale>
            ) : (
              <View accessible accessibilityLabel={label}>
                {body}
              </View>
            )}
          </FadeInUp>
        );
      })}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { marginTop: s(8), paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.surface },
  head: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  grow: { flex: 1, minWidth: 0 },
  stars: { flexDirection: 'row', gap: s(2) },
  text: { marginTop: s(10) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(10) },
}));
