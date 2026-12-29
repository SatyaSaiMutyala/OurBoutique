import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { colors, createStyles } from '../../theme';
import { ResponsiveGrid } from '../layout/ResponsiveGrid';
import { Shimmer, ShimmerGroup, ShimmerLines } from './Shimmer';

/**
 * Placeholders in the shape of the real rows and cards, shown while their data loads for the first
 * time, so the screen never shows "0", "Nothing here" or a blank gap before the data arrives.
 */

type Lead = { w: number; h: number; r?: number; circle?: boolean };
type Trailing = 'chip' | 'amount' | 'toggle' | 'pricePill';

/** One flat list row (the app's rows: white, 12/16 padding, photo · lines · something on the right). */
export function RowSkeleton({ lead, lines = ['70%', '45%'], trailing, divider, gap = 12 }: { lead: Lead; lines?: `${number}%`[]; trailing?: Trailing; divider?: boolean; gap?: number }) {
  const styles = useStyles();
  const { s } = useResponsive();
  return (
    <View style={[styles.row, { gap: s(gap) }, divider && styles.divider]}>
      <Shimmer w={lead.w} h={lead.h} r={lead.r} circle={lead.circle} />
      <ShimmerLines lines={lines.length} widths={lines} h={11} gap={9} style={styles.grow} />
      {trailing === 'chip' ? <Shimmer w={70} h={24} r={12} /> : null}
      {trailing === 'amount' ? <Shimmer w={60} h={16} /> : null}
      {trailing === 'toggle' ? <Shimmer w={44} h={26} r={13} /> : null}
      {trailing === 'pricePill' ? (
        <View style={styles.right}>
          <Shimmer w={58} h={14} />
          <Shimmer w={74} h={20} r={10} />
        </View>
      ) : null}
    </View>
  );
}

type RowsProps = { count?: number; label: string; style?: StyleProp<ViewStyle> };

/** A list of `RowSkeleton`s (one column on phones, two on tablets, like the real lists). */
export function RowsSkeleton({ count = 4, label, style, ...row }: RowsProps & Parameters<typeof RowSkeleton>[0]) {
  const columns = useResponsive().select({ phone: 1, tablet: 2 });
  return (
    <ShimmerGroup label={label} style={style}>
      <ResponsiveGrid columns={columns}>
        {Array.from({ length: count }, (_, i) => (
          <RowSkeleton key={i} {...row} divider={row.divider ?? i >= columns} />
        ))}
      </ResponsiveGrid>
    </ShimmerGroup>
  );
}

/** Order rows (WorkOrderRow: round photo, name + order no., one line). */
export function WorkRowsSkeleton({ count = 5, label = 'Loading orders', style }: Partial<RowsProps>) {
  return <RowsSkeleton count={count} label={label} style={style} lead={{ w: 42, h: 42, circle: true }} lines={['55%', '80%']} />;
}

/** My products (ProductRow: tall photo, name, category, price, stock · live switch). */
export function ProductRowsSkeleton({ count = 4, label = 'Loading your products', style }: Partial<RowsProps>) {
  return <RowsSkeleton count={count} label={label} style={style} lead={{ w: 72, h: 90, r: 12 }} lines={['70%', '50%', '40%', '30%']} trailing="toggle" divider />;
}

/** Dress orders (ProductOrderRow: photo, three lines · total and status). */
export function DressOrderRowsSkeleton({ count = 4, label = 'Loading dress orders', style }: Partial<RowsProps>) {
  return <RowsSkeleton count={count} label={label} style={style} lead={{ w: 56, h: 70, r: 12 }} lines={['70%', '50%', '60%']} trailing="pricePill" divider />;
}

/** Wallet history (TransactionRow: icon tile, title, subtitle · amount). */
export function TransactionRowsSkeleton({ count = 4, label = 'Loading transactions', style }: Partial<RowsProps>) {
  return <RowsSkeleton count={count} label={label} style={style} lead={{ w: 44, h: 44, r: 14 }} lines={['60%', '40%']} trailing="amount" gap={14} />;
}

/** The work board: stage sections (dot, name, count) with order rows (photo, name, line, progress · tag). */
export function BoardSkeleton({ sections = [3, 2] }: { sections?: number[] }) {
  const styles = useStyles();
  return (
    <ShimmerGroup label="Loading the work board">
      {sections.map((rows, k) => (
        <View key={k} style={styles.boardSection}>
          <View style={styles.boardHeader}>
            <Shimmer h={8} circle />
            <Shimmer w={110} h={13} style={styles.grow} />
            <Shimmer w={14} h={12} />
          </View>
          <ResponsiveGrid columns={{ phone: 1, tablet: 2 }}>
            {Array.from({ length: rows }, (_, i) => (
              <RowSkeleton key={i} lead={{ w: 42, h: 42, circle: true }} lines={['55%', '80%', '65%']} trailing="chip" divider />
            ))}
          </ResponsiveGrid>
        </View>
      ))}
    </ShimmerGroup>
  );
}

/** Today's schedule on Home (ScheduleRow: photo, time, customer · chip). */
export function ScheduleRowsSkeleton({ count = 2, label = 'Loading today’s schedule', style }: Partial<RowsProps>) {
  return (
    <ShimmerGroup label={label} style={style}>
      {Array.from({ length: count }, (_, i) => (
        <RowSkeleton key={i} lead={{ w: 46, h: 46, r: 12 }} lines={['55%', '75%']} trailing="chip" divider={i > 0} gap={14} />
      ))}
    </ShimmerGroup>
  );
}

/** Reviews (white card: avatar, name, item · stars, then the comment). */
export function ReviewCardsSkeleton({ count = 3, label = 'Loading reviews' }: { count?: number; label?: string }) {
  const styles = useStyles();
  return (
    <ShimmerGroup label={label}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.review}>
          <View style={styles.head}>
            <Shimmer h={40} circle />
            <ShimmerLines lines={2} widths={['50%', '70%']} h={11} style={styles.grow} />
            <Shimmer w={78} h={14} />
          </View>
          <ShimmerLines lines={2} h={11} style={styles.reviewText} />
        </View>
      ))}
    </ShimmerGroup>
  );
}

/** The value of a stat strip cell (earnings, orders) while it is not known yet. */
export function ValueSkeleton({ w = 72, h = 18, onDark, style }: { w?: number; h?: number; onDark?: boolean; style?: StyleProp<ViewStyle> }) {
  return <Shimmer w={w} h={h} r={6} onDark={onDark} style={style} />;
}

/** "Manage" on Home: the eight round-cornered shortcut tiles with their labels. */
export function ManageGridSkeleton({ count = 8 }: { count?: number }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Shimmer w={90} h={15} style={styles.title} />
      <ResponsiveGrid columns={{ phone: 4, tablet: 8 }} rowGap={18}>
        {Array.from({ length: count }, (_, i) => (
          <View key={i} style={styles.tile}>
            <Shimmer w={50} h={50} r={16} />
            <Shimmer w={44} h={10} />
          </View>
        ))}
      </ResponsiveGrid>
    </View>
  );
}

/** A white section with a title and rows of "label · value". */
export function PanelSkeleton({ rows = 3, title = true }: { rows?: number; title?: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      {title ? <Shimmer w={140} h={15} style={styles.title} /> : null}
      <View style={styles.kv}>
        {Array.from({ length: rows }, (_, i) => (
          <View key={i} style={styles.kvRow}>
            <Shimmer w="35%" h={11} />
            <Shimmer w="30%" h={11} />
          </View>
        ))}
      </View>
    </View>
  );
}

/** An order screen's body (customer card with call/chat/map buttons, address, items, details). */
export function OrderDetailSkeleton({ label = 'Loading the order' }: { label?: string }) {
  const styles = useStyles();
  return (
    <ShimmerGroup label={label}>
      <View style={styles.customer}>
        <View style={styles.head}>
          <Shimmer h={46} circle />
          <ShimmerLines lines={2} widths={['50%', '35%']} h={12} style={styles.grow} />
        </View>
        <View style={styles.actions}>
          {[0, 1, 2].map(i => (
            <Shimmer key={i} h={54} r={12} style={styles.grow} />
          ))}
        </View>
      </View>
      <View style={[styles.section, styles.address]}>
        <Shimmer w={36} h={36} r={10} />
        <ShimmerLines lines={2} widths={['40%', '85%']} h={11} style={styles.grow} />
      </View>
      <View style={styles.items}>
        <Shimmer w={150} h={15} style={styles.itemsTitle} />
        <RowSkeleton lead={{ w: 40, h: 40, circle: true }} lines={['50%', '70%']} />
        <RowSkeleton lead={{ w: 40, h: 40, circle: true }} lines={['45%', '60%']} divider />
      </View>
      <PanelSkeleton rows={4} />
    </ShimmerGroup>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: s(12), paddingHorizontal: s(16), backgroundColor: colors.surface },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  grow: { flex: 1, minWidth: 0 },
  right: { alignItems: 'flex-end', gap: s(6) },
  review: { marginTop: s(8), paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.surface },
  head: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  reviewText: { marginTop: s(12) },
  section: { marginTop: s(8), padding: s(16), backgroundColor: colors.surface },
  title: { marginBottom: s(14) },
  tile: { alignItems: 'center', gap: s(7) },
  kv: { gap: s(12) },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between' },
  customer: { paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.surface },
  actions: { flexDirection: 'row', gap: s(8), marginTop: s(12) },
  address: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  items: { marginTop: s(8), backgroundColor: colors.surface },
  boardSection: { marginTop: s(8), backgroundColor: colors.surface },
  boardHeader: { flexDirection: 'row', alignItems: 'center', gap: s(8), paddingVertical: s(10), paddingHorizontal: s(16) },
  itemsTitle: { marginTop: s(14), marginHorizontal: s(16), marginBottom: s(4) },
}));
