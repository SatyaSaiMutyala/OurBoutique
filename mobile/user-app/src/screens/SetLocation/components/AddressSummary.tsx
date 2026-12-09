import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Icon, PressableScale } from '../../../components/common';
import type { Address } from '../../../types/models';

export type AddressSummaryProps = {
  address: Address;
  onChange?: () => void;
};

/** Pinned address: area in bold, full line below, "Change" pill on the right. */
export function AddressSummary({ address, onChange }: AddressSummaryProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Icon name="mapPin" size={24} color="primary" strokeWidth={2} />
      <View style={styles.text}>
        <AppText size={17} weight="bold">
          {address.area}
        </AppText>
        <AppText size={13.5} color="textMuted" style={styles.line}>
          {`${address.line1}, ${address.city} ${address.pincode}`}
        </AppText>
      </View>
      <PressableScale onPress={onChange} accessibilityLabel="Change address" style={styles.change}>
        <AppText size={13} weight="bold" color="primary">
          Change
        </AppText>
      </PressableScale>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: s(12) },
  text: { flex: 1 },
  line: { marginTop: s(2) },
  change: {
    paddingVertical: s(5),
    paddingHorizontal: s(10),
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: s(8),
  },
}));
