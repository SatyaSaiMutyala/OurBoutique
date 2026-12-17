import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { createStyles } from '../../theme';
import { AppText, Button, Icon, Section } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { kycDocuments, onboardingCopy, type KycDocument } from '../../data/onboarding';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { KycDocumentRow } from './components';

/** Simulated upload speed: +UPLOAD_STEP % every UPLOAD_TICK_MS. */
const UPLOAD_TICK_MS = 120;
const UPLOAD_STEP = 2;

export default function KycDocumentsScreen({ navigation, route }: RootStackScreenProps<'KycDocuments'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const [docs, setDocs] = useState<KycDocument[]>(kycDocuments);
  const uploading = docs.some(d => d.status === 'uploading');
  // From the Store once live: a documents page (Done → back), not sign-up step 3.
  const managing = route.params?.mode === 'manage';

  const onNext = () => {
    if (!managing) {
      navigation.navigate(Routes.PricesBank);
      return;
    }
    showSnackbar({
      message: uploading ? 'Upload continues · we’ll verify it within 24 hrs' : 'Your KYC documents are up to date',
      type: 'success',
    });
    navigation.goBack();
  };

  // Dummy upload progress.
  useEffect(() => {
    if (!uploading) return;
    const t = setInterval(() => {
      setDocs(list =>
        list.map(d => (d.status === 'uploading' ? { ...d, progress: Math.min(100, (d.progress ?? 0) + UPLOAD_STEP) } : d)),
      );
    }, UPLOAD_TICK_MS);
    return () => clearInterval(t);
  }, [uploading]);

  // Finished uploads become "Verified".
  useEffect(() => {
    const finished = docs.filter(d => d.status === 'uploading' && (d.progress ?? 0) >= 100);
    if (!finished.length) return;
    setDocs(list => list.map(d => (finished.some(f => f.id === d.id) ? { ...d, status: 'verified', progress: undefined } : d)));
    finished.forEach(d => showSnackbar({ message: `${d.title} uploaded`, type: 'success' }));
  }, [docs, showSnackbar]);

  const startUpload = (doc: KycDocument) => {
    setDocs(list => list.map(d => (d.id === doc.id ? { ...d, status: 'uploading', progress: 0 } : d)));
    showSnackbar({ message: `Uploading ${doc.title}…`, type: 'info' });
  };

  return (
    <Screen
      header={
        <GradientHeader title="KYC documents" subtitle={managing ? 'Verified documents · re-upload anytime' : 'Step 3 of 5'} />
      }
      footer={
        <StickyFooter>
          <Button title={managing ? 'Done' : 'Save & Next'} onPress={onNext} />
        </StickyFooter>
      }
    >
      <View style={styles.list}>
        {docs.map((doc, i) => (
          <FadeInUp key={doc.id} index={i + 1}>
            <KycDocumentRow doc={doc} divider={i > 0} onUpload={() => startUpload(doc)} />
          </FadeInUp>
        ))}
      </View>

      <Section title="Photo tips">
        <View style={styles.tip}>
          <Icon name="camera" size={26} color="primary" strokeWidth={1.8} />
          <AppText size={13} color="textBody" lineHeight={18.85} style={styles.tipText}>
            {onboardingCopy.photoTips}
          </AppText>
        </View>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  list: { marginTop: s(8) },
  tip: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  tipText: { flex: 1 },
}));
