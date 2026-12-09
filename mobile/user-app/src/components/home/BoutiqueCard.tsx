import { Image, View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, Icon, PressableScale } from '../common';
import type { Boutique } from '../../types/models';

export type BoutiqueCardProps = {
  boutique: Boutique;
  onPress?: (boutique: Boutique) => void;
  /** Design width in px (default 150). */
  width?: number;
};

/** Compact boutique card for horizontal carousels. */
export function BoutiqueCard({ boutique, onPress, width = 150 }: BoutiqueCardProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  return (
    <PressableScale onPress={() => onPress?.(boutique)} accessibilityLabel={boutique.name} style={[styles.card, { width: s(width) }]}>
      <Image source={boutique.image} style={[styles.image, { width: s(width) }]} resizeMode="cover" />
      <View style={styles.body}>
        <AppText size={14} weight="bold" numberOfLines={1}>
          {boutique.name}
        </AppText>
        <View style={styles.meta}>
          <Icon name="star" size={12} color="star" fill="star" strokeWidth={1} />
          <AppText size={12} color="textMuted">
            {boutique.rating} · {boutique.distanceKm} km
          </AppText>
        </View>
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { borderRadius: s(14), overflow: 'hidden', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  image: { height: s(96) },
  body: { paddingVertical: s(8), paddingHorizontal: s(10) },
  meta: { flexDirection: 'row', alignItems: 'center', gap: s(3) },
}));
