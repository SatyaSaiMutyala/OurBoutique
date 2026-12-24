import { Image, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { findBoutique } from '../../data/boutiques';
import type { Product } from '../../data/shop';
import { Routes } from '../../navigation/routes';
import type { RootStackParamList } from '../../navigation/types';
import { brand, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { rs } from '../../utils/money';
import { AppText } from '../common/AppText';
import { PressableScale } from '../common/PressableScale';

/** Product tile: photo · name · Rs. price · struck MRP · "by <boutique>". */
export function ProductCard({ product }: { product: Product }) {
  const styles = useStyles();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const boutique = findBoutique(product.boutiqueId);
  return (
    <PressableScale
      onPress={() => navigation.navigate(Routes.Product, { productId: product.id })}
      accessibilityLabel={`${product.name}, ${rs(product.price)}`}
      style={styles.shadow}
    >
      <View style={styles.clip}>
        <Image source={product.image} style={styles.image} resizeMode="cover" />
        <View style={styles.body}>
          <AppText size={14.5} color={brand.text} align="center" numberOfLines={1}>
            {product.name}
          </AppText>
          <AppText size={16.5} weight="bold" color={brand.text} align="center" style={styles.price}>
            {rs(product.price)}
          </AppText>
          <AppText size={13} color={brand.textMuted} align="center" style={styles.mrp}>
            MRP:{' '}
            <AppText size={13} color={brand.textMuted} strike>
              {formatINR(product.mrp)}
            </AppText>
          </AppText>
          {boutique ? (
            <AppText size={13} color={brand.textMuted} align="center" numberOfLines={1} style={styles.by}>
              by {boutique.name}
            </AppText>
          ) : null}
        </View>
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  shadow: { borderRadius: s(16), backgroundColor: brand.productBg, ...shadows.brandCard },
  clip: { borderRadius: s(16), overflow: 'hidden' },
  image: { width: '100%', height: undefined, aspectRatio: 334 / 200 },
  body: { paddingTop: s(8), paddingHorizontal: s(8), paddingBottom: s(12) },
  price: { marginTop: s(4) },
  mrp: { marginTop: s(2) },
  by: { marginTop: s(3) },
}));
