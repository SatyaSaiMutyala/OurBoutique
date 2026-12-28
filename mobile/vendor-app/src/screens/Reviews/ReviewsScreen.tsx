import { View } from 'react-native';
import { AppText, Avatar, Button, Icon, PressableScale } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { GradientHeader, Screen } from '../../components/layout';
import { Pill } from '../../components/work';
import { OrderCardShimmer } from '../../components/orders';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useReviews } from '../../store';
import { colors, createStyles } from '../../theme';

/** Customer reviews (Home → "Reviews"): what customers see on the boutique's page, newest first. */
export default function ReviewsScreen({ navigation }: RootStackScreenProps<'Reviews'>) {
  const styles = useStyles();
  const { rows, subtitle, loading, failed, hasMore, loadingMore, loadMore, reload } = useReviews();

  return (
    <Screen header={<GradientHeader title="Reviews" subtitle={subtitle} />} onRefresh={reload}>
      {loading ? <OrderCardShimmer label="Loading reviews" /> : null}
      {failed ? (
        <View style={styles.note}>
          <AppText size={13.5} color="textMuted" align="center">
            We couldn’t load your reviews.
          </AppText>
          <Button title="Try again" variant="ghost" size="sm" onPress={reload} />
        </View>
      ) : null}
      {!loading && !failed && !rows.length ? (
        <AppText size={13.5} color="textMuted" align="center" style={styles.note}>
          No reviews yet · customers rate you after delivery.
        </AppText>
      ) : null}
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
            {r.text ? (
              <AppText size={13.5} color="textBody" style={styles.text}>
                {`“${r.text}”`}
              </AppText>
            ) : null}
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
      {hasMore ? <Button title="Show more" variant="ghost" size="sm" loading={loadingMore} onPress={loadMore} style={styles.more} /> : null}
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
  note: { alignItems: 'center', gap: s(10), paddingVertical: s(24), paddingHorizontal: s(16) },
  more: { alignSelf: 'center', marginVertical: s(12) },
}));
