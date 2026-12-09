import { memo } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, PressableScale } from '../common';
import { ResponsiveContainer } from '../layout';

export type NumericKeypadProps = {
  /** Called with '0' … '9'. */
  onDigit: (digit: string) => void;
  /** Called by the ⌫ key. */
  onDelete: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

/** Max width of the key grid on tablets (unscaled px). */
const TABLET_MAX_WIDTH = 460;

/**
 * In-app numeric keypad pinned to the bottom of the auth screens (design: 3-column grid,
 * white 54px keys on a soft pink tray). Full-bleed tray; keys centred in a readable column on tablets.
 */
export const NumericKeypad = memo(function NumericKeypadImpl({ onDigit, onDelete, disabled, style }: NumericKeypadProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { s, isPhone, isLandscape } = useResponsive();
  // Landscape phones have little vertical room — use shorter keys.
  const keyHeight = isPhone && isLandscape ? s(40) : s(54);

  return (
    <View style={[styles.tray, { paddingBottom: Math.max(insets.bottom, styles.minBottom.height) }, style]}>
      <ResponsiveContainer maxWidth={TABLET_MAX_WIDTH} style={styles.grid}>
        {KEYS.map((key, index) => {
          if (key === '') {
            return <View key={`blank-${index}`} style={[styles.cell, { height: keyHeight }]} />;
          }
          const isDelete = key === 'del';
          return (
            <View key={key} style={styles.cell}>
              <PressableScale
                disabled={disabled}
                accessibilityLabel={isDelete ? 'Delete' : key}
                onPress={() => (isDelete ? onDelete() : onDigit(key))}
                style={[styles.key, { height: keyHeight }]}
              >
                {isDelete ? (
                  <BackspaceGlyph size={s(26)} />
                ) : (
                  <AppText size={24} weight="medium">
                    {key}
                  </AppText>
                )}
              </PressableScale>
            </View>
          );
        })}
      </ResponsiveContainer>
    </View>
  );
});

/** ⌫ glyph as drawn by the design's system font. */
function BackspaceGlyph({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M8.5 5.5H20a1.5 1.5 0 011.5 1.5v10a1.5 1.5 0 01-1.5 1.5H8.5L2.5 12z"
        stroke={colors.text}
        strokeWidth={1.9}
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M11.5 9l6 6M17.5 9l-6 6" stroke={colors.text} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}

const useStyles = createStyles(({ s }) => ({
  tray: {
    backgroundColor: colors.surfaceMuted,
    paddingTop: s(8),
    paddingHorizontal: s(6),
  },
  minBottom: { height: s(28) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: s(6), columnGap: s(6) },
  // 3 equal columns with two 6px gaps.
  cell: { width: '31.5%', flexGrow: 1 },
  key: {
    borderRadius: s(10),
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
