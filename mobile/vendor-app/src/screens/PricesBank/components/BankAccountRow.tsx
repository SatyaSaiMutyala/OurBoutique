import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, IconTile } from '../../../components/common';
import { StatusPill } from '../../../components/onboarding';

/** Linked payout account: blue bank tile · name/detail · "Linked" pill. */
export function BankAccountRow({ name, detail }: { name: string; detail: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row} accessible accessibilityLabel={`${name}, ${detail}, linked`}>
      <IconTile icon="bank" size={44} radius={12} iconSize={22} tint={colors.blueTint} iconColor={colors.blueText} strokeWidth={1.8} />
      <View style={styles.text}>
        <AppText size={15} weight="bold">
          {name}
        </AppText>
        <AppText size={12.5} color="textMuted">
          {detail}
        </AppText>
      </View>
      <StatusPill label="Linked" />
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(14),
    paddingHorizontal: s(16),
    marginTop: s(8),
    backgroundColor: colors.surface,
  },
  text: { flex: 1 },
}));
