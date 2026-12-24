import { View } from 'react-native';
import { BrandCard } from '../../../components/brand';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { brand, colors, createStyles } from '../../../theme';

type Props = { title: string; items: string[]; checked: boolean[]; onToggle: (index: number) => void };

/** "Quick check before confirming" — tappable rows with plum checkboxes. */
export function DeliveryChecklist({ title, items, checked, onToggle }: Props) {
  const styles = useStyles();
  return (
    <BrandCard tone="white" style={styles.root}>
      <AppText family="serif" size={19} weight="bold" color={brand.heading} style={styles.title}>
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
          style={[styles.row, i > 0 && styles.divider]}
        >
          <View style={[styles.box, checked[i] && styles.boxOn]}>{checked[i] ? <Icon name="check" size={14} color="white" strokeWidth={3} /> : null}</View>
          <AppText size={14.5} color={brand.text} style={styles.label}>
            {label}
          </AppText>
        </PressableScale>
      ))}
    </BrandCard>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(8) },
  title: { marginBottom: s(6) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(10) },
  divider: { borderTopWidth: 1, borderTopColor: brand.divider },
  box: { width: s(22), height: s(22), borderRadius: s(6), borderWidth: 1.5, borderColor: brand.stepIdle, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  boxOn: { borderColor: brand.plum, backgroundColor: brand.plum },
  label: { flex: 1 },
}));
