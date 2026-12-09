import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, type IconName } from '../common';
import { MenuRow } from './MenuRow';

export type ReferralBannerProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  actionLabel?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** "Refer a friend, get ₹100" strip with a solid "Share" pill. */
export function ReferralBanner({ title, subtitle, icon = 'send', actionLabel = 'Share', onPress, style }: ReferralBannerProps) {
  const styles = useStyles();
  return (
    <View style={[styles.root, style]}>
      <MenuRow
        title={title}
        subtitle={subtitle}
        icon={icon}
        onPress={onPress}
        padded={false}
        trailing={
          <View style={styles.pill}>
            <AppText size={12} weight="bold" color="white">
              {actionLabel}
            </AppText>
          </View>
        }
      />
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.surface, paddingVertical: s(14), paddingHorizontal: s(16) },
  pill: { paddingVertical: s(4), paddingHorizontal: s(9), borderRadius: s(20), backgroundColor: colors.primary },
}));
