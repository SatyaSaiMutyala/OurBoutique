import { View } from 'react-native';
import { brand, createStyles } from '../../../theme';
import { AppText, Icon, PressableScale } from '../../../components/common';
import type { Address } from '../../../types/models';

export type AddressSummaryProps = {
  address: Address;
  /** Reading the address under the pin. */
  resolving?: boolean;
  onChange?: () => void;
};

/** Pinned address: area in bold, full line below, "Change" pill on the right. */
export function AddressSummary({ address, resolving, onChange }: AddressSummaryProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Icon name="mapPin" size={24} color={brand.plum} strokeWidth={2} />
      <View style={styles.text}>
        <AppText family="serif" size={18.5} weight="bold" color={brand.heading}>
          {address.area}
        </AppText>
        <AppText size={13.5} color="textMuted" style={styles.line}>
          {resolving ? 'Finding the address under the pin…' : `${address.line1}, ${address.city} ${address.pincode}`}
        </AppText>
      </View>
      <PressableScale onPress={onChange} accessibilityLabel="Change address" style={styles.change}>
        <AppText size={13} weight="bold" color={brand.plum}>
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
    borderColor: brand.magenta,
    borderRadius: 999,
  },
}));
