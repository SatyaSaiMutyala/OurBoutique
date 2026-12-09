import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

export type StarRatingProps = {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  /** Design size of each star. */
  size?: number;
};

/** Tappable star rating (read-only when onChange is omitted). */
export function StarRating({ value, onChange, max = 5, size = 36 }: StarRatingProps) {
  const styles = useStyles();
  return (
    <View style={styles.row} accessibilityRole="adjustable" accessibilityValue={{ min: 0, max, now: value }}>
      {Array.from({ length: max }, (_, i) => {
        const filled = i < value;
        return (
          <PressableScale
            key={i}
            disabled={!onChange}
            onPress={() => onChange?.(i + 1)}
            activeScale={0.85}
            accessibilityLabel={`${i + 1} star`}
          >
            <Icon
              name="star"
              size={size}
              color={filled ? colors.starStroke : colors.borderMuted}
              fill={filled ? 'star' : 'none'}
              strokeWidth={1.2}
            />
          </PressableScale>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
}));
