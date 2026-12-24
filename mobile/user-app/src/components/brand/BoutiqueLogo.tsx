import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useResponsive } from '../../hooks/useResponsive';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common/AppText';

/** Round brand mark: dark disc, gold crown, gold serif name. */
export function BoutiqueLogo({ name, size = 66 }: { name: string; size?: number }) {
  const styles = useStyles();
  const { s } = useResponsive();
  const words = name.replace(/\b(Boutique|Studio|Hub|Tailors?)\b/g, '').trim().split(/\s+/);
  const first = words.slice(0, 2).join(' ') || name;
  const rest = name.slice(name.indexOf(first) + first.length).trim();
  const px = s(size);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.disc, { width: px, height: px, borderRadius: px / 2 }]}
    >
      <Svg width={px * 0.3} height={px * 0.2} viewBox="0 0 24 16">
        <Path d="M2 14h20l-2-10-5 5-3-7-3 7-5-5z" fill={brand.logoGold} />
      </Svg>
      <AppText family="serif" weight="semibold" size={size * 0.17} color={brand.logoGold} align="center" numberOfLines={2} maxFontSizeMultiplier={1} style={styles.name}>
        {first}
      </AppText>
      {rest ? (
        <AppText family="serif" size={size * 0.12} color={brand.logoGold} align="center" numberOfLines={1} maxFontSizeMultiplier={1}>
          {rest}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  disc: { alignItems: 'center', justifyContent: 'center', backgroundColor: brand.logoDisc, borderWidth: 2, borderColor: brand.logoRing, overflow: 'hidden' },
  name: { marginTop: 1, paddingHorizontal: s(3) },
}));
