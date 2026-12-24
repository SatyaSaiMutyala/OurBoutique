import type { ReactNode } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { AppText, PressableScale } from '../../../components/common';
import { useResponsive } from '../../../hooks/useResponsive';
import { brand, createStyles } from '../../../theme';
import { MORE_STYLES, STYLE_CHIPS } from '../tailorData';

type Props = {
  /** Selected style id (null = "Women's Wear", every style). */
  selected: string | null;
  onSelect: (styleId: string | null) => void;
  onMore: () => void;
};

function Tile({ label, selected, onPress, children, accessibilityLabel }: { label: string; selected: boolean; onPress: () => void; children: ReactNode; accessibilityLabel?: string }) {
  const styles = useStyles();
  const { contentWidth, s } = useResponsive();
  // Six tiles fill the row; on small phones they keep 58px and the row scrolls.
  const width = Math.max(s(58), (Math.min(contentWidth, 720) - 2 * s(brand.gutter) - 5 * s(6)) / 6);
  return (
    <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ selected }} style={[styles.tile, { width }, selected && styles.tileOn]}>
      {children}
      <AppText size={11.5} lineHeight={13.5} weight={selected ? 'semibold' : 'medium'} color={selected ? brand.plum : brand.text} align="center" maxFontSizeMultiplier={1.1}>
        {label}
      </AppText>
    </PressableScale>
  );
}

/** Horizontally scrolling category tiles (Women's Wear · Kurtis · Sarees · Lehengas · Blouses · More). */
export function StyleChipRow({ selected, onSelect, onMore }: Props) {
  const styles = useStyles();
  const more = MORE_STYLES.find(x => x.id === selected);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.row}>
      {STYLE_CHIPS.map(chip => (
        <Tile key={chip.key} label={chip.label} selected={selected === chip.styleId} onPress={() => onSelect(chip.styleId)}>
          <Image source={chip.glyph} style={styles.glyph} resizeMode="contain" />
        </Tile>
      ))}
      <Tile label={more?.label ?? 'More'} accessibilityLabel={more ? `More styles, ${more.label} selected` : 'More styles'} selected={!!more} onPress={onMore}>
        <View style={styles.dots}>
          {[0, 1, 2].map(i => (
            <View key={i} style={styles.dot} />
          ))}
        </View>
      </Tile>
    </ScrollView>
  );
}

const useStyles = createStyles(({ s }) => ({
  bleed: { marginHorizontal: -s(brand.gutter) },
  row: { gap: s(6), paddingHorizontal: s(brand.gutter), paddingVertical: s(2) },
  tile: {
    minHeight: s(62),
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(3),
    paddingTop: s(6),
    paddingHorizontal: s(2),
    paddingBottom: s(5),
    borderRadius: s(12),
    borderWidth: 1.3,
    borderColor: 'transparent',
    backgroundColor: brand.chipTile,
  },
  tileOn: { borderColor: '#D7A6CC', backgroundColor: '#F3E2F7' },
  glyph: { width: s(30), height: s(30) },
  dots: { height: s(30), flexDirection: 'row', alignItems: 'center', gap: s(4) },
  dot: { width: s(7), height: s(7), borderRadius: s(4), backgroundColor: brand.plum },
}));
