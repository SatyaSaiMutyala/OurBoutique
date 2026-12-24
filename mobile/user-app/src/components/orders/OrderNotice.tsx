import { brand, brandGradients, createStyles } from '../../theme';
import { Bob, FadeInUp } from '../animations';
import { PillButton } from '../brand';
import { AppText, GradientView, IconTile, type IconName } from '../common';
import { AppHeader, Screen } from '../layout';

type Props = { screenTitle: string; icon: IconName; title: string; message: string; actionLabel: string; onAction: () => void };

/** Full-screen message card: unknown order, nothing to pay, not out for delivery yet … */
export function OrderNotice({ screenTitle, icon, title, message, actionLabel, onAction }: Props) {
  const styles = useStyles();
  return (
    <Screen gutter header={<AppHeader title={screenTitle} />}>
      <FadeInUp>
        <GradientView gradient={brandGradients.heroPink} style={styles.card}>
          <Bob>
            <IconTile icon={icon} size={64} radius={19} iconSize={30} tint="white" iconColor={brand.plum} />
          </Bob>
          <AppText family="serif" size={22} weight="bold" color={brand.heading} align="center">
            {title}
          </AppText>
          <AppText size={14} lineHeight={21} color={brand.textMuted} align="center">
            {message}
          </AppText>
          <PillButton title={actionLabel} fullWidth size="lg" onPress={onAction} style={styles.action} />
        </GradientView>
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { alignItems: 'center', gap: s(12), marginTop: s(10), paddingTop: s(28), paddingHorizontal: s(20), paddingBottom: s(22), borderRadius: s(18), borderWidth: 1, borderColor: brand.cardBorder },
  action: { marginTop: s(6) },
}));
