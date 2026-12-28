import { useEffect, useRef, type Ref } from 'react';
import { ActivityIndicator, Platform, TextInput, View, type TextInputInstance } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, colors, createStyles } from '../../../theme';
import { useResponsive } from '../../../hooks/useResponsive';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { ResponsiveContainer } from '../../../components/layout';
import { FadeInUp } from '../../../components/animations';
import { Bounce, PulseRing } from '../../../components/animations';
import type { PlaceSuggestion } from '../../../contract';
import type { Pin } from '../useAddressPin';
import { MAP_COLORS } from './MapIllustration';

/** rgba(194,24,91,0.35) — pin shadow ellipse (not in theme/colors.ts). */
const PIN_SHADOW = colors.pinShadow;

/** Design map height below the 48px status bar (360 − 48). */
const MAP_BODY = 312;

/** How far the map shows around the pin (street level). */
const DELTA = 0.005;

export type LocationMapProps = {
  searchRef?: Ref<TextInputInstance>;
  onUseCurrentLocation?: () => void;
  /** Shows a back chevron inside the search bar (no header on this screen). */
  onBack?: () => void;
  /** Where the map opens. */
  center: Pin;
  /** Fly here when it changes (a suggestion she picked, the phone's position). */
  target?: { pin: Pin; seq: number } | null;
  /** The map stopped moving: the spot under the pin, and whether her finger moved it. */
  onIdle?: (pin: Pin, byHand: boolean) => void;
  query?: string;
  onChangeQuery?: (text: string) => void;
  suggestions?: PlaceSuggestion[];
  onPick?: (s: PlaceSuggestion) => void;
  locating?: boolean;
};

/**
 * Map hero of Set Location: illustrated map, floating search bar,
 * "Tailor will visit here" tooltip with a bouncing pin and a pulsing shadow.
 */
export function LocationMap({ searchRef, onUseCurrentLocation, onBack, center, target, onIdle, query, onChangeQuery, suggestions = [], onPick, locating }: LocationMapProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { s, select } = useResponsive();
  const mapRef = useRef<MapView>(null);

  const body = select({ phone: s(MAP_BODY), tablet: s(380), largeTablet: s(420) });
  // Keep the pin group at the same relative height as in the design.
  const k = body / s(MAP_BODY);
  const y = (designTop: number) => insets.top + s(designTop - 48) * k;
  // The pin's tip sits below the middle of the map: pad the map's top so its centre is the tip, and
  // the spot saved is the one under the pin.
  const height = insets.top + body;
  const tip = y(226);
  const padTop = Math.max(0, 2 * tip - height);

  useEffect(() => {
    if (!target) return;
    mapRef.current?.animateToRegion({ latitude: target.pin.lat, longitude: target.pin.lng, latitudeDelta: DELTA, longitudeDelta: DELTA }, 450);
  }, [target]);

  return (
    <View style={[styles.root, { height }]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={{ latitude: center.lat, longitude: center.lng, latitudeDelta: DELTA, longitudeDelta: DELTA }}
        mapPadding={{ top: padTop, right: 0, bottom: 0, left: 0 }}
        onRegionChangeComplete={(r, details) => onIdle?.({ lat: r.latitude, lng: r.longitude }, details?.isGesture !== false)}
        showsPointsOfInterests={false}
        toolbarEnabled={false}
        pitchEnabled={false}
        rotateEnabled={false}
        accessibilityLabel="Map. Move it to put the pin at your door."
      />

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
            value={query}
            onChangeText={onChangeQuery}
            placeholder="Search area, street name…"
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.accent}
            returnKeyType="search"
            style={styles.searchInput}
            maxFontSizeMultiplier={1.3}
            accessibilityLabel="Search area or street name"
          />
        </ResponsiveContainer>
        {suggestions.length ? (
          <ResponsiveContainer style={styles.suggestions}>
            {suggestions.map(sug => (
              <PressableScale key={sug.placeId} onPress={() => onPick?.(sug)} accessibilityLabel={`${sug.main}, ${sug.secondary}`} style={styles.suggestion}>
                <Icon name="mapPin" size={16} color={brand.plum} strokeWidth={2} />
                <View style={styles.grow}>
                  <AppText size={13.5} weight="semibold" numberOfLines={1}>
                    {sug.main}
                  </AppText>
                  {sug.secondary ? (
                    <AppText size={12} color="textMuted" numberOfLines={1}>
                      {sug.secondary}
                    </AppText>
                  ) : null}
                </View>
              </PressableScale>
            ))}
          </ResponsiveContainer>
        ) : null}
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
        {locating ? <ActivityIndicator size="small" color={brand.plum} /> : <Icon name="navigation" size={15} color={brand.plum} strokeWidth={2} />}
        <AppText size={13} weight="bold" color={brand.plum}>
          Use current location
        </AppText>
      </PressableScale>
    </View>
  );
}

const useStyles = createStyles(({ s, fs, fonts, shadows: sh }) => ({
  root: { overflow: 'hidden', backgroundColor: MAP_COLORS.ground },
  map: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  grow: { flex: 1, minWidth: 0 },
  suggestions: { marginTop: s(6), paddingVertical: s(4), backgroundColor: colors.white, borderRadius: s(12), ...sh.card },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: s(10), paddingVertical: s(9), paddingHorizontal: s(14) },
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
