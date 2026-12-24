import type { ReactNode } from 'react';
import { Image, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { RootStackParamList } from '../../navigation/types';
import { useCart } from '../../store/ShopProvider';
import { brand, colors, createStyles } from '../../theme';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { PressableScale } from '../common/PressableScale';
import { ResponsiveContainer } from './ResponsiveContainer';

export type AppHeaderProps = {
  /** Page title under the logo bar ("Book Tailor", "My Bag"). Omit on Home / Shop. */
  title?: string;
  subtitle?: string;
  /** Back arrow before the title (default true). Defaults to navigation.goBack(), or Home. */
  showBack?: boolean;
  onBack?: () => void;
  /** Right side of the title row ("View All", actions). */
  right?: ReactNode;
  /** Replaces the title row entirely. */
  titleRow?: ReactNode;
  /** Extra content under the title row (search, stepper…), on white. */
  children?: ReactNode;
  /** Hide the search + bag actions (e.g. checkout). */
  hideActions?: boolean;
  /** No white background — Home / Shop, where the hero photo rises behind the logo bar. */
  transparent?: boolean;
};

/** Bag icon with the magenta count badge (top-right of every screen). */
export function BagButton() {
  const styles = useStyles();
  const { count } = useCart();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  return (
    <PressableScale
      onPress={() => navigation.navigate(Routes.Cart)}
      accessibilityLabel={count ? `Bag, ${count} item${count === 1 ? '' : 's'}` : 'Bag'}
      style={styles.action}
    >
      <Icon name="bag" size={29} color={brand.text} strokeWidth={1.8} />
      {count > 0 ? (
        <View style={styles.badge}>
          <AppText size={11.5} weight="bold" color="white" maxFontSizeMultiplier={1}>
            {count}
          </AppText>
        </View>
      ) : null}
    </PressableScale>
  );
}

/**
 * Header of every signed-in screen — same as the website's phone view:
 * white logo bar with search + bag, then "← Title" (+ right action) on pushed screens.
 */
export function AppHeader({ title, subtitle, showBack = true, onBack, right, titleRow, children, hideActions, transparent }: AppHeaderProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const goToTab = useGoToTab();
  const handleBack = onBack ?? (() => (navigation.canGoBack() ? navigation.goBack() : goToTab(Routes.Home)));

  return (
    <View style={[!transparent && styles.root, { paddingTop: insets.top }]}>
      <ResponsiveContainer>
        <View style={styles.logoBar}>
          <PressableScale onPress={() => goToTab(Routes.Home)} accessibilityLabel="My Style Boutique — home">
            <Image source={images.v2.logo} style={styles.logo} resizeMode="contain" />
          </PressableScale>
          {!hideActions && (
            <View style={styles.actions}>
              <PressableScale onPress={() => navigation.navigate(Routes.Search)} accessibilityLabel="Search" style={styles.action}>
                <Icon name="search" size={27} color={brand.text} strokeWidth={1.9} />
              </PressableScale>
              <BagButton />
            </View>
          )}
        </View>
        {titleRow ??
          (title ? (
            <View style={styles.titleRow}>
              {showBack && (
                <PressableScale onPress={handleBack} accessibilityLabel="Back" hitSlop={8} style={styles.back}>
                  <Icon name="arrowLeft" size={24} color={brand.plum} strokeWidth={2.2} />
                </PressableScale>
              )}
              <View style={[styles.titles, !showBack && styles.titlesNoBack]}>
                <AppText size={21} weight="bold" color={brand.heading} letterSpacing={-0.2} numberOfLines={1} accessibilityRole="header">
                  {title}
                </AppText>
                {subtitle ? (
                  <AppText size={12.5} color={brand.textMuted} numberOfLines={1} style={styles.subtitle}>
                    {subtitle}
                  </AppText>
                ) : null}
              </View>
              {right ? <View style={styles.right}>{right}</View> : null}
            </View>
          ) : null)}
        {children}
      </ResponsiveContainer>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.surface },
  logoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: s(6),
    paddingRight: s(10),
    paddingBottom: s(2),
    paddingLeft: s(6),
  },
  logo: { width: s(146), height: s(61) },
  actions: { flexDirection: 'row', alignItems: 'center', gap: s(14) },
  action: { padding: s(6) },
  badge: {
    position: 'absolute',
    top: -1,
    right: -s(3),
    minWidth: s(20),
    height: s(20),
    paddingHorizontal: s(4),
    borderRadius: s(10),
    backgroundColor: brand.badge,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    paddingTop: s(4),
    paddingRight: s(14),
    paddingBottom: s(10),
    paddingLeft: s(10),
  },
  back: { padding: s(4) },
  titles: { flex: 1, minWidth: 0 },
  titlesNoBack: { paddingLeft: s(4) },
  subtitle: { marginTop: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: s(8) },
}));
