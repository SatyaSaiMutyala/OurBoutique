import { useState } from 'react';
import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { BoutiqueLogo, BrandCard, EmptyState, PillButton, ProductCard, RatingLine, SectionTitle } from '../../components/brand';
import { AppText, Icon, IconButton, PressableScale, type IconName } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, ResponsiveGrid, Screen, StickyFooter } from '../../components/layout';
import { discountPct, type Size } from '../../contract';
import { findBoutique } from '../../data/boutiques';
import { findProduct, findShopCategory, products, SHOP_DELIVERY_NOTE, type Product } from '../../data/shop';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useShop } from '../../store';
import { brand, colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { rs } from '../../utils/money';
import { PhotoCarousel } from './components/PhotoCarousel';

type Props = RootStackScreenProps<'Product'>;

const PROMISES: { icon: IconName; text: string }[] = [
  { icon: 'truck', text: SHOP_DELIVERY_NOTE },
  { icon: 'shieldCheck', text: 'Easy 7-day returns & exchange' },
  { icon: 'wallet', text: 'No platform fee · pay securely online' },
];

export default function ProductScreen(props: Props) {
  const product = findProduct(props.route.params.productId);
  if (!product) {
    return (
      <Screen header={<AppHeader title="Product not found" />}>
        <EmptyState icon="hanger" title="This dress is no longer available" message="It may have sold out. Have a look at our other dresses.">
          <PillButton title="Browse dresses" onPress={() => props.navigation.navigate(Routes.ShopCategory, { categoryId: 'all' })} />
        </EmptyState>
      </Screen>
    );
  }
  return <ProductDetail key={product.id} {...props} product={product} />;
}

function ProductDetail({ navigation, product }: Props & { product: Product }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const [size, setSize] = useState<Size | null>(null);
  const saved = wishlist.includes(product.id);
  const boutique = findBoutique(product.boutiqueId);
  const category = findShopCategory(product.categoryId);
  const related = [
    ...products.filter(p => p.categoryId === product.categoryId && p.id !== product.id),
    ...products.filter(p => p.categoryId !== product.categoryId),
  ].slice(0, 4);

  /** Runs `then` with the picked size, or asks for one (a sold-out dress can't be bought; the server checks again at checkout). */
  const withSize = (then: (size: Size) => void) => () => {
    if (product.stock === 0) return showSnackbar({ message: `${product.name} is sold out right now.`, type: 'error' });
    if (size) then(size);
    else showSnackbar({ message: 'Please select a size', type: 'error' });
  };

  return (
    <Screen
      contentStyle={styles.content}
      header={
        <AppHeader
          title={product.name}
          subtitle={category?.name}
          right={
            <IconButton
              icon="heart"
              variant="plain"
              size={34}
              iconSize={24}
              color={brand.magenta}
              fill={saved ? brand.magenta : undefined}
              accessibilityLabel={saved ? `Remove ${product.name} from Saved` : `Save ${product.name}`}
              onPress={() => {
                toggleWishlist(product.id);
                showSnackbar({ message: saved ? 'Removed from Saved' : 'Saved · find it in My Account → Saved', type: 'success' });
              }}
            />
          }
        />
      }
      footer={
        <StickyFooter>
          <View style={styles.actions}>
            <PillButton
              title="Add to Bag"
              variant="outline"
              icon="bag"
              paddingHorizontal={12}
              onPress={withSize(picked => {
                addToCart(product.id, picked);
                showSnackbar({ message: `Added to bag · Size ${picked}`, type: 'success' });
              })}
              style={styles.action}
            />
            <PillButton
              title="Buy Now"
              paddingHorizontal={12}
              onPress={withSize(picked => navigation.navigate(Routes.Checkout, { buyNow: { productId: product.id, size: picked, qty: 1 } }))}
              style={styles.action}
            />
          </View>
        </StickyFooter>
      }
    >
      <FadeInUp>
        <PhotoCarousel product={product} />
      </FadeInUp>

      <FadeInUp index={1} style={styles.price}>
        <AppText size={16} color={brand.text}>
          {product.name}
        </AppText>
        <View style={styles.priceRow}>
          <AppText size={22} weight="bold" color={brand.text}>
            {rs(product.price)}
          </AppText>
          <AppText size={14} color={brand.textMuted}>
            MRP:{' '}
            <AppText size={14} color={brand.textMuted} strike>
              {formatINR(product.mrp)}
            </AppText>
          </AppText>
          <AppText size={14} weight="bold" color={brand.magenta}>
            {discountPct(product)}% off
          </AppText>
        </View>
        <AppText size={12} color={brand.textMuted} style={styles.taxes}>
          Inclusive of all taxes
        </AppText>
        <RatingLine rating={product.rating} reviews={String(product.reviews)} size={13.5} />
      </FadeInUp>

      <FadeInUp index={2} style={styles.section}>
        <View style={styles.sizeHead}>
          <AppText family="serif" weight="bold" size={18} color={brand.heading}>
            Select Size
          </AppText>
          <AppText size={12.5} color={brand.textMuted}>
            {size ? `Size ${size} selected` : 'Required'}
          </AppText>
        </View>
        <View style={styles.sizes}>
          {product.sizes.map(option => {
            const on = option === size;
            return (
              <PressableScale key={option} onPress={() => setSize(option)} accessibilityLabel={`Size ${option}`} accessibilityState={{ selected: on }} style={[styles.size, on && styles.sizeOn]}>
                <AppText size={14} weight="semibold" color={on ? 'white' : brand.text}>
                  {option}
                </AppText>
              </PressableScale>
            );
          })}
        </View>
      </FadeInUp>

      {boutique ? (
        <FadeInUp index={3} style={styles.section}>
          <BrandCard style={styles.seller}>
            <BoutiqueLogo name={boutique.name} size={50} />
            <View style={styles.sellerText}>
              <AppText size={12} color={brand.textMuted}>
                Sold by
              </AppText>
              <AppText size={15} weight="semibold" color={brand.text}>
                {boutique.name}
              </AppText>
              <AppText size={12} color={brand.textMuted}>
                {boutique.area}, Hyderabad
              </AppText>
            </View>
            <PillButton
              title="Explore Store"
              variant="outline"
              size="sm"
              height={30}
              fontSize={12.5}
              paddingHorizontal={10}
              gap={4}
              accessibilityLabel={`Explore ${boutique.name}`}
              onPress={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: boutique.id })}
              style={styles.center}
            />
          </BrandCard>
        </FadeInUp>
      ) : null}

      <FadeInUp index={4} style={styles.section}>
        <AppText family="serif" weight="bold" size={18} color={brand.heading} style={styles.detailsTitle}>
          Product Details
        </AppText>
        <AppText size={13.5} lineHeight={20} color={brand.text}>
          {product.description}
        </AppText>
        <AppText size={13.5} color={brand.text} style={styles.fabric}>
          <AppText size={13.5} color={brand.textMuted}>
            Fabric:{' '}
          </AppText>
          {product.fabric}
        </AppText>
        <View style={styles.promises}>
          {PROMISES.map(p => (
            <View key={p.text} style={styles.promise}>
              <View style={styles.promiseIcon}>
                <Icon name={p.icon} size={16} color={brand.plum} strokeWidth={1.9} />
              </View>
              <AppText size={13.5} color={brand.text}>
                {p.text}
              </AppText>
            </View>
          ))}
        </View>
      </FadeInUp>

      <View style={styles.related}>
        <SectionTitle title="You may also like" onViewAll={() => navigation.navigate(Routes.ShopCategory, { categoryId: product.categoryId })} />
        <ResponsiveGrid columns={{ phone: 2, tablet: 4 }} gap={12}>
          {related.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ResponsiveGrid>
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(4), paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  actions: { flexDirection: 'row', gap: s(10) },
  action: { flex: 1 },
  price: { marginTop: s(14) },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: s(8), marginTop: s(6) },
  taxes: { marginTop: s(2), marginBottom: s(8) },
  section: { marginTop: s(18) },
  sizeHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: s(10), marginTop: s(10) },
  size: {
    minWidth: s(50),
    height: s(40),
    paddingHorizontal: s(12),
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeOn: { borderColor: brand.plum, backgroundColor: brand.plum },
  seller: { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(14), borderRadius: s(14) },
  sellerText: { flex: 1, minWidth: 0 },
  center: { alignSelf: 'center' },
  detailsTitle: { marginBottom: s(8) },
  fabric: { marginTop: s(6), marginBottom: s(12) },
  promises: { gap: s(10) },
  promise: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  promiseIcon: { width: s(30), height: s(30), borderRadius: s(15), backgroundColor: brand.chipTile, alignItems: 'center', justifyContent: 'center' },
  related: { marginTop: s(22) },
}));
