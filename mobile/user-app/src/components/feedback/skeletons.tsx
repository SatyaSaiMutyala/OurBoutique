import { View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { Shimmer, ShimmerLines } from './Shimmer';

/**
 * Loading placeholders that copy the box of the real card they stand in for (same padding, corners,
 * border and background), so nothing jumps when the data arrives. Same set in the partner app.
 */

/** A review (Reviews tab): avatar, name, stars, two lines. */
export function ReviewCardSkeleton() {
  const styles = useStyles();
  return (
    <View style={[styles.card, styles.lavender, styles.review]}>
      <View style={styles.row}>
        <Shimmer circle h={38} />
        <View style={styles.gap6}>
          <Shimmer w={100} h={12} />
          <Shimmer w={66} h={10} />
        </View>
      </View>
      <ShimmerLines lines={2} style={styles.mt10} />
    </View>
  );
}

/** An order row (Orders list): photo, three lines. */
export function OrderCardSkeleton() {
  const styles = useStyles();
  return (
    <View style={[styles.card, styles.white, styles.order]}>
      <Shimmer w={64} h={64} r={14} />
      <ShimmerLines lines={3} h={10} gap={10} widths={['85%', '60%', '35%']} style={styles.grow} />
    </View>
  );
}

/** A boutique row (Boutiques, Tailoring, Home top boutiques): photo · name, rating, area, tags · button. */
export function StoreCardSkeleton() {
  const styles = useStyles();
  return (
    <View style={[styles.card, styles.lavender, styles.store]}>
      <Shimmer w={96} h={104} r={12} />
      <View style={[styles.grow, styles.gap7]}>
        <Shimmer w="70%" h={16} r={6} />
        <Shimmer w="45%" h={11} />
        <Shimmer w="60%" h={11} />
        <View style={styles.chips}>
          <Shimmer w={60} h={20} r={999} />
          <Shimmer w={72} h={20} r={999} />
        </View>
      </View>
    </View>
  );
}

/** A flat boutique row (TailorRow: Saved, Tailoring lists): photo · name + Book Now, rating, area, tags. */
export function TailorRowSkeleton({ divider }: { divider?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.tailor, divider && styles.tailorDivider]}>
      <Shimmer w={96} h={92} r={12} />
      <View style={[styles.grow, styles.gap7]}>
        <View style={styles.tailorHead}>
          <Shimmer w="55%" h={16} r={6} />
          <Shimmer w={84} h={30} r={999} />
        </View>
        <Shimmer w="40%" h={11} />
        <Shimmer w="60%" h={11} />
        <View style={styles.chips}>
          <Shimmer w={60} h={20} r={999} />
          <Shimmer w={72} h={20} r={999} />
        </View>
      </View>
    </View>
  );
}

/** A dress card (ProductCard): photo, name and price centred. */
export function ProductCardSkeleton() {
  const styles = useStyles();
  return (
    <View style={styles.product}>
      <Shimmer h={120} r={0} />
      <View style={styles.productText}>
        <Shimmer w="80%" h={11} />
        <Shimmer w="45%" h={11} />
      </View>
    </View>
  );
}

/** A scratch card tile (Rewards). */
export function ScratchCardSkeleton() {
  return <Shimmer h={150} r={16} />;
}

/** A content card: heading and lines (summaries, detail cards). */
export function PanelSkeleton({ lines = 3 }: { lines?: number }) {
  const styles = useStyles();
  return (
    <View style={[styles.card, styles.lavender, styles.panel]}>
      <Shimmer w="45%" h={15} r={6} />
      <ShimmerLines lines={lines} gap={9} style={styles.mt14} />
    </View>
  );
}

/** Boutique page body: stepper · cover · crest, name, rating · tags · stats · coupon · tabs · photo grid. */
export function BoutiqueDetailSkeleton() {
  const styles = useStyles();
  return (
    <View>
      <View style={styles.stepper}>
        {[0, 1, 2, 3].map(i => (
          <Shimmer key={i} circle h={24} />
        ))}
      </View>
      <View style={styles.gutter}>
        <Shimmer h={170} r={16} />
        <View style={[styles.row, styles.mt12]}>
          <Shimmer circle h={60} />
          <View style={[styles.grow, styles.gap7]}>
            <Shimmer w="70%" h={18} r={7} />
            <Shimmer w="45%" h={11} />
            <Shimmer w="80%" h={11} />
          </View>
        </View>
        <View style={[styles.chips, styles.mt10]}>
          <Shimmer w={70} h={22} r={999} />
          <Shimmer w={86} h={22} r={999} />
          <Shimmer w={64} h={22} r={999} />
        </View>
        <View style={[styles.chips, styles.mt12]}>
          {[0, 1, 2, 3].map(i => (
            <Shimmer key={i} h={52} r={12} style={styles.grow} />
          ))}
        </View>
        <Shimmer h={44} r={12} style={styles.mt12} />
      </View>
      <View style={styles.tabs}>
        {[56, 64, 48, 60].map((w, i) => (
          <Shimmer key={i} w={w} h={14} />
        ))}
      </View>
      <View style={styles.photoGrid}>
        {Array.from({ length: 6 }, (_, i) => (
          <Shimmer key={i} w="32%" h={170} r={4} />
        ))}
      </View>
    </View>
  );
}

/** An order screen body: status card, then detail cards. */
export function OrderDetailSkeleton() {
  const styles = useStyles();
  return (
    <View style={styles.gap12}>
      <Shimmer h={140} r={16} />
      <PanelSkeleton lines={4} />
      <PanelSkeleton lines={3} />
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  stepper: { flexDirection: 'row', justifyContent: 'space-between', marginTop: s(2), marginBottom: s(12), marginHorizontal: s(20) },
  gutter: { paddingHorizontal: s(brand.gutter) },
  tabs: { flexDirection: 'row', gap: s(18), paddingHorizontal: s(brand.gutter), paddingTop: s(14), paddingBottom: s(12), borderBottomWidth: 1, borderBottomColor: brand.divider },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: s(4), padding: s(4) },
  gap12: { gap: s(12) },
  mt12: { marginTop: s(12) },
  card: { borderRadius: s(16), borderWidth: 1, borderColor: brand.cardBorder, ...shadows.brandCard },
  lavender: { backgroundColor: brand.lavenderCard },
  white: { backgroundColor: colors.white },
  review: { padding: s(14), borderRadius: s(14) },
  order: { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(14), borderRadius: s(18) },
  store: { flexDirection: 'row', gap: s(12), padding: s(12) },
  panel: { padding: s(16) },
  product: { borderRadius: s(16), overflow: 'hidden', backgroundColor: brand.productBg },
  productText: { padding: s(8), paddingBottom: s(12), gap: s(7), alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  chips: { flexDirection: 'row', gap: s(6) },
  grow: { flex: 1, minWidth: 0 },
  gap6: { gap: s(6) },
  gap7: { gap: s(7) },
  mt10: { marginTop: s(10) },
  mt14: { marginTop: s(14) },
  tailor: { flexDirection: 'row', gap: s(10), paddingVertical: s(12) },
  tailorDivider: { borderTopWidth: 1, borderTopColor: brand.divider },
  tailorHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: s(8) },
}));
