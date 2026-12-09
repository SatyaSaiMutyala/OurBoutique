import { View } from 'react-native';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { colors, createStyles } from '../../../theme';

type Props = { title: string; subtitle: string; onEdit: () => void };

/** "Saved measurements · Edit" strip under the orders list. */
export function SavedMeasurementsRow({ title, subtitle, onEdit }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Icon name="ruler" size={24} color="primary" strokeWidth={1.8} />
      <View style={styles.text}>
        <AppText size={14.5} weight="bold" numberOfLines={1}>
          {title}
        </AppText>
        <AppText size={12.5} color="textMuted" numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <PressableScale onPress={onEdit} hitSlop={10} accessibilityLabel="Edit saved measurements">
        <AppText size={13} weight="bold" color="primary">
          Edit
        </AppText>
      </PressableScale>
    </View>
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
