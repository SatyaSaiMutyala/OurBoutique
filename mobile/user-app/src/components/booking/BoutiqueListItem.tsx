import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, GradientView, Icon, PressableScale } from '../common';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import type { Boutique } from '../../types/models';

export type BoutiqueListItemProps = {
  boutique: Boutique;
  onPress?: () => void;
  /** Hairline above the row (every row but the first one). */
  divider?: boolean;
  /** Service the "from ₹…" price refers to (design: "Blouse"). */
  serviceLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Boutique row: photo with offer ribbon · name · rating & distance · price & visit · Fastrack tag.
 * Works full-width on phones and as a cell inside a ResponsiveGrid on tablets.
 */
export function BoutiqueListItem({ boutique, onPress, divider, serviceLabel = 'Blouse', style }: BoutiqueListItemProps) {
  const styles = useStyles();
  const b = boutique;
  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.99}
      accessibilityLabel={`${b.name}, rated ${b.rating}`}
      style={[styles.row, divider && styles.divider, style]}
    >
      <View style={styles.photo}>
        <Image source={b.image} style={styles.image} resizeMode="cover" />
        {b.offer ? (
          <GradientView gradient="accent" style={styles.ribbon}>
            <AppText size={10.5} weight="bold" color="white" align="center">
              {b.offer}
            </AppText>
          </GradientView>
        ) : null}
      </View>

      <View style={styles.info}>
        <AppText size={16} weight="bold" numberOfLines={1}>
          {b.name}
        </AppText>
        <View style={styles.meta}>
          <View style={styles.rating}>
            <AppText size={12} weight="bold" color="white">
              {b.rating.toFixed(1)}
            </AppText>
            <Icon name="star" size={11} color="white" fill="white" strokeWidth={1} />
          </View>
          <AppText size={13} color="textBody" numberOfLines={1} style={styles.shrink}>
            {b.reviews} reviews · {b.distanceKm.toFixed(1)} km
          </AppText>
        </View>
        <AppText size={12.5} color="textMuted" numberOfLines={1}>
          {serviceLabel} from {formatINR(b.priceFrom)} · {b.visit}
        </AppText>
        {b.fastrack ? (
          <View style={styles.fastrack}>
            <Icon name="zap" size={14} color="violet" strokeWidth={2.2} />
            <AppText size={10.5} weight="bold" color="violet">
              Fastrack
            </AppText>
          </View>
        ) : null}
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    gap: s(14),
    paddingVertical: s(14),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  photo: { width: s(84), height: s(84), borderRadius: s(12), overflow: 'hidden' },
  image: { width: s(84), height: s(84) },
  ribbon: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingVertical: s(3) },
  info: { flex: 1, gap: s(4) },
  meta: { flexDirection: 'row', alignItems: 'center', gap: s(6) },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(2),
    paddingHorizontal: s(6),
    paddingVertical: s(1),
    borderRadius: s(6),
    backgroundColor: colors.success,
  },
  shrink: { flexShrink: 1 },
  fastrack: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
    paddingVertical: s(4),
    paddingHorizontal: s(9),
    borderRadius: s(20),
    backgroundColor: colors.tintLavender,
  },
}));
