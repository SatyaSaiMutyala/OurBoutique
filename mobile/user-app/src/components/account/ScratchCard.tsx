import { useRef } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { AppText, GradientView, Icon, PressableScale } from '../common';
import { Bob, PopIn, Shine } from '../animations';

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
  style?: StyleProp<ViewStyle>;
};

/**
 * Reward scratch card. Unrevealed → brand gradient "Tap to scratch" with shine;
 * tapping flips the card and reveals the reward.
 */
export function ScratchCard({ value, label, revealed, orderId, onReveal, style }: ScratchCardProps) {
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
      onPress={handleScratch}
      disabled={revealed}
      accessibilityLabel={revealed ? `${value} ${label}` : orderId ? `Tap to scratch, from order #${orderId}` : 'Tap to scratch'}
      style={style}
    >
      <Animated.View style={[styles.card, { transform: [{ perspective: 800 }, { rotateY }, { scale }] }]}>
        {revealed ? (
          <View style={[styles.fill, styles.revealed]}>
            <PopIn>
              <Icon name="gift" size={30} color={brand.plum} fill={brand.pinkCard} strokeWidth={1.6} />
            </PopIn>
            <AppText family="serif" size={22} weight="bold" color={brand.plum} numberOfLines={1} adjustsFontSizeToFit>
              {value}
            </AppText>
            <AppText size={12} color={brand.textMuted} numberOfLines={1}>
              {label}
            </AppText>
          </View>
        ) : (
          <GradientView gradient="button" style={[styles.fill, styles.hidden]}>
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
    backgroundColor: brand.lavenderCard,
    borderWidth: 1,
    borderColor: brand.cardBorder,
    borderRadius: s(16),
  },
  hidden: { gap: s(6) },
}));
