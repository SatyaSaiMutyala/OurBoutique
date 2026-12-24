import type { ReactNode } from 'react';
import { View } from 'react-native';
import { images } from '../../assets/images';
import { brand, brandGradients, colors, createStyles } from '../../theme';
import { FadeInUp } from '../animations';
import { FadedPhoto } from '../brand';
import { AppText, GradientView, Icon, PressableScale } from '../common';
import { AppHeader, ResponsiveContainer, Screen } from '../layout';

/** Readable form width on tablets (unscaled px). */
const FORM_MAX_WIDTH = 560;

export type AuthLayoutProps = {
  /** Serif title inside the pink hero ("Welcome back", "Verify OTP"). */
  title: string;
  subtitle: string;
  backLabel: string;
  onBack: () => void;
  children: ReactNode;
};

/** Login / OTP scaffold: logo bar · pink hero (serif title + model photo) · form on white. */
export function AuthLayout({ title, subtitle, backLabel, onBack, children }: AuthLayoutProps) {
  const styles = useStyles();
  const back = (
    <PressableScale onPress={onBack} accessibilityLabel={backLabel} hitSlop={8} style={styles.back}>
      <Icon name="arrowLeft" size={22} color={brand.plum} strokeWidth={2.2} />
      <AppText size={15} weight="semibold" color={brand.plum}>
        {backLabel}
      </AppText>
    </PressableScale>
  );
  return (
    <Screen header={<AppHeader hideActions titleRow={back} />} gutter backgroundColor={colors.surface}>
      <ResponsiveContainer maxWidth={FORM_MAX_WIDTH}>
        <FadeInUp style={styles.shadow}>
          <GradientView gradient={brandGradients.heroPink} style={styles.hero}>
            <FadedPhoto source={images.v2.heroModel} width="48%" top />
            <View style={styles.text}>
              <AppText family="serif" italic size={13} color={brand.textMuted}>
                Discover · Book · Shop
              </AppText>
              <AppText family="serif" weight="bold" size={28} lineHeight={32} letterSpacing={-0.3} color={brand.heading} maxFontSizeMultiplier={1.1} accessibilityRole="header" style={styles.title}>
                {title}
              </AppText>
              <AppText size={13.5} lineHeight={19} color={brand.textMuted} style={styles.subtitle}>
                {subtitle}
              </AppText>
            </View>
          </GradientView>
        </FadeInUp>
        <View style={styles.form}>{children}</View>
      </ResponsiveContainer>
    </Screen>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: s(8), marginTop: s(2), marginBottom: s(6), marginLeft: s(10), padding: s(4) },
  shadow: { borderRadius: s(18), backgroundColor: colors.surface, ...shadows.brandCard },
  hero: { minHeight: s(176), overflow: 'hidden', borderRadius: s(18), borderWidth: 1, borderColor: brand.cardBorder },
  text: { maxWidth: '60%', paddingVertical: s(22), paddingHorizontal: s(16) },
  title: { marginTop: s(6) },
  subtitle: { marginTop: s(8) },
  form: { marginTop: s(22) },
}));
