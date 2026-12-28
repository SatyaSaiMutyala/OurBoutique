import { useState } from 'react';
import { Keyboard } from 'react-native';
import { Button, Section, TextField } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { partner } from '../../data/partner';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useSignUpMutation, useUpdateBoutiqueMutation, type SignupBody } from '../../services/api/api';
import { failureMessage } from '../../services/api/baseQuery';
import { usePartner } from '../../store';
import { createStyles } from '../../theme';

type Draft = { name: string; ownerName: string; address: string; area: string; pincode: string };

/** First problem with the form, in the partner's words ('' = all fine). The server checks again. */
function problemOf(d: Draft) {
  if (d.name.trim().length < 2) return 'Please enter the boutique name.';
  if (d.ownerName.trim().length < 2) return 'Please enter the owner’s name.';
  if (d.address.trim().length < 5) return 'Please enter the shop address.';
  if (d.area.trim().length < 2) return 'Please enter the area.';
  if (d.pincode && !/^\d{6}$/.test(d.pincode)) return 'Enter a 6-digit pincode.';
  return '';
}

/**
 * Business details & shop location (checklist steps 1–2). A new number sends it as the sign-up
 * (POST /partner/boutique) and waits for approval; afterwards it edits the same details.
 */
export default function BusinessDetailsScreen({ navigation }: RootStackScreenProps<'BusinessDetails'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { hasBoutique } = usePartner();
  const [signUp] = useSignUpMutation();
  const [update] = useUpdateBoutiqueMutation();
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft>(() =>
    hasBoutique
      ? { name: partner.boutiqueName, ownerName: partner.ownerName, address: partner.address, area: partner.area, pincode: '' }
      : { name: '', ownerName: '', address: '', area: '', pincode: '' },
  );
  const set = (patch: Partial<Draft>) => setDraft(d => ({ ...d, ...patch }));

  const save = async () => {
    if (saving) return;
    Keyboard.dismiss();
    const problem = problemOf(draft);
    if (problem) return showSnackbar({ message: problem, type: 'error' });
    const body: SignupBody = {
      name: draft.name.trim(),
      ownerName: draft.ownerName.trim(),
      address: draft.address.trim(),
      area: draft.area.trim(),
      ...(draft.pincode ? { pincode: draft.pincode } : {}),
    };
    setSaving(true);
    try {
      if (hasBoutique) {
        await update(body).unwrap();
        showSnackbar({ message: 'Profile saved.', type: 'success' });
        if (navigation.canGoBack()) navigation.goBack();
        else navigation.reset({ index: 0, routes: [{ name: Routes.Onboarding }] });
        return;
      }
      await signUp(body).unwrap();
      showSnackbar({ message: `Thanks! We’re checking ${body.name} — you can add your prices while you wait.`, type: 'success' });
      navigation.reset({ index: 0, routes: [{ name: Routes.Onboarding }] });
    } catch (e) {
      showSnackbar({ message: failureMessage(e), type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      header={<GradientHeader title={hasBoutique ? 'Business details' : 'Register your boutique'} subtitle="Customers see these on your page" />}
      footer={
        <StickyFooter>
          <Button title={hasBoutique ? 'Save changes' : 'Continue'} onPress={save} loading={saving} />
        </StickyFooter>
      }
    >
      <Section title="Business details" first contentStyle={styles.fields}>
        <TextField
          label="Boutique name"
          accessibilityLabel="Boutique name"
          placeholder="Sri Vani Boutique"
          value={draft.name}
          onChangeText={name => set({ name })}
          maxLength={80}
          autoCapitalize="words"
        />
        <TextField
          label="Owner name"
          accessibilityLabel="Owner name"
          placeholder="Lakshmi Devi"
          value={draft.ownerName}
          onChangeText={ownerName => set({ ownerName })}
          maxLength={80}
          autoCapitalize="words"
        />
      </Section>
      <Section title="Shop location" animateIndex={1} contentStyle={styles.fields}>
        <TextField
          label="Shop address"
          accessibilityLabel="Shop address"
          placeholder="Road No. 10, Jubilee Hills"
          value={draft.address}
          onChangeText={address => set({ address })}
          maxLength={200}
        />
        <TextField
          label="Area"
          accessibilityLabel="Area"
          placeholder="Jubilee Hills"
          value={draft.area}
          onChangeText={area => set({ area })}
          maxLength={80}
          autoCapitalize="words"
        />
        <TextField
          label="Pincode (optional)"
          accessibilityLabel="Pincode"
          placeholder="500033"
          value={draft.pincode}
          onChangeText={pincode => set({ pincode: pincode.replace(/\D/g, '').slice(0, 6) })}
          keyboardType="number-pad"
          returnKeyType="done"
        />
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  fields: { gap: s(14) },
}));
