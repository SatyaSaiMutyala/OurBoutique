import { View } from 'react-native';
import { FadeInUp } from '../../../components/animations';
import { ActionTile } from '../../../components/common';
import { ResponsiveGrid } from '../../../components/layout';
import { accountShortcuts, type AccountShortcutKey } from '../../../data/account';
import { colors, createStyles } from '../../../theme';

type Props = { onPress: (key: AccountShortcutKey) => void; savedCount?: number };

/** Orders · Sizes · Saved · Rewards tile row. */
export function AccountShortcuts({ onPress, savedCount }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <ResponsiveGrid columns={4}>
        {accountShortcuts.map((item, i) => (
          <FadeInUp key={item.key} index={i + 1}>
            <ActionTile
              label={item.label}
              icon={item.icon}
              badge={item.key === 'saved' && savedCount ? savedCount : undefined}
              onPress={() => onPress(item.key)}
            />
          </FadeInUp>
        ))}
      </ResponsiveGrid>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.surface, paddingVertical: s(16), paddingHorizontal: s(8) },
}));
