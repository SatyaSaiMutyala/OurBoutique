import type { ReactNode } from 'react';
import { View } from 'react-native';
import { brand, brandGradients, colors, createStyles } from '../../theme';
import { Drive } from '../animations';
import { AppText, GradientView, IconTile, type IconName } from '../common';

export type StatusTone = 'pink' | 'peach' | 'lavender';

const BG = { pink: brandGradients.heroPink, peach: brandGradients.heroPeach, lavender: brandGradients.promoLavender } as const;
const ICON = { pink: brand.magenta, peach: colors.warning, lavender: brand.plum } as const;

export type StatusHeroProps = {
  tone: StatusTone;
  icon: IconName;
  eyebrow: string;
  title: string;
  message: string;
  /** Icon tile drives side to side (delivery truck). */
  driving?: boolean;
  /** Round action on the right (call partner). */
  right?: ReactNode;
  /** Progress stepper under a divider. */
  children?: ReactNode;
};

/** Status card at the top of Track order: icon tile · eyebrow · serif status · message · progress. */
export function StatusHero({ tone, icon, eyebrow, title, message, driving, right, children }: StatusHeroProps) {
  const styles = useStyles();
  const tile = <IconTile icon={icon} size={48} radius={14} iconSize={24} tint="white" iconColor={ICON[tone]} style={styles.tile} />;
  return (
    <View style={styles.shadow}>
      <GradientView gradient={BG[tone]} style={styles.root}>
        <View style={styles.row}>
          {driving ? <Drive>{tile}</Drive> : tile}
          <View style={styles.text}>
            <AppText size={11.5} weight="semibold" color={brand.magenta} letterSpacing={0.6} style={styles.eyebrow}>
              {eyebrow}
            </AppText>
            <AppText family="serif" size={20} weight="bold" color={brand.heading} lineHeight={25} accessibilityRole="header">
              {title}
            </AppText>
            <AppText size={13} lineHeight={18.5} color={brand.textMuted} style={styles.message}>
              {message}
            </AppText>
          </View>
          {right}
        </View>
        {children ? <View style={styles.progress}>{children}</View> : null}
      </GradientView>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  shadow: { borderRadius: s(18), ...shadows.brandCard },
  root: { borderRadius: s(18), borderWidth: 1, borderColor: brand.cardBorder, paddingTop: s(16), paddingHorizontal: s(14), paddingBottom: s(14) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  tile: { ...shadows.brandCard },
  text: { flex: 1, minWidth: 0 },
  eyebrow: { textTransform: 'uppercase' },
  message: { marginTop: s(2) },
  progress: { marginTop: s(14), paddingTop: s(14), borderTopWidth: 1, borderTopColor: colors.white60 },
}));
