import { useEffect, useRef } from 'react';
import { Animated, View, type ImageSourcePropType } from 'react-native';
import { BrandCard } from '../../../components/brand';
import { AppText, Avatar, Icon, PressableScale } from '../../../components/common';
import { brand, colors, createStyles } from '../../../theme';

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
        <Icon name="star" size={40} color={filled ? brand.star : brand.stepIdle} fill={filled ? brand.star : colors.white} strokeWidth={1.3} />
      </Animated.View>
    </PressableScale>
  );
}

/** "How was <boutique>?" — star rating, verdict label and feedback tag pills. */
export function RatingCard({ avatar, boutique, rating, onRate, label, tags, selectedTags, onToggleTag }: Props) {
  const styles = useStyles();
  return (
    <BrandCard tone="white" style={styles.root}>
      <View style={styles.header}>
        <Avatar source={avatar} size={42} borderColor={brand.cardBorder} borderWidth={1} />
        <AppText family="serif" size={19} weight="bold" color={brand.heading} style={styles.question}>
          {`How was ${boutique}?`}
        </AppText>
      </View>
      <View style={styles.stars} accessibilityRole="adjustable" accessibilityValue={{ min: 0, max: 5, now: rating }}>
        {[0, 1, 2, 3, 4].map(i => (
          <RatingStar key={i} index={i} rating={rating} onRate={onRate} />
        ))}
      </View>
      <AppText size={14} weight="semibold" color={brand.magenta} align="center" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.tags}>
        {tags.map((tag, i) => {
          const selected = selectedTags.includes(i);
          return (
            <PressableScale key={tag} onPress={() => onToggleTag(i)} accessibilityLabel={tag} accessibilityState={{ selected }} style={[styles.tag, selected && styles.tagOn]}>
              <AppText size={12.5} weight={selected ? 'semibold' : 'medium'} color={selected ? 'white' : brand.tagText}>
                {tag}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
    </BrandCard>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingVertical: s(18), paddingHorizontal: s(16), alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s(10) },
  question: { flexShrink: 1 },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: s(8), marginTop: s(14) },
  label: { marginTop: s(6) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: s(8), marginTop: s(12) },
  tag: { height: s(32), justifyContent: 'center', paddingHorizontal: s(14), borderRadius: 999, borderWidth: 1, borderColor: brand.cardBorder, backgroundColor: brand.tagBg },
  tagOn: { borderColor: brand.plum, backgroundColor: brand.plum },
}));
