import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, IconTile, PressableScale } from '../../../components/common';
import { StatusPill } from '../../../components/onboarding';

type Props = { name: string; detail: string; linked?: boolean; onPress?: () => void };

/** Payout account: blue bank tile · name/detail · "Linked" pill (or "Add"). Opens the bank form when it can be changed. */
export function BankAccountRow({ name, detail, linked = true, onPress }: Props) {
  const styles = useStyles();
  const content = (
    <>
      <IconTile icon="bank" size={44} radius={12} iconSize={22} tint={colors.blueTint} iconColor={colors.blueText} strokeWidth={1.8} />
      <View style={styles.text}>
        <AppText size={15} weight="bold">
          {name}
        </AppText>
        <AppText size={12.5} color="textMuted">
          {detail}
        </AppText>
      </View>
      <StatusPill label={linked ? 'Linked' : 'Add'} tone={linked ? 'success' : 'brand'} />
    </>
  );
  const label = `${name}, ${detail}, ${linked ? 'linked' : 'not added'}`;
  if (onPress) {
    return (
      <PressableScale style={styles.row} onPress={onPress} activeScale={0.99} accessibilityLabel={label}>
        {content}
      </PressableScale>
    );
  }
  return (
    <View style={styles.row} accessible accessibilityLabel={label}>
      {content}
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
