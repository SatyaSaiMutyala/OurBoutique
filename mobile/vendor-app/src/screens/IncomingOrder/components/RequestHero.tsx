import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../../theme';
import { AppText, GradientView, Icon, PressableScale } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';
import { CountdownRing } from './CountdownRing';

type Props = {
  price: string;
  summary: string;
  respondMins?: number;
  badge: string;
  onClose: () => void;
};

/** Dark hero of the new-request sheet: close · NEW REQUEST badge · countdown · price. */
export function RequestHero({ price, summary, respondMins, badge, onClose }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <GradientView gradient="partnerHero" style={[styles.root, { paddingTop: insets.top + styles.topGap.height }]}>
      <ResponsiveContainer>
        <View style={styles.bar}>
          <PressableScale onPress={onClose} accessibilityLabel="Close" hitSlop={10}>
            <Icon name="close" size={24} color="white" strokeWidth={2.2} />
          </PressableScale>
          <View style={styles.badge}>
            <AppText size={13} weight="bold" color={colors.ordAlertInk}>
              {badge}
            </AppText>
          </View>
        </View>
        <View style={styles.center}>
          {respondMins !== undefined ? <CountdownRing minutes={respondMins} /> : null}
          <FadeInUp index={1}>
            <AppText size={30} weight="bold" color="white" align="center" style={styles.price}>
              {price}
            </AppText>
          </FadeInUp>
          <FadeInUp index={2}>
            <AppText size={13} color={colors.white85} align="center">
              {summary}
            </AppText>
          </FadeInUp>
        </View>
      </ResponsiveContainer>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingBottom: s(22), overflow: 'hidden' },
  topGap: { height: s(6) },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: s(16) },
  badge: { paddingVertical: s(5), paddingHorizontal: s(10), borderRadius: s(12), backgroundColor: colors.ordAlert },
  center: { alignItems: 'center', marginTop: s(10), paddingHorizontal: s(16) },
  price: { marginTop: s(10) },
}));
