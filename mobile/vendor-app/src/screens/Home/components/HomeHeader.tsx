import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, GradientView, IconButton } from '../../../components/common';
import { FadeInUp, FadeIn } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';
import { formatINR } from '../../../utils';
import type { Partner } from '../../../types/models';
import { OnlineToggle } from './OnlineToggle';

type Props = {
  partner: Partner;
  todayEarnings: number;
  monthEarnings: number;
  online: boolean;
  onToggleOnline: () => void;
  hasNewRequest: boolean;
  onNotifications: () => void;
  onSupport: () => void;
};

/** Hero header: boutique + partner id, bell/support, online switch and the earnings strip. */
export function HomeHeader({ partner, todayEarnings, monthEarnings, online, onToggleOnline, hasNewRequest, onNotifications, onSupport }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const stats = [
    { label: 'Today’s earnings', value: formatINR(todayEarnings) },
    { label: 'This month', value: formatINR(monthEarnings) },
    { label: 'Rating', value: `${partner.rating}★` },
  ];

  return (
    <GradientView gradient="partnerHero" style={[styles.root, { paddingTop: insets.top + styles.topGap.height }]}>
      <View pointerEvents="none" style={styles.circle} />
      <ResponsiveContainer>
        <FadeIn style={styles.row}>
          <Avatar source={partner.avatar} size={40} borderColor={colors.white70} />
          <View style={styles.titles}>
            <AppText size={16} weight="bold" color="white" numberOfLines={1}>
              {partner.boutiqueName}
            </AppText>
            <AppText size={12} color={colors.white80} numberOfLines={1}>
              {`${partner.ownerName} · ${partner.partnerId}`}
            </AppText>
          </View>
          <IconButton icon="bell" accessibilityLabel="New order" dot={hasNewRequest} onPress={onNotifications} />
          <IconButton icon="helpCircle" accessibilityLabel="Support" onPress={onSupport} />
        </FadeIn>

        <OnlineToggle online={online} onToggle={onToggleOnline} />

        <FadeInUp style={styles.stats}>
          {stats.map((stat, i) => (
            <View key={stat.label} style={[styles.stat, i > 0 && styles.statDivided]} accessible accessibilityLabel={`${stat.label} ${stat.value}`}>
              <AppText size={12} color={colors.white80}>
                {stat.label}
              </AppText>
              <AppText size={21} weight="bold" color="white" style={styles.statValue} numberOfLines={1}>
                {stat.value}
              </AppText>
            </View>
          ))}
        </FadeInUp>
      </ResponsiveContainer>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { overflow: 'hidden' },
  topGap: { height: s(6) },
  circle: {
    position: 'absolute',
    right: -s(50),
    top: -s(60),
    width: s(200),
    height: s(200),
    borderRadius: s(100),
    backgroundColor: colors.overlayFaint,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10), paddingHorizontal: s(16) },
  titles: { flex: 1 },
  stats: { flexDirection: 'row', paddingTop: s(16), paddingHorizontal: s(16), paddingBottom: s(18) },
  stat: { flex: 1 },
  statDivided: { borderLeftWidth: 1, borderLeftColor: colors.ordDivider, paddingLeft: s(14) },
  statValue: { marginTop: s(2) },
}));
