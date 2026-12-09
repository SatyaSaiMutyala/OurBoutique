import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Checkbox, PressableScale } from '../../../components/common';

type Props = { title: string; items: string[]; checked: boolean[]; onToggle: (index: number) => void };

/** "Quick check before confirming" — tappable rows with the green checkbox (design 14). */
export function DeliveryChecklist({ title, items, checked, onToggle }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <AppText size={15} weight="bold" style={styles.title}>
        {title}
      </AppText>
      {items.map((label, i) => (
        <PressableScale
          key={label}
          onPress={() => onToggle(i)}
          activeScale={0.99}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: checked[i] }}
          accessibilityLabel={label}
          style={styles.row}
        >
          <Checkbox checked={checked[i]} />
          <AppText size={14.5} style={styles.label}>
            {label}
          </AppText>
        </PressableScale>
      ))}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.surface, paddingVertical: s(14), paddingHorizontal: s(16) },
  title: { marginBottom: s(10) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(9) },
  label: { flex: 1 },
}));
