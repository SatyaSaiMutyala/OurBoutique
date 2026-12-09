import { View } from 'react-native';
import { AppText, Avatar, Icon } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { Pill } from '../../../components/work';
import { colors, createStyles } from '../../../theme';
import type { VendorOrder } from '../../../types/models';

type Props = { order: VendorOrder; review: NonNullable<VendorOrder['review']> };

/** "Priya rated you" card (design 16): avatar, stars, score, quote, tags. */
export function ReviewCard({ order, review }: Props) {
  const styles = useStyles();
  const filled = Math.round(review.rating);
  return (
    <FadeInUp index={5} style={styles.card}>
      <View style={styles.head} accessible accessibilityLabel={`${order.customer.firstName} rated you ${review.rating} out of 5`}>
        <Avatar source={order.customer.avatar} size={40} />
        <View style={styles.who}>
          <AppText size={14.5} weight="bold">
            {order.customer.firstName} rated you
          </AppText>
          <View style={styles.stars}>
            {Array.from({ length: 5 }, (_, i) => (
              <Icon
                key={i}
                name="star"
                size={16}
                color={i < filled ? 'star' : 'starEmpty'}
                fill={i < filled ? 'star' : 'none'}
                strokeWidth={1}
              />
            ))}
          </View>
        </View>
        <AppText size={20} weight="bold">
          {review.rating}
        </AppText>
      </View>
      <View style={styles.quote}>
        <AppText size={13.5} color="textBody" style={styles.italic}>
          “{review.text}”
        </AppText>
      </View>
      {review.tags.length ? (
        <View style={styles.tags}>
          {review.tags.map(tag => (
            <Pill key={tag} label={tag} tone="brand" />
          ))}
        </View>
      ) : null}
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { marginTop: s(8), paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.surface },
  head: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  who: { flex: 1 },
  stars: { flexDirection: 'row', gap: s(2), marginTop: s(2) },
  quote: { marginTop: s(10), paddingVertical: s(10), paddingHorizontal: s(12), borderRadius: s(10), backgroundColor: colors.reviewTint },
  italic: { fontStyle: 'italic' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(10) },
}));
