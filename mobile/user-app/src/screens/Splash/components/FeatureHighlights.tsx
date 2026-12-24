import { View } from 'react-native';
import { brand, createStyles } from '../../../theme';
import { AppText, IconTile } from '../../../components/common';
import type { OnboardingFeature } from '../../../data/auth';

export type FeatureHighlightsProps = { features: OnboardingFeature[] };

/** Four evenly spaced value props (icon tile + caption) on the splash sheet. */
export function FeatureHighlights({ features }: FeatureHighlightsProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {features.map(f => (
        <View key={f.id} style={styles.item}>
          <IconTile icon={f.icon} size={46} radius={14} iconSize={22} tint={brand.chipTile} iconColor={brand.plum} />
          <AppText size={12} weight="semibold" align="center">
            {f.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  item: { flex: 1, alignItems: 'center', gap: s(6), paddingHorizontal: s(2) },
}));
