import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStyles } from '../../../theme';
import { useResponsive } from '../../../hooks/useResponsive';
import { AppText, GradientView } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';
import { Confetti, SuccessCheck } from '../../../components/onboarding';

/** Design hero height below the 48px status bar (360 − 48). */
const HERO_HEIGHT = 312;

/** Celebration hero: falling confetti, popping check with rings, staggered title + partner ID. */
export function ApprovedHero({ title, subtitle }: { title: string; subtitle: string }) {
  const styles = useStyles();
  const { s } = useResponsive();
  const insets = useSafeAreaInsets();
  return (
    <GradientView gradient="partnerHero" style={[styles.root, { paddingTop: insets.top, minHeight: insets.top + s(HERO_HEIGHT) }]}>
      <Confetti />
      <ResponsiveContainer style={styles.content}>
        <SuccessCheck />
        <FadeInUp index={2}>
          <AppText size={22} weight="bold" color="white" align="center" style={styles.title} accessibilityRole="header">
            {title}
          </AppText>
        </FadeInUp>
        <FadeInUp index={4}>
          <AppText size={14} color="white" align="center" style={styles.subtitle}>
            {subtitle}
          </AppText>
        </FadeInUp>
      </ResponsiveContainer>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { overflow: 'hidden', justifyContent: 'center' },
  content: { alignItems: 'center', paddingHorizontal: s(24), paddingBottom: s(26) },
  title: { marginTop: s(16) },
  subtitle: { marginTop: s(4), opacity: 0.88 },
}));
