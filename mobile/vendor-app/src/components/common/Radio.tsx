import { View } from 'react-native';
import { colors, createStyles } from '../../theme';

/** Radio indicator (design: 20px ring, 10px dot). Wrap the whole row in a Pressable. */
export function Radio({ selected, color = colors.primary }: { selected: boolean; color?: string }) {
  const styles = useStyles();
  return (
    <View
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[styles.ring, { borderColor: selected ? color : colors.borderMuted }]}
    >
      {selected && <View style={[styles.dot, { backgroundColor: color }]} />}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  ring: { width: s(20), height: s(20), borderRadius: s(10), borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: s(10), height: s(10), borderRadius: s(5) },
}));
