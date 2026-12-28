import { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { BoutiqueLogo, CategoryTile, ProductCard, RatingLine } from '../../components/brand';
import { AppText, Icon, PressableScale } from '../../components/common';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { popularSearches, searchAll } from '../../data/search';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { brand, colors, createStyles } from '../../theme';

function Suggestions({ title, onPick }: { title: string; onPick: (q: string) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.stretch}>
      <GroupTitle>{title}</GroupTitle>
      <View style={styles.chips}>
        {popularSearches().map(p => (
          <PressableScale key={p} onPress={() => onPick(p)} accessibilityLabel={`Search ${p}`} style={styles.chip}>
            <Icon name="search" size={13} color={brand.tagText} strokeWidth={2} />
            <AppText size={13.5} weight="medium" color={brand.tagText}>
              {p}
            </AppText>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

function GroupTitle({ children }: { children: string }) {
  const styles = useStyles();
  return (
    <AppText family="serif" weight="bold" size={18} color={brand.heading} style={styles.groupTitle} accessibilityRole="header">
      {children}
    </AppText>
  );
}

/** Search across boutiques, dresses and tailoring styles. */
export default function SearchScreen({ navigation, route }: RootStackScreenProps<'Search'>) {
  const styles = useStyles();
  const goToTab = useGoToTab();
  const [query, setQuery] = useState(route.params?.q ?? '');
  const results = useMemo(() => searchAll(query), [query]);

  return (
    <Screen header={<AppHeader title="Search" />} tabBar={Routes.Home} contentStyle={styles.content}>
      <View style={styles.stack}>
        <View style={styles.field}>
          <Icon name="search" size={20} color={brand.plum} strokeWidth={2} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder="Search boutiques, dresses, styles…"
            placeholderTextColor={colors.textSubtle}
            accessibilityLabel="Search boutiques, dresses and styles"
            returnKeyType="search"
            autoCorrect={false}
            selectionColor={brand.magenta}
            maxFontSizeMultiplier={1.2}
            style={styles.input}
          />
          {query ? (
            <PressableScale onPress={() => setQuery('')} accessibilityLabel="Clear search" hitSlop={8} style={styles.clear}>
              <Icon name="close" size={15} color={brand.text} strokeWidth={2.2} />
            </PressableScale>
          ) : null}
        </View>

        {!results ? <Suggestions title="Popular searches" onPick={setQuery} /> : null}

        {results?.count === 0 ? (
          <View style={styles.none}>
            <View style={styles.noneDisc}>
              <Icon name="search" size={28} color={brand.plum} strokeWidth={1.8} />
            </View>
            <AppText family="serif" weight="bold" size={19} color={brand.heading} align="center">
              No results for “{query.trim()}”
            </AppText>
            <AppText size={14} color={brand.textMuted} align="center" style={styles.noneText}>
              Try a boutique name, a dress type or a tailoring style.
            </AppText>
            <Suggestions title="Try these" onPick={setQuery} />
          </View>
        ) : null}

        {results?.boutiques.length ? (
          <View>
            <GroupTitle>Boutiques</GroupTitle>
            <View style={styles.list}>
              {results.boutiques.map((b, i) => (
                <FadeInUp key={b.id} index={i + 1}>
                  <PressableScale onPress={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: b.id })} accessibilityLabel={b.name} style={styles.boutique}>
                    <BoutiqueLogo name={b.name} size={48} />
                    <View style={styles.boutiqueText}>
                      <AppText size={15} weight="semibold" color={brand.text}>
                        {b.name}
                      </AppText>
                      <RatingLine rating={b.rating} reviews={b.reviews} size={12.5} />
                      <AppText size={12} color={brand.textMuted}>
                        {b.area}, Hyderabad
                      </AppText>
                    </View>
                    <Icon name="chevronRight" size={20} color={brand.magenta} strokeWidth={2} />
                  </PressableScale>
                </FadeInUp>
              ))}
            </View>
          </View>
        ) : null}

        {results?.products.length ? (
          <View>
            <GroupTitle>Dresses</GroupTitle>
            <ResponsiveGrid columns={{ phone: 2, tablet: 3 }} gap={12}>
              {results.products.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </ResponsiveGrid>
          </View>
        ) : null}

        {results?.styles.length ? (
          <View>
            <GroupTitle>Tailoring styles</GroupTitle>
            <ResponsiveGrid columns={{ phone: 3, tablet: 6 }} gap={8}>
              {results.styles.map(x => (
                <CategoryTile key={x.id} name={x.name} image={x.image} onPress={() => goToTab(Routes.Tailoring, { style: x.id })} />
              ))}
            </ResponsiveGrid>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s, fs, fonts, shadows }) => ({
  content: { paddingTop: s(4), paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  stack: { gap: s(22) },
  stretch: { alignSelf: 'stretch' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    height: s(50),
    paddingLeft: s(16),
    paddingRight: s(8),
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
  },
  input: { flex: 1, height: '100%', padding: 0, fontFamily: fonts.regular, fontSize: fs(15.5), color: brand.text },
  clear: { width: s(30), height: s(30), borderRadius: s(15), backgroundColor: '#F0E4F3', alignItems: 'center', justifyContent: 'center' },
  groupTitle: { marginBottom: s(10) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8) },
  chip: { flexDirection: 'row', alignItems: 'center', gap: s(5), height: s(34), paddingHorizontal: s(14), borderRadius: 999, borderWidth: 1, borderColor: brand.cardBorder, backgroundColor: brand.tagBg },
  none: { alignItems: 'center', gap: s(8), paddingVertical: s(12) },
  noneDisc: { width: s(64), height: s(64), borderRadius: s(32), backgroundColor: brand.chipTile, alignItems: 'center', justifyContent: 'center' },
  noneText: { marginBottom: s(12) },
  list: { gap: s(10) },
  boutique: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(10),
    paddingHorizontal: s(12),
    borderRadius: s(14),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: colors.surface,
    ...shadows.brandCard,
  },
  boutiqueText: { flex: 1, minWidth: 0, gap: s(2) },
}));
