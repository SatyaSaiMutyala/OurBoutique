import { ScrollView, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../theme';
import { AppText, Button, GradientView, PressableScale } from '../../components/common';
import { ResponsiveContainer } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { splashStats } from '../../data/onboarding';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { DiagonalStripes, SplashHero, SplashStats } from './components';

/** Readable width of the bottom sheet content on tablets (unscaled px). */
const SHEET_MAX_WIDTH = 520;

export default function SplashScreen({ navigation }: RootStackScreenProps<'Splash'>) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const register = () => navigation.navigate(Routes.Login, { mode: 'register' });
  const login = () => navigation.navigate(Routes.Login, { mode: 'login' });

  return (
    <GradientView gradient="partnerHero" style={styles.root}>
      <StatusBar barStyle="light-content" />
      <DiagonalStripes />
      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <SplashHero />

        <FadeInUp index={4} style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, styles.sheetBottom.height) }]}>
          <ResponsiveContainer maxWidth={SHEET_MAX_WIDTH}>
            <SplashStats stats={splashStats()} />
            <Button title="Register your boutique" iconRight="chevronRight" onPress={register} style={styles.cta} />
            <PressableScale onPress={login} accessibilityLabel="Already a partner? Login" style={styles.loginLink}>
              <AppText size={15} color="textBody" align="center">
                Already a partner?{' '}
                <AppText size={15} weight="bold" color="primary">
                  Login
                </AppText>
              </AppText>
            </PressableScale>
          </ResponsiveContainer>
        </FadeInUp>
      </ScrollView>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1 },
  content: { flexGrow: 1 },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: s(26),
    borderTopRightRadius: s(26),
    paddingTop: s(22),
    paddingHorizontal: s(20),
  },
  sheetBottom: { height: s(30) },
  cta: { marginTop: s(18) },
  loginLink: { marginTop: s(12) },
}));
