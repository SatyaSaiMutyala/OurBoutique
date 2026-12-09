import { View } from 'react-native';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { createStyles } from '../../../theme';

type Props = { address: string; onChange: () => void };

/** Pin · "Visit address" + full address · "Change" link. */
export function VisitAddressRow({ address, onChange }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Icon name="mapPin" size={22} color="primary" strokeWidth={2} />
      <View style={styles.text}>
        <AppText size={14.5} weight="bold">
          Visit address
        </AppText>
        <AppText size={12.5} color="textMuted">
          {address}
        </AppText>
      </View>
      <PressableScale onPress={onChange} accessibilityLabel="Change visit address" hitSlop={10}>
        <AppText size={13} weight="bold" color="primary">
          Change
        </AppText>
      </PressableScale>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(14), paddingVertical: s(12), paddingHorizontal: s(16) },
  text: { flex: 1 },
}));
