import { View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { boutiques, useBoutiqueCatalogue } from '../../data/boutiques';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { RootStackParamList } from '../../navigation/types';
import { brand, colors, createStyles } from '../../theme';
import { FadeInUp } from '../animations';
import { BoutiqueLogo, LocationLine, PillButton, RatingLine, SectionTitle } from '../brand';
import { AppText } from '../common';

/** Our 3 best-rated partner boutiques (read at render: the boutiques come from the API). */
const topBoutiques = () => [...boutiques].sort((a, b) => b.rating - a.rating).slice(0, 3);

/** "Top Boutiques" + View All: logo · name · rating · area · "Explore Store →". */
export function TopBoutiques() {
  const styles = useStyles();
  useBoutiqueCatalogue();
  const goToTab = useGoToTab();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  return (
    <View style={styles.root}>
      <SectionTitle title="Top Boutiques" onViewAll={() => goToTab(Routes.Boutiques)} />
      <View style={styles.list}>
        {topBoutiques().map((b, i) => (
          <FadeInUp key={b.id} index={i + 1}>
            <View style={styles.card}>
              <BoutiqueLogo name={b.name} size={62} />
              <View style={styles.text}>
                <AppText size={15} weight="semibold" color={brand.text} numberOfLines={2}>
                  {b.name}
                </AppText>
                <RatingLine rating={b.rating} reviews={b.reviews} size={12.5} />
                <LocationLine size={12}>{`${b.area}, Hyderabad`}</LocationLine>
              </View>
              <PillButton
                title="Explore Store"
                variant="outline"
                size="sm"
                height={30}
                fontSize={12.5}
                paddingHorizontal={10}
                gap={4}
                accessibilityLabel={`Explore ${b.name}`}
                onPress={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: b.id })}
                style={styles.cta}
              />
            </View>
          </FadeInUp>
        ))}
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  root: { marginTop: s(20) },
  list: { gap: s(10) },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(10),
    paddingRight: s(12),
    paddingLeft: s(14),
    borderRadius: s(14),
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: brand.cardBorder,
    ...shadows.brandCard,
  },
  text: { flex: 1, minWidth: 0, gap: s(3) },
  cta: { marginTop: s(4) },
}));
