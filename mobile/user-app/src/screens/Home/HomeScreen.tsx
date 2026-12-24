import { View } from 'react-native';
import { images } from '../../assets/images';
import { FadeInUp } from '../../components/animations';
import { CategoryTile, SectionTitle } from '../../components/brand';
import { ActionCards, CustomPromo, HeroCard, OrderSpotlight, TopBoutiques } from '../../components/home';
import { AppHeader, Screen } from '../../components/layout';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import { brand, createStyles } from '../../theme';

/** "Customise by Category" → Book Tailor filtered by style. */
const CUSTOMISE = [
  { name: 'Blouses', image: images.v2.categories.blouses, style: 'blouse' },
  { name: 'Kurtis', image: images.v2.categories.kurtis, style: 'kurti-set' },
  { name: 'Lehengas', image: images.v2.categories.lehengas, style: 'lehenga' },
  { name: 'Long Gowns', image: images.v2.categories.gowns, style: 'gown' },
];

/** Home: logo bar · hero · order spotlight · 3 actions · categories · custom promo · top boutiques. */
export default function HomeScreen() {
  const styles = useStyles();
  const goToTab = useGoToTab();
  return (
    <Screen header={<AppHeader transparent />} scrollHeader contentStyle={styles.content}>
      <HeroCard ctaLabel="Book Tailor" ringIcon onPress={() => goToTab(Routes.Tailoring)} />
      <OrderSpotlight />
      <ActionCards />

      <View style={styles.section}>
        <SectionTitle title="Customise by Category" onViewAll={() => goToTab(Routes.Tailoring)} />
        <View style={styles.tiles}>
          {CUSTOMISE.map((c, i) => (
            <FadeInUp key={c.style} index={i + 1} style={styles.tile}>
              <CategoryTile name={c.name} image={c.image} onPress={() => goToTab(Routes.Tailoring, { style: c.style })} />
            </FadeInUp>
          ))}
        </View>
      </View>

      <CustomPromo showTag />
      <TopBoutiques />
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  section: { marginTop: s(20) },
  tiles: { flexDirection: 'row', gap: s(8) },
  tile: { flex: 1 },
}));
