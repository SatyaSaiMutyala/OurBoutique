import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, GradientView, Icon, PressableScale } from '../../../components/common';

type Props = { title: string; subtitle: string; onView: () => void };

/** Pink reward strip: gift · "You won a scratch card!" · View (design 15). */
export function ScratchCardBanner({ title, subtitle, onView }: Props) {
  const styles = useStyles();
  return (
    <GradientView gradient="rewardPink" style={styles.root}>
      <Icon name="gift" size={30} color="primary" fill="white" strokeWidth={1.6} />
      <View style={styles.text}>
        <AppText size={15} weight="bold">
          {title}
        </AppText>
        <AppText size={12.5} color="textBody">
          {subtitle}
        </AppText>
      </View>
      <PressableScale onPress={onView} accessibilityLabel="View scratch card" hitSlop={10}>
        <AppText size={13} weight="bold" color="primary">
          View
        </AppText>
      </PressableScale>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.tintPink },
  text: { flex: 1 },
}));
