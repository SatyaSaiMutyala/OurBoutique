import { View } from 'react-native';
import { createStyles } from '../../../theme';
import { AppText, Icon, PressableScale, Section } from '../../../components/common';
import { MapPreview } from './MapPreview';

type Props = { address: string; onCopy: () => void };

/** Visit address with copy action and mini-map. */
export function AddressCard({ address, onCopy }: Props) {
  const styles = useStyles();
  return (
    <Section animateIndex={1} padded={false} style={styles.root}>
      <View style={styles.row}>
        <Icon name="mapPin" size={20} color="primary" strokeWidth={2} />
        <AppText size={14} lineHeight={20.3} style={styles.grow}>
          {address}
        </AppText>
        <PressableScale onPress={onCopy} accessibilityLabel="Copy address" hitSlop={8}>
          <Icon name="copy" size={18} color="textMuted" strokeWidth={2} />
        </PressableScale>
      </View>
      <MapPreview />
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingVertical: s(14), paddingHorizontal: s(16) },
  row: { flexDirection: 'row', gap: s(10) },
  grow: { flex: 1 },
}));
