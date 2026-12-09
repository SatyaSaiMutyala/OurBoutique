import { useEffect, useRef } from 'react';
import { Animated, View, type ImageSourcePropType } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, Chip, Icon, PressableScale } from '../../../components/common';

/** Rating star colours from the design (gold fill / amber stroke / muted mauve outline). */
const STAR_FILL = colors.starFill;
const STAR_STROKE = colors.starStroke;
const STAR_EMPTY_STROKE = colors.starEmpty;

type Props = {
  avatar: ImageSourcePropType;
  boutique: string;
  rating: number;
  onRate: (value: number) => void;
  label: string;
  tags: string[];
  selectedTags: number[];
  onToggleTag: (index: number) => void;
};

function RatingStar({ index, rating, onRate }: { index: number; rating: number; onRate: (v: number) => void }) {
  const n = index + 1;
  const filled = n <= rating;
  const scale = useRef(new Animated.Value(n === rating ? 1.12 : 1)).current;
  useEffect(() => {
    Animated.spring(scale, { toValue: n === rating ? 1.12 : 1, useNativeDriver: true, speed: 20, bounciness: 8 }).start();
  }, [scale, n, rating]);
  return (
    <PressableScale onPress={() => onRate(n)} activeScale={0.85} accessibilityLabel={`${n} star`} accessibilityState={{ selected: filled }} hitSlop={4}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Icon name="star" size={40} color={filled ? STAR_STROKE : STAR_EMPTY_STROKE} fill={filled ? STAR_FILL : colors.white} strokeWidth={1.3} />
      </Animated.View>
    </PressableScale>
  );
}

/** "How was <boutique>?" — star rating, verdict label and feedback tags (design 15). */
export function RatingCard({ avatar, boutique, rating, onRate, label, tags, selectedTags, onToggleTag }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Avatar source={avatar} size={40} />
        <AppText size={16} weight="bold" style={styles.question}>
          {`How was ${boutique}?`}
        </AppText>
      </View>
      <View style={styles.stars} accessibilityRole="adjustable" accessibilityValue={{ min: 0, max: 5, now: rating }}>
        {[0, 1, 2, 3, 4].map(i => (
          <RatingStar key={i} index={i} rating={rating} onRate={onRate} />
        ))}
      </View>
      <AppText size={13.5} color="textMuted" align="center" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.tags}>
        {tags.map((tag, i) => (
          <Chip
            key={tag}
            label={tag}
            size="sm"
            variant="solid"
            selected={selectedTags.includes(i)}
            onPress={() => onToggleTag(i)}
            style={[styles.chip, !selectedTags.includes(i) && styles.chipIdle]}
          />
        ))}
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.surface, paddingVertical: s(18), paddingHorizontal: s(16), alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s(10) },
  question: { flexShrink: 1 },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: s(8), marginTop: s(14) },
  label: { marginTop: s(6) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: s(8), marginTop: s(12) },
  chip: { height: s(30), paddingHorizontal: s(12) },
  chipIdle: { borderColor: colors.borderStrong },
}));
