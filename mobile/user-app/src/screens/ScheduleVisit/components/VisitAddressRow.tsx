import { View } from 'react-native';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { brand, createStyles } from '../../../theme';

type Props = { label: string; address: string; onChange: () => void };

/** Pin · "Visit address" + full address · "Change" link. */
export function VisitAddressRow({ label, address, onChange }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Icon name="mapPin" size={22} color={brand.magenta} fill={brand.magenta} strokeWidth={1.2} />
      <View style={styles.text}>
        <AppText size={14.5} weight="bold" color={brand.heading}>
          Visit address · {label}
        </AppText>
        <AppText size={12.5} color="textMuted">
          {address}
        </AppText>
      </View>
      <PressableScale onPress={onChange} accessibilityLabel="Change visit address" hitSlop={10}>
        <AppText size={13} weight="bold" color={brand.magenta}>
          Change
        </AppText>
      </PressableScale>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(14), paddingVertical: s(12), paddingHorizontal: s(14) },
  text: { flex: 1 },
}));
