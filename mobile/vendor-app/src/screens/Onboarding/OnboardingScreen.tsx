import { View } from 'react-native';
import { createStyles } from '../../theme';
import { Button } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { OnboardingNote } from '../../components/onboarding';
import { checklistSteps, onboardingCopy, type ChecklistStep } from '../../data/onboarding';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { ChecklistRow, SetupProgress } from './components';

export default function OnboardingScreen({ navigation }: RootStackScreenProps<'Onboarding'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const doneCount = checklistSteps.filter(step => step.status === 'done').length;

  const openStep = (step: ChecklistStep) => {
    if (step.status === 'done') {
      showSnackbar({ message: `${step.title} completed`, type: 'success' });
      return;
    }
    navigation.navigate(step.id === 'kyc' ? Routes.KycDocuments : Routes.PricesBank);
  };

  return (
    <Screen
      header={
        <GradientHeader title="Set up your boutique" subtitle={onboardingCopy.setupTime}>
          <SetupProgress done={doneCount} total={checklistSteps.length} />
        </GradientHeader>
      }
      footer={
        <StickyFooter>
          <Button title="Continue KYC" onPress={() => navigation.navigate(Routes.KycDocuments)} />
        </StickyFooter>
      }
    >
      <View style={styles.list}>
        {checklistSteps.map((step, i) => (
          <FadeInUp key={step.id} index={i + 3}>
            <ChecklistRow step={step} divider={i > 0} onPress={() => openStep(step)} />
          </FadeInUp>
        ))}
      </View>
      <FadeInUp index={8}>
        <OnboardingNote icon="shieldCheck" message={onboardingCopy.privacyNote} style={styles.note} />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  list: { marginTop: s(8) },
  note: { marginTop: s(8) },
}));
