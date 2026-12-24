import { View } from 'react-native';
import { AppText, IconTile, PressableScale } from '../../../components/common';
import { brand, colors, createStyles } from '../../../theme';

/** "My measurements · View" lavender card under the orders list (read-only — taken by the tailor). */
export function SavedMeasurementsRow({ subtitle, onView }: { subtitle: string; onView: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <IconTile icon="ruler" size={42} radius={12} iconSize={21} tint={colors.white} iconColor={brand.plum} />
      <View style={styles.text}>
        <AppText size={14.5} weight="bold" color={brand.text} numberOfLines={1}>
          My measurements
        </AppText>
        <AppText size={12.5} color={brand.textMuted} numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <PressableScale onPress={onView} accessibilityLabel="View my measurements" hitSlop={12}>
        <AppText size={14} weight="semibold" color={brand.magenta}>
          View
        </AppText>
      </PressableScale>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(12),
    paddingHorizontal: s(14),
    borderRadius: s(16),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
  },
  text: { flex: 1, minWidth: 0 },
}));
