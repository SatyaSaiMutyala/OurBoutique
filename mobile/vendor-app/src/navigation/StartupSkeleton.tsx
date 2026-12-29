import { StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientView } from '../components/common';
import { ManageGridSkeleton, RowSkeleton, Shimmer, ShimmerGroup, ShimmerLines } from '../components/feedback';
import { ResponsiveContainer } from '../components/layout';
import { colors, createStyles } from '../theme';
import { Routes } from './routes';
import { TAB_ORDER, TabBarView } from './BottomTabBar';

/**
 * A saved login, while the boutique loads: Home's shape (pink header with the earnings strip, the
 * Manage tiles, the products rows and the tab bar) in shimmer, instead of a blank screen. Home then
 * takes its place with the real numbers.
 */
export function StartupSkeleton() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <ShimmerGroup label="Loading your boutique" style={styles.root}>
      <StatusBar barStyle="light-content" />
      <GradientView gradient="partnerHero" style={[styles.header, { paddingTop: insets.top + styles.topGap.height }]}>
        <View pointerEvents="none" style={styles.circle} />
        <ResponsiveContainer>
          <View style={styles.row}>
            <Shimmer h={40} circle onDark />
            <View style={styles.titles}>
              <Shimmer w={150} h={14} onDark />
              <Shimmer w={110} h={10} onDark />
            </View>
            <Shimmer h={36} circle onDark />
            <Shimmer h={36} circle onDark />
          </View>
          <View style={styles.toggle}>
            <Shimmer h={9} circle onDark />
            <Shimmer w={170} h={12} onDark style={styles.grow} />
            <Shimmer w={44} h={24} r={12} onDark />
          </View>
          <View style={styles.stats}>
            {[0, 1, 2].map(i => (
              <View key={i} style={[styles.stat, i > 0 && styles.statDivided]}>
                <Shimmer w={80} h={10} onDark />
                <Shimmer w={64} h={20} onDark />
              </View>
            ))}
          </View>
        </ResponsiveContainer>
      </GradientView>

      <View style={styles.body}>
        <ResponsiveContainer>
          <ManageGridSkeleton />
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ShimmerLines lines={1} widths={['45%']} h={15} style={styles.grow} />
              <Shimmer w={90} h={12} />
            </View>
            <RowSkeleton lead={{ w: 44, h: 44, r: 14 }} lines={['40%', '60%']} gap={14} />
            <RowSkeleton lead={{ w: 44, h: 44, r: 14 }} lines={['35%', '55%']} gap={14} divider />
          </View>
        </ResponsiveContainer>
      </View>

      <TabBarView routes={TAB_ORDER} activeIndex={TAB_ORDER.indexOf(Routes.Home)} />
    </ShimmerGroup>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  header: { overflow: 'hidden' },
  topGap: { height: s(6) },
  circle: {
    position: 'absolute',
    right: -s(50),
    top: -s(60),
    width: s(200),
    height: s(200),
    borderRadius: s(100),
    backgroundColor: colors.overlayFaint,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10), paddingHorizontal: s(16) },
  titles: { flex: 1, gap: s(7) },
  toggle: {
    marginTop: s(12),
    marginHorizontal: s(16),
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    paddingVertical: s(10),
    paddingHorizontal: s(12),
    borderRadius: s(12),
    backgroundColor: colors.ordGlass,
  },
  grow: { flex: 1 },
  stats: { flexDirection: 'row', paddingTop: s(16), paddingHorizontal: s(16), paddingBottom: s(18) },
  stat: { flex: 1, gap: s(8) },
  statDivided: { borderLeftWidth: 1, borderLeftColor: colors.ordDivider, paddingLeft: s(14) },
  body: { flex: 1, overflow: 'hidden' },
  section: { marginTop: s(8), backgroundColor: colors.surface },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingHorizontal: s(16), paddingTop: s(14), paddingBottom: s(8) },
}));
