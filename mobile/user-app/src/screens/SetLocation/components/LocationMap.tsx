import type { Ref } from 'react';
import { TextInput, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, colors, createStyles } from '../../../theme';
import { useResponsive } from '../../../hooks/useResponsive';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { ResponsiveContainer } from '../../../components/layout';
import { FadeInUp } from '../../../components/animations';
import { Bounce, PulseRing } from '../../../components/animations';
import { MAP_COLORS, MapIllustration } from './MapIllustration';

/** rgba(194,24,91,0.35) — pin shadow ellipse (not in theme/colors.ts). */
const PIN_SHADOW = colors.pinShadow;

/** Design map height below the 48px status bar (360 − 48). */
const MAP_BODY = 312;

export type LocationMapProps = {
  searchRef?: Ref<TextInputInstance>;
  onUseCurrentLocation?: () => void;
  /** Shows a back chevron inside the search bar (no header on this screen). */
  onBack?: () => void;
};

/**
 * Map hero of Set Location: illustrated map, floating search bar,
 * "Tailor will visit here" tooltip with a bouncing pin and a pulsing shadow.
 */
export function LocationMap({ searchRef, onUseCurrentLocation, onBack }: LocationMapProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { s, select } = useResponsive();

  const body = select({ phone: s(MAP_BODY), tablet: s(380), largeTablet: s(420) });
  // Keep the pin group at the same relative height as in the design.
  const k = body / s(MAP_BODY);
  const y = (designTop: number) => insets.top + s(designTop - 48) * k;

  return (
    <View style={[styles.root, { height: insets.top + body }]}>
      <MapIllustration />

      <View style={[styles.searchWrap, { top: insets.top + s(4) }]}>
        <ResponsiveContainer style={styles.search}>
          {onBack ? (
            <PressableScale onPress={onBack} accessibilityLabel="Back" hitSlop={10}>
              <Icon name="chevronLeft" size={22} color={brand.plum} strokeWidth={2.4} />
            </PressableScale>
          ) : null}
          <Icon name="search" size={18} color={brand.plum} strokeWidth={2} />
          <TextInput
            ref={searchRef}
            placeholder="Search area, street name…"
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.accent}
            returnKeyType="search"
            style={styles.searchInput}
            maxFontSizeMultiplier={1.3}
            accessibilityLabel="Search area or street name"
          />
        </ResponsiveContainer>
      </View>

      <View pointerEvents="none" style={[styles.center, { top: y(150) }]}>
        <FadeInUp>
          <View style={styles.tooltip}>
            <AppText size={12.5} weight="semibold" color="white">
              Tailor will visit here
            </AppText>
          </View>
        </FadeInUp>
      </View>

      <View pointerEvents="none" style={[styles.center, { top: y(226) }]}>
        <PulseRing style={styles.pinShadow} />
      </View>

      <View pointerEvents="none" style={[styles.center, { top: y(186) }]}>
        <Bounce>
          <Icon name="mapPin" size={40} color="white" fill="pin" strokeWidth={1.3} />
        </Bounce>
      </View>

      <PressableScale
        onPress={onUseCurrentLocation}
        accessibilityLabel="Use current location"
        style={[styles.locate, styles.locateOffset]}
      >
        <Icon name="navigation" size={15} color={brand.plum} strokeWidth={2} />
        <AppText size={13} weight="bold" color={brand.plum}>
          Use current location
        </AppText>
      </PressableScale>
    </View>
  );
}

const useStyles = createStyles(({ s, fs, fonts, shadows: sh }) => ({
  root: { overflow: 'hidden', backgroundColor: MAP_COLORS.ground },
  searchWrap: { position: 'absolute', left: s(12), right: s(12) },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    height: s(46),
    paddingHorizontal: s(14),
    backgroundColor: colors.white,
    borderRadius: s(12),
    ...sh.card,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
    fontFamily: fonts.regular,
    fontSize: fs(14),
    color: colors.text,
  },
  center: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  tooltip: {
    paddingVertical: s(7),
    paddingHorizontal: s(12),
    borderRadius: s(10),
    backgroundColor: colors.text,
  },
  pinShadow: { width: s(32), height: s(12), borderRadius: s(6), backgroundColor: PIN_SHADOW },
  locate: {
    position: 'absolute',
    right: s(14),
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(6),
    paddingVertical: s(9),
    paddingHorizontal: s(12),
    borderRadius: s(22),
    backgroundColor: colors.white,
    ...sh.soft,
  },
  locateOffset: { bottom: s(40) },
}));
