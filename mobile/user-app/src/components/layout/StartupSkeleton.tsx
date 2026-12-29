import { Image, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { Routes } from '../../navigation/routes';
import { SplashHero } from '../../screens/Splash/components';
import { loadSession } from '../../services/api/session';
import { brand, brandGradients, colors, createStyles } from '../../theme';
import { GradientView } from '../common/GradientView';
import { Icon } from '../common/Icon';
import { Shimmer, ShimmerGroup, ShimmerLines } from '../feedback/Shimmer';
import { StoreCardSkeleton } from '../feedback/skeletons';
import { ResponsiveContainer } from './ResponsiveContainer';
import { TabBarView } from './AppTabBar';

/** Home while the catalogue loads: the logo bar and tab bar as they are, the rest as soft shapes. */
function HomeSkeleton() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <ResponsiveContainer>
          <View style={styles.logoBar}>
            <Image source={images.v2.logo} style={styles.logo} resizeMode="contain" accessibilityLabel="My Style Boutique" />
            <View style={styles.actions}>
              <View style={styles.action}>
                <Icon name="search" size={27} color={brand.text} strokeWidth={1.9} />
              </View>
              <View style={styles.action}>
                <Icon name="bag" size={29} color={brand.text} strokeWidth={1.8} />
              </View>
            </View>
          </View>
        </ResponsiveContainer>
      </View>
      <ShimmerGroup label="Loading" style={styles.body}>
        <ResponsiveContainer style={styles.content}>
          <GradientView gradient={brandGradients.heroPeach} style={styles.hero}>
            <Shimmer w="38%" h={12} style={styles.onPeach} />
            <Shimmer w="52%" h={20} r={7} style={styles.onPeach} />
            <Shimmer w="44%" h={11} style={styles.onPeach} />
            <Shimmer w={118} h={30} r={999} style={styles.onPeach} />
          </GradientView>
          <View style={styles.row}>
            {[0, 1, 2].map(i => (
              <View key={i} style={styles.action3}>
                <Shimmer w={40} h={33} r={8} />
                <Shimmer w="80%" h={11} />
                <Shimmer w="60%" h={9} />
              </View>
            ))}
          </View>
          <View style={styles.titleRow}>
            <Shimmer w="46%" h={19} r={7} />
            <Shimmer w={58} h={13} />
          </View>
          <View style={styles.row}>
            {[0, 1, 2, 3].map(i => (
              <View key={i} style={styles.tile}>
                <Shimmer h={84} r={0} />
                <View style={styles.tileName}>
                  <Shimmer w="70%" h={10} />
                </View>
              </View>
            ))}
          </View>
          <View style={styles.titleRow}>
            <Shimmer w="40%" h={19} r={7} />
            <Shimmer w={58} h={13} />
          </View>
          <View style={styles.list}>
            <StoreCardSkeleton />
            <StoreCardSkeleton />
          </View>
        </ResponsiveContainer>
      </ShimmerGroup>
      <TabBarView active={Routes.Home} />
    </View>
  );
}

/** The welcome screen while the catalogue loads: its pink hero as it is, the sheet as soft shapes. */
function WelcomeSkeleton() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, styles.white]}>
      <StatusBar barStyle="dark-content" />
      <SplashHero />
      <ShimmerGroup label="Loading" style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, styles.sheetBottom.height) }]}>
        {[0, 1, 2].map(i => (
          <View key={i} style={styles.feature}>
            <Shimmer circle h={40} />
            <ShimmerLines lines={2} widths={['55%', '80%']} style={styles.grow} />
          </View>
        ))}
        <View style={styles.cta}>
          <Shimmer h={54} r={999} />
          <Shimmer w="60%" h={14} style={styles.center} />
        </View>
      </ShimmerGroup>
    </View>
  );
}

/**
 * The first screen while the boutiques and dresses load: the screen the app is about to open (Home when
 * she is logged in, the welcome screen otherwise) in soft shapes — never a blank page.
 */
export function StartupSkeleton() {
  return loadSession() ? <HomeSkeleton /> : <WelcomeSkeleton />;
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  white: { backgroundColor: colors.surface },
  header: { backgroundColor: colors.surface },
  logoBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: s(6), paddingRight: s(10), paddingBottom: s(2), paddingLeft: s(6) },
  logo: { width: s(146), height: s(61) },
  actions: { flexDirection: 'row', alignItems: 'center', gap: s(14) },
  action: { padding: s(6) },
  body: { flex: 1, overflow: 'hidden' },
  content: { paddingHorizontal: s(brand.gutter) },
  hero: { marginTop: s(6), height: s(142), borderRadius: s(14), paddingVertical: s(15), paddingHorizontal: s(17), gap: s(8) },
  onPeach: { backgroundColor: 'rgba(255,255,255,0.6)' },
  row: { flexDirection: 'row', gap: s(8), marginTop: s(10) },
  action3: { flex: 1, gap: s(6), padding: s(10), borderRadius: s(14), borderWidth: 1, borderColor: brand.cardBorder, backgroundColor: brand.lavenderCard },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: s(20) },
  tile: { flex: 1, borderRadius: s(12), overflow: 'hidden', backgroundColor: brand.tileBg },
  tileName: { alignItems: 'center', paddingVertical: s(8) },
  list: { gap: s(10), marginTop: s(12) },
  sheet: { flex: 1, backgroundColor: colors.surface, marginTop: -s(28), borderTopLeftRadius: s(28), borderTopRightRadius: s(28), paddingTop: s(26), paddingHorizontal: s(20), gap: s(18) },
  sheetBottom: { height: s(30) },
  feature: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  grow: { flex: 1 },
  cta: { marginTop: 'auto', gap: s(12) },
  center: { alignSelf: 'center' },
}));
