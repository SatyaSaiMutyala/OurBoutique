import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Icon, PressableScale, ProgressBar } from '../common';
import { Drive, FadeInUp } from '../animations';
import { ResponsiveContainer } from '../layout';

export type OrderStatusBannerProps = {
  title: string;
  /** 0 – 1 */
  progress: number;
  actionLabel?: string;
  onPress?: () => void;
};

/** Amber strip announcing a live order ("#MB1024 is out for delivery"). */
export function OrderStatusBanner({ title, progress, actionLabel = 'Track', onPress }: OrderStatusBannerProps) {
  const styles = useStyles();
  return (
    <FadeInUp>
      <PressableScale onPress={onPress} accessibilityLabel={`${title}. ${actionLabel}`} activeScale={0.99} style={styles.root}>
        <ResponsiveContainer style={styles.row}>
          <Drive style={styles.iconBox}>
            <Icon name="truck" size={22} color="warning" />
          </Drive>
          <View style={styles.body}>
            <AppText size={14} weight="bold" numberOfLines={1}>
              {title}
            </AppText>
            <ProgressBar progress={progress} color={colors.warning} trackColor={colors.warningTrack} style={styles.bar} />
          </View>
          <AppText size={13} weight="bold" color="warning">
            {actionLabel}
          </AppText>
        </ResponsiveContainer>
      </PressableScale>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.warningTint, borderBottomWidth: 1, borderBottomColor: colors.warningBorder, paddingHorizontal: s(16), paddingVertical: s(12) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  iconBox: { width: s(38), height: s(38), borderRadius: s(12), backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  bar: { marginTop: s(6) },
}));
