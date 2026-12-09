import { View, type ImageSourcePropType } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, Icon, PressableScale } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';

/** Avatar ring + amount pill on the gradient (design rgba whites). */
const AVATAR_RING = colors.white80;
const PILL_BG = colors.white16;

type Props = {
  onBack: () => void;
  avatar: ImageSourcePropType;
  payee: string;
  amount: string;
  note: string;
};

/** Title row + payee hero rendered inside GradientHeader (design 11). */
export function PaymentTitleRow({ onBack }: Pick<Props, 'onBack'>) {
  const styles = useStyles();
  return (
    <View style={styles.titleRow}>
      <PressableScale onPress={onBack} accessibilityLabel="Back" hitSlop={10}>
        <Icon name="chevronLeft" size={24} color="white" strokeWidth={2.4} />
      </PressableScale>
      <AppText size={17} weight="bold" color="white">
        Pay for stitching
      </AppText>
    </View>
  );
}

export function PaymentHero({ avatar, payee, amount, note }: Omit<Props, 'onBack'>) {
  const styles = useStyles();
  return (
    <FadeInUp style={styles.hero}>
      <Avatar source={avatar} size={54} borderColor={AVATAR_RING} borderWidth={3} />
      <AppText size={14} color="white" align="center" style={styles.payee}>
        {`Paying ${payee}`}
      </AppText>
      <AppText size={44} weight="bold" color="white" letterSpacing={-1} style={styles.amount}>
        {amount}
      </AppText>
      <View style={styles.pill}>
        <AppText size={12.5} color="white" align="center">
          {note}
        </AppText>
      </View>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: s(10), paddingHorizontal: s(16), minHeight: s(36) },
  hero: { alignItems: 'center', paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(22) },
  payee: { marginTop: s(8), opacity: 0.9 },
  amount: { marginTop: s(2) },
  pill: {
    paddingVertical: s(5),
    paddingHorizontal: s(12),
    borderRadius: s(14),
    backgroundColor: PILL_BG,
  },
}));
