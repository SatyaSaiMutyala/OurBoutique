import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Button } from '../../components/common';
import { ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { OnboardingNote } from '../../components/onboarding';
import { approvedCopy, approvedNextSteps } from '../../data/onboarding';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { ApprovedHero, NextStepItem } from './components';

export default function ApprovedScreen({ navigation }: RootStackScreenProps<'Approved'>) {
  const steps = approvedNextSteps();
  const promo = approvedCopy.promo();
  const styles = useStyles();

  const goHome = () => navigation.reset({ index: 0, routes: [{ name: Routes.MainTabs }] });

  return (
    <Screen
      constrain={false}
      footer={
        <StickyFooter>
          <Button title="Go to Home" onPress={goHome} />
        </StickyFooter>
      }
    >
      <ApprovedHero title={approvedCopy.title} subtitle={approvedCopy.subtitle()} />

      <FadeInUp index={4} style={styles.section}>
        <ResponsiveContainer>
          <AppText size={15} weight="bold" style={styles.sectionTitle}>
            What happens next
          </AppText>
          <View>
            {steps.map((step, i) => (
              <FadeInUp key={step.id} index={i + 1}>
                <NextStepItem step={step} last={i === steps.length - 1} />
              </FadeInUp>
            ))}
          </View>
        </ResponsiveContainer>
      </FadeInUp>

      <FadeInUp index={5}>
        {promo ? <OnboardingNote tone="gold" icon="gift" message={promo} style={styles.promo} /> : null}
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  section: { backgroundColor: colors.surface, paddingVertical: s(14), paddingHorizontal: s(16) },
  sectionTitle: { marginBottom: s(4) },
  promo: { marginTop: s(8) },
}));
