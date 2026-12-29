import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, PressableScale } from '../common';
import { Shimmer } from '../feedback/Shimmer';
import { formatINR } from '../../utils/format';

export type EarningsBar = { month: string; amount: number };

export type EarningsChartProps = {
  data: EarningsBar[];
  /** Month currently highlighted (solid white bar). */
  selected: string;
  onSelect: (month: string) => void;
  /** The months are loading: see-through bars of different heights instead of an empty chart. */
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Monthly earnings bars drawn on the gradient money header (design 17).
 * Bars are proportional to the best month and grow in from the bottom (design class "grow").
 */
const LOADING_BARS = [45, 60, 38, 72, 55, 84];

export function EarningsChart({ data, selected, onSelect, loading, style }: EarningsChartProps) {
  const styles = useStyles();
  if (loading) {
    return (
      <View style={[styles.chart, style]}>
        {LOADING_BARS.map((h, i) => (
          <View key={i} style={styles.column}>
            <View style={styles.track}>
              <Shimmer w={26} h={h} r={6} onDark />
            </View>
            <Shimmer w={24} h={9} onDark />
          </View>
        ))}
      </View>
    );
  }
  const max = Math.max(1, ...data.map(d => d.amount));

  return (
    <View style={[styles.chart, style]}>
      {data.map((d, i) => (
        <Bar
          key={d.month}
          month={d.month}
          amount={d.amount}
          ratio={d.amount / max}
          index={i}
          active={d.month === selected}
          onPress={() => onSelect(d.month)}
        />
      ))}
    </View>
  );
}

type BarProps = {
  month: string;
  amount: number;
  ratio: number;
  index: number;
  active: boolean;
  onPress: () => void;
};

function Bar({ month, amount, ratio, index, active, onPress }: BarProps) {
  const styles = useStyles();
  const grow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // .grow { animation: grow 1s cubic-bezier(.2,.7,.2,1) both; animation-delay: i × 0.1s }
    Animated.timing(grow, {
      toValue: 1,
      duration: 1000,
      delay: index * 100,
      easing: Easing.bezier(0.2, 0.7, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [grow, index]);

  return (
    <PressableScale
      style={styles.column}
      onPress={onPress}
      activeScale={0.95}
      accessibilityLabel={`${month} earnings ${formatINR(amount)}`}
      accessibilityState={{ selected: active }}
    >
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.bar,
            active ? styles.barActive : styles.barIdle,
            { height: `${Math.round(ratio * 100)}%`, transform: [{ scaleY: grow }] },
          ]}
        />
      </View>
      <AppText size={11.5} color="white85">
        {month}
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  chart: {
    height: s(130),
    flexDirection: 'row',
    gap: s(4),
    paddingTop: s(16),
    paddingHorizontal: s(16),
    paddingBottom: s(14),
  },
  column: { flex: 1, alignItems: 'center', gap: s(6), height: '100%' },
  track: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  bar: {
    width: s(26),
    borderTopLeftRadius: s(6),
    borderTopRightRadius: s(6),
    borderBottomLeftRadius: s(2),
    borderBottomRightRadius: s(2),
    transformOrigin: 'bottom',
  },
  barIdle: { backgroundColor: colors.white35 },
  barActive: { backgroundColor: colors.white },
}));
