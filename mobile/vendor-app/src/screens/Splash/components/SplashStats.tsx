import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText } from '../../../components/common';
import type { SplashStat } from '../../../data/onboarding';

/** Three centred stats separated by hairlines ("1,200+ Partner tailors" …). */
export function SplashStats({ stats }: { stats: SplashStat[] }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {stats.map((stat, i) => (
        <View key={stat.id} style={[styles.cell, i > 0 && styles.divider]} accessible accessibilityLabel={`${stat.value} ${stat.label}`}>
          <AppText size={20} weight="bold" color="primaryDark" align="center">
            {stat.value}
          </AppText>
          <AppText size={11.5} color="textMuted" align="center">
            {stat.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const useStyles = createStyles(() => ({
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center' },
  divider: { borderLeftWidth: 1, borderLeftColor: colors.border },
}));
