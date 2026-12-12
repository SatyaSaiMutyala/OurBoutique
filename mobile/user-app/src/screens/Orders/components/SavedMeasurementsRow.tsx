import { View } from 'react-native';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { colors, createStyles } from '../../../theme';

type Props = { title: string; subtitle: string; onView: () => void };

/** "My measurements · View" strip under the orders list — read-only, taken by the tailor at the home visit. */
export function SavedMeasurementsRow({ title, subtitle, onView }: Props) {
  const styles = useStyles();
  return (
    <PressableScale onPress={onView} accessibilityRole="button" accessibilityLabel="View my measurements" style={styles.row}>
      <Icon name="ruler" size={24} color="primary" strokeWidth={1.8} />
      <View style={styles.text}>
        <AppText size={14.5} weight="bold" numberOfLines={1}>
          {title}
        </AppText>
        <AppText size={12.5} color="textMuted" numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <AppText size={13} weight="bold" color="primary">
        View
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(14),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
  },
  text: { flex: 1, minWidth: 0 },
}));
