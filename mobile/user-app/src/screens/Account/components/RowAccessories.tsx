import { View } from 'react-native';
import { AppText } from '../../../components/common';
import { brand, colors, createStyles } from '../../../theme';

/** Magenta count pill at the end of the "My Bag" row. */
export function CountPill({ count }: { count: number }) {
  const styles = useStyles();
  return (
    <View style={styles.pill}>
      <AppText size={12} weight="bold" color="white" maxFontSizeMultiplier={1}>
        {count}
      </AppText>
    </View>
  );
}

/** Small on/off switch at the end of the Notifications row (the row itself is the button). */
export function RowSwitch({ on }: { on: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.track, on ? styles.trackOn : styles.trackOff]}>
      <View style={styles.knob} />
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  pill: { minWidth: s(22), height: s(22), paddingHorizontal: s(7), borderRadius: s(11), backgroundColor: brand.badge, alignItems: 'center', justifyContent: 'center' },
  track: { width: s(40), height: s(24), padding: s(3), borderRadius: s(12) },
  trackOn: { backgroundColor: brand.plum, alignItems: 'flex-end' },
  trackOff: { backgroundColor: brand.stepIdle, alignItems: 'flex-start' },
  knob: { width: s(18), height: s(18), borderRadius: s(9), backgroundColor: colors.white },
}));
