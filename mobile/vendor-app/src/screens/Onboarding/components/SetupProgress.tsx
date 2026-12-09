import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, ProgressBar } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';

/** "2 of 5 complete · 40%" with a yellow bar on the header gradient. */
export function SetupProgress({ done, total }: { done: number; total: number }) {
  const styles = useStyles();
  const ratio = total ? done / total : 0;
  return (
    <FadeInUp style={styles.root}>
      <View style={styles.labels}>
        <AppText size={13} color="white">{`${done} of ${total} complete`}</AppText>
        <AppText size={13} weight="bold" color="white">{`${Math.round(ratio * 100)}%`}</AppText>
      </View>
      <ProgressBar progress={ratio} height={8} color={colors.highlight} trackColor={colors.onbProgressTrack} />
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingHorizontal: s(16), paddingBottom: s(18) },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: s(6) },
}));
