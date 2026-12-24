import { View } from 'react-native';
import { brand, brandGradients, colors, createStyles } from '../../theme';
import { AppText, GradientView, IconTile, PressableScale, type IconName } from '../common';

export type ReferralBannerProps = { title: string; subtitle?: string; icon?: IconName; actionLabel?: string; onPress?: () => void };

/** "Refer a friend, get ₹100" pink hero strip with a plum "Share" pill. */
export function ReferralBanner({ title, subtitle, icon = 'send', actionLabel = 'Share', onPress }: ReferralBannerProps) {
  const styles = useStyles();
  return (
    <PressableScale onPress={onPress} accessibilityLabel={`${title}: ${actionLabel}`} style={styles.shadow}>
      <GradientView gradient={brandGradients.heroPink} style={styles.card}>
        <IconTile icon={icon} size={44} radius={12} iconSize={21} tint={colors.white} iconColor={brand.plum} />
        <View style={styles.text}>
          <AppText family="serif" size={16.5} weight="bold" letterSpacing={-0.2} color={brand.heading}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText size={12.5} color={brand.textMuted} numberOfLines={1} style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <GradientView gradient="button" style={styles.pill}>
          <AppText size={13} weight="semibold" color="white">
            {actionLabel}
          </AppText>
        </GradientView>
      </GradientView>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  shadow: { borderRadius: s(16), backgroundColor: colors.surface, ...shadows.brandCard },
  card: { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(14), borderRadius: s(16), borderWidth: 1, borderColor: brand.cardBorder },
  text: { flex: 1, minWidth: 0 },
  subtitle: { marginTop: s(2) },
  pill: { paddingVertical: s(7), paddingHorizontal: s(14), borderRadius: 999 },
}));
