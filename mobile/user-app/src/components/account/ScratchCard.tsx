import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, GradientView, Icon, PressableScale } from '../common';
import { Bob, Shine } from '../animations';

/** Design: "from order …" caption at opacity .8 on the gradient card. */
const WHITE_80 = colors.white80;

export type ScratchCardProps = {
  /** Value shown once revealed ("₹100", "FREE"). */
  value: string;
  label: string;
  revealed: boolean;
  /** Order the card came from — shown while unscratched. */
  orderId?: string;
  /** Called half-way through the flip; flip `revealed` to true here. */
  onReveal?: () => void;
  /** Press on an already revealed card. */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Icon "pop" entrance (design class "pop"). */
function PopIn({ children }: { children: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }).start();
  }, [v]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  return <Animated.View style={{ opacity: v, transform: [{ scale }] }}>{children}</Animated.View>;
}

/**
 * Reward scratch card. Unrevealed → brand gradient "Tap to scratch" with shine;
 * tapping flips the card and reveals the reward.
 */
export function ScratchCard({ value, label, revealed, orderId, onReveal, onPress, style }: ScratchCardProps) {
  const styles = useStyles();
  const flip = useRef(new Animated.Value(1)).current;
  const busy = useRef(false);

  const handleScratch = () => {
    if (busy.current) return;
    busy.current = true;
    Animated.timing(flip, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
      onReveal?.();
      Animated.spring(flip, { toValue: 1, friction: 6, tension: 90, useNativeDriver: true }).start(() => {
        busy.current = false;
      });
    });
  };

  const rotateY = flip.interpolate({ inputRange: [0, 1], outputRange: ['90deg', '0deg'] });
  const scale = flip.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });

  return (
    <PressableScale
      onPress={revealed ? onPress : handleScratch}
      disabled={revealed && !onPress}
      accessibilityLabel={revealed ? `${value} ${label}` : 'Tap to scratch'}
      style={style}
    >
      <Animated.View style={[styles.card, { transform: [{ perspective: 800 }, { rotateY }, { scale }] }]}>
        {revealed ? (
          <View style={[styles.fill, styles.revealed]}>
            <PopIn>
              <Icon name="gift" size={30} color="primary" fill="tintPink" strokeWidth={1.6} />
            </PopIn>
            <AppText size={22} weight="bold" color="primaryDark" numberOfLines={1} adjustsFontSizeToFit>
              {value}
            </AppText>
            <AppText size={12} color="textMuted" numberOfLines={1}>
              {label}
            </AppText>
          </View>
        ) : (
          <GradientView gradient="header" style={[styles.fill, styles.hidden]}>
            <Bob>
              <Icon name="sparkle" size={34} color="highlight" fill="highlight" strokeWidth={1.6} />
            </Bob>
            <AppText size={14} weight="bold" color="white" numberOfLines={1}>
              Tap to scratch
            </AppText>
            {orderId ? (
              <AppText size={11} color={WHITE_80} numberOfLines={1}>
                from order #{orderId}
              </AppText>
            ) : null}
            <Shine />
          </GradientView>
        )}
      </Animated.View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { height: s(150), borderRadius: s(16), overflow: 'hidden' },
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: s(8) },
  revealed: {
    gap: s(4),
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: s(16),
  },
  hidden: { gap: s(6) },
}));
