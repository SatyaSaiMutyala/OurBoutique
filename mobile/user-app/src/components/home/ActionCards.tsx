import { Image, View, type ImageSourcePropType } from 'react-native';
import { images } from '../../assets/images';
import { useGoToTab, type TabName } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import { useResponsive } from '../../hooks/useResponsive';
import { brand, createStyles } from '../../theme';
import { FadeInUp } from '../animations';
import { AppText, Icon, PressableScale } from '../common';

const ACTIONS: { tab: TabName; title: string; sub: string; icon: ImageSourcePropType; iconW: number }[] = [
  { tab: Routes.Tailoring, title: 'Book Tailor', sub: 'Doorstep Service', icon: images.v2.icons.sewing, iconW: 40 },
  { tab: Routes.Shop, title: 'Shop Now', sub: 'From Top Boutiques', icon: images.v2.icons.dress, iconW: 33 },
  { tab: Routes.Boutiques, title: 'Find Boutiques', sub: 'Near You', icon: images.v2.icons.store, iconW: 35 },
];

/** The three cards under the hero. `highlight` paints one pink (Shop Now on the Shop tab). */
export function ActionCards({ highlight }: { highlight?: TabName }) {
  const styles = useStyles();
  const { s } = useResponsive();
  const goToTab = useGoToTab();
  return (
    <View style={styles.row}>
      {ACTIONS.map((a, i) => {
        const on = a.tab === highlight;
        return (
          <FadeInUp key={a.tab} index={i + 1} style={styles.cell}>
            <PressableScale onPress={() => goToTab(a.tab)} accessibilityLabel={`${a.title} — ${a.sub}`} style={[styles.card, on && styles.cardOn]}>
              <Image source={a.icon} style={[styles.icon, { width: s(a.iconW) }]} resizeMode="contain" />
              <View style={styles.textRow}>
                <View style={styles.text}>
                  <AppText size={12.5} weight="semibold" letterSpacing={-0.2} color={brand.text} maxFontSizeMultiplier={1.1}>
                    {a.title}
                  </AppText>
                  <AppText size={10.5} color={brand.textMuted} maxFontSizeMultiplier={1.1} style={styles.sub}>
                    {a.sub}
                  </AppText>
                </View>
                <View style={[styles.arrow, on && styles.arrowOn]}>
                  <Icon name="arrowRight" size={14} color={brand.text} strokeWidth={2.2} />
                </View>
              </View>
            </PressableScale>
          </FadeInUp>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  row: { flexDirection: 'row', gap: s(8), marginTop: s(10) },
  cell: { flex: 1 },
  card: {
    flex: 1,
    gap: s(6),
    paddingTop: s(10),
    paddingRight: s(7),
    paddingBottom: s(10),
    paddingLeft: s(10),
    borderRadius: s(14),
    backgroundColor: brand.lavenderCard,
    borderWidth: 1,
    borderColor: brand.cardBorder,
    ...shadows.brandCard,
  },
  cardOn: { backgroundColor: brand.pinkCard, borderColor: '#F5C9DF' },
  icon: { height: s(33), alignSelf: 'center' },
  textRow: { flexDirection: 'row', alignItems: 'center', gap: s(4) },
  text: { flex: 1, minWidth: 0 },
  sub: { marginTop: 1 },
  arrow: { width: s(22), height: s(22), borderRadius: s(11), backgroundColor: '#F0E4F3', alignItems: 'center', justifyContent: 'center' },
  arrowOn: { backgroundColor: '#F8CFE3' },
}));
