import { useState } from 'react';
import { Keyboard } from 'react-native';
import { Button, Section, TextField } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { OnboardingNote } from '../../components/onboarding';
import { BANK_ACCOUNT_PATTERN, IFSC_PATTERN } from '../../contract';
import { partner } from '../../data/partner';
import type { RootStackScreenProps } from '../../navigation/types';
import { usePartner } from '../../store';
import { createStyles } from '../../theme';

type Draft = { holder: string; name: string; account: string; confirm: string; ifsc: string };

/** First problem with the form, in the partner's words ('' = all fine). The server checks again. */
function problemOf(d: Draft) {
  if (d.holder.trim().length < 2) return 'Enter the name on the account.';
  if (d.name.trim().length < 2) return 'Enter the bank’s name.';
  if (!BANK_ACCOUNT_PATTERN.test(d.account)) return 'Enter the account number (9–18 digits).';
  if (d.confirm !== d.account) return 'The account numbers don’t match.';
  if (!IFSC_PATTERN.test(d.ifsc)) return 'Enter the IFSC like HDFC0001234.';
  return '';
}

/** Bank account for withdrawals (checklist step 5, Pricing details, Money). Saved with PUT /partner/bank. */
export default function BankAccountScreen({ navigation }: RootStackScreenProps<'BankAccount'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { bank, saveBank } = usePartner();
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => ({
    holder: bank?.holder ?? partner.ownerName,
    name: bank?.name ?? '',
    account: bank?.account ?? '',
    confirm: bank?.account ?? '',
    ifsc: bank?.ifsc ?? '',
  }));
  const set = (patch: Partial<Draft>) => setDraft(d => ({ ...d, ...patch }));

  const save = async () => {
    if (saving) return;
    Keyboard.dismiss();
    const problem = problemOf(draft);
    if (problem) return showSnackbar({ message: problem, type: 'error' });
    setSaving(true);
    const result = await saveBank({ holder: draft.holder.trim(), name: draft.name.trim(), account: draft.account, ifsc: draft.ifsc });
    setSaving(false);
    showSnackbar({ message: result.message, type: result.ok ? 'success' : 'error' });
    if (result.ok && navigation.canGoBack()) navigation.goBack();
  };

  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 18);

  return (
    <Screen
      header={<GradientHeader title="Bank account" subtitle="Your withdrawals are paid here" />}
      footer={
        <StickyFooter>
          <Button title={bank ? 'Save changes' : 'Save bank account'} onPress={save} loading={saving} />
        </StickyFooter>
      }
    >
      <Section title="Account details" first contentStyle={styles.fields}>
        <TextField
          label="Name on the account"
          accessibilityLabel="Name on the account"
          placeholder="Lakshmi Devi"
          value={draft.holder}
          onChangeText={holder => set({ holder })}
          maxLength={80}
          autoCapitalize="words"
        />
        <TextField
          label="Bank name"
          accessibilityLabel="Bank name"
          placeholder="HDFC Bank"
          value={draft.name}
          onChangeText={name => set({ name })}
          maxLength={80}
          autoCapitalize="words"
        />
        <TextField
          label="Account number"
          accessibilityLabel="Account number"
          placeholder="50100234564417"
          value={draft.account}
          onChangeText={account => set({ account: digits(account) })}
          keyboardType="number-pad"
        />
        <TextField
          label="Account number again"
          accessibilityLabel="Account number again"
          placeholder="Type it once more"
          value={draft.confirm}
          onChangeText={confirm => set({ confirm: digits(confirm) })}
          keyboardType="number-pad"
          contextMenuHidden
        />
        <TextField
          label="IFSC"
          accessibilityLabel="IFSC"
          placeholder="HDFC0001234"
          value={draft.ifsc}
          onChangeText={ifsc => set({ ifsc: ifsc.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 11) })}
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="done"
        />
      </Section>
      <FadeInUp index={2}>
        <OnboardingNote icon="shieldCheck" message="We pay only to your own account. Withdrawals reach it in 1–2 working days." style={styles.note} />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  fields: { gap: s(14) },
  note: { marginHorizontal: s(16), marginTop: s(14) },
}));
