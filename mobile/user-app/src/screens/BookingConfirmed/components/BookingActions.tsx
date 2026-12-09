import { colors, createStyles } from '../../../theme';
import { ActionTile, type IconName } from '../../../components/common';
import { ResponsiveGrid } from '../../../components/layout';
import { FadeInUp } from '../../../components/animations';
import { View } from 'react-native';

export type BookingAction = { key: string; label: string; icon: IconName; onPress: () => void };

/** Share / Receipt / Add to calendar / Chat tiles under the receipt (design 12). */
export function BookingActions({ actions }: { actions: BookingAction[] }) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <ResponsiveGrid columns={4}>
        {actions.map((a, i) => (
          <FadeInUp key={a.key} index={i + 1}>
            <ActionTile label={a.label} icon={a.icon} onPress={a.onPress} tint="tintPink" iconColor="primary" />
          </FadeInUp>
        ))}
      </ResponsiveGrid>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.surface, marginTop: s(8), paddingVertical: s(16), paddingHorizontal: s(8) },
}));
