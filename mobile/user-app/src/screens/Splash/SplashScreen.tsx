import { ScrollView, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, colors, createStyles } from '../../theme';
import { PillButton } from '../../components/brand';
import { AppText, PressableScale } from '../../components/common';
import { ResponsiveContainer } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { onboardingFeatures } from '../../data/auth';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { FeatureHighlights, SplashHero } from './components';

/** Readable width of the bottom sheet content on tablets (unscaled px). */
const SHEET_MAX_WIDTH = 520;

export default function SplashScreen({ navigation }: RootStackScreenProps<'Splash'>) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { showSnackbar } = useSnackbar();

  const goToLogin = () => navigation.navigate(Routes.Login);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.content}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <SplashHero />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, styles.sheetBottom.height) }]}>
          <ResponsiveContainer maxWidth={SHEET_MAX_WIDTH} style={styles.sheetInner}>
            <FadeInUp index={2}>
              <FeatureHighlights features={onboardingFeatures} />
            </FadeInUp>

            <FadeInUp index={4} style={styles.actions}>
              <PillButton title="Get Started" size="lg" fullWidth shine onPress={goToLogin} />
              <PressableScale onPress={goToLogin} accessibilityLabel="Already have an account? Login" style={styles.loginLink}>
                <AppText size={15} color="textBody" align="center">
                  Already have an account?{' '}
                  <AppText size={15} weight="bold" color={brand.magenta}>
                    Login
                  </AppText>
                </AppText>
              </PressableScale>
              <PressableScale
                onPress={() => showSnackbar({ message: 'The Partner app for tailors is coming soon', type: 'info' })}
                accessibilityLabel="I’m a tailor, open the Partner app"
              >
                <AppText size={13} weight="bold" color={brand.magenta} align="center">
                  I’m a tailor → Partner app
                </AppText>
              </PressableScale>
            </FadeInUp>
          </ResponsiveContainer>
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1, backgroundColor: colors.surface },
  content: { flexGrow: 1 },
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    marginTop: -s(28),
    borderTopLeftRadius: s(28),
    borderTopRightRadius: s(28),
    paddingTop: s(26),
    paddingHorizontal: s(20),
  },
  sheetBottom: { height: s(30) },
  sheetInner: { flex: 1, gap: s(18) },
  actions: { marginTop: 'auto', gap: s(10) },
  loginLink: { padding: s(6) },
}));
