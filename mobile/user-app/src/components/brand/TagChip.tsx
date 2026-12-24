import { View } from 'react-native';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common/AppText';

/** Small pink speciality tag ("Maggam"). */
export function TagChip({ label }: { label: string }) {
  const styles = useStyles();
  return (
    <View style={styles.chip}>
      <AppText size={12} weight="medium" color={brand.tagText} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  chip: { height: s(24), paddingHorizontal: s(10), borderRadius: 999, backgroundColor: brand.tagBg, justifyContent: 'center' },
}));
