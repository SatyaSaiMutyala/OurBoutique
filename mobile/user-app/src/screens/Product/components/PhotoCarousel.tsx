import { useState } from 'react';
import { Image, ScrollView, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import type { Product } from '../../../data/shop';
import { useResponsive } from '../../../hooks/useResponsive';
import { brand, createStyles } from '../../../theme';

/** Swipeable product photos with dots. */
export function PhotoCarousel({ product }: { product: Product }) {
  const styles = useStyles();
  const { contentWidth } = useResponsive();
  const [width, setWidth] = useState(contentWidth - 2 * styles.gutter.width);
  const [index, setIndex] = useState(0);
  const { photos } = product;

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width > 0) setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <View style={styles.card} onLayout={onLayout}>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScrollEnd} accessibilityLabel={`${product.name} photos`}>
        {photos.map((source, i) => (
          <Image key={i} source={source} resizeMode="contain" style={[styles.photo, { width }]} accessibilityLabel={`${product.name}, photo ${i + 1} of ${photos.length}`} />
        ))}
      </ScrollView>
      {photos.length > 1 ? (
        <View style={styles.dots} pointerEvents="none">
          {photos.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotOn]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  gutter: { width: s(brand.gutter) },
  card: { borderRadius: s(16), overflow: 'hidden', backgroundColor: brand.productBg },
  photo: { height: s(340) },
  dots: { position: 'absolute', left: 0, right: 0, bottom: s(10), flexDirection: 'row', justifyContent: 'center', gap: s(6) },
  dot: { width: s(7), height: s(7), borderRadius: s(4), backgroundColor: '#D9C6D6' },
  dotOn: { width: s(18), backgroundColor: brand.plum },
}));
