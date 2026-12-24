import { brand, colors, createStyles } from '../../theme';
import { AppText, Icon, PressableScale } from '../common';

/** Full-width dashed "+ Add …" tile on a soft lavender tint. */
export function DashedAddButton({ label, onPress }: { label: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} style={styles.root}>
      <Icon name="plus" size={17} color={brand.plum} strokeWidth={2.2} />
      <AppText size={14.5} weight="bold" color={brand.plum}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(6),
    paddingVertical: s(13),
    paddingHorizontal: s(16),
    borderRadius: s(14),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderDashed,
    backgroundColor: brand.lavenderCard,
  },
}));
