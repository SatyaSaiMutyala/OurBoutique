import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { DashedAddButton, TextAction } from '../../components/account';
import { FadeInUp } from '../../components/animations';
import { PillButton } from '../../components/brand';
import { AppText, Icon, Section } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen } from '../../components/layout';
import { PAYMENT_NOTE, UPI_PATTERN } from '../../data/account';
import { Routes } from '../../navigation/routes';
import { useAccount } from '../../store';
import { brand, colors, createStyles } from '../../theme';

/** Saved UPI / cards with Remove and an inline "Add UPI ID". Payment happens only after measurements. */
export default function PaymentMethodsScreen() {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { savedMethods, addUpi, removeMethod } = useAccount();
  const [adding, setAdding] = useState(false);
  const [upi, setUpi] = useState('');

  const add = () => {
    const id = upi.trim().toLowerCase();
    if (!UPI_PATTERN.test(id)) return showSnackbar({ message: 'Enter a valid UPI ID, e.g. name@okaxis', type: 'error' });
    if (savedMethods.some(m => m.subtitle.toLowerCase() === id)) return showSnackbar({ message: `${id} is already saved`, type: 'error' });
    addUpi(id);
    showSnackbar({ message: `${id} saved`, type: 'success' });
    setUpi('');
    setAdding(false);
  };

  return (
    <Screen header={<AppHeader title="Payment methods" subtitle="Used when you pay the final bill" />} tabBar={Routes.Account} gutter>
      <FadeInUp index={1} style={styles.note}>
        <Icon name="shieldCheck" size={18} color="success" />
        <AppText size={13} weight="semibold" color="success" style={styles.flex}>
          {PAYMENT_NOTE}
        </AppText>
      </FadeInUp>

      <Section title="Saved methods" variant="page" padded={false} animateIndex={2}>
        {savedMethods.map((m, i) => (
          <View key={m.id} style={[styles.row, i > 0 && styles.divider]}>
            <View style={[styles.logo, { backgroundColor: m.tint }]}>
              <AppText size={m.glyph.length > 2 ? 12 : 17} weight="bold" color={m.glyphColor}>
                {m.glyph}
              </AppText>
            </View>
            <View style={styles.flex}>
              <AppText size={15} weight="semibold" numberOfLines={1}>
                {m.label}
              </AppText>
              <AppText size={12.5} color="textMuted" numberOfLines={1}>
                {m.subtitle}
              </AppText>
            </View>
            <TextAction
              label="Remove"
              muted
              accessibilityLabel={`Remove ${m.label} ${m.subtitle}`}
              onPress={() => {
                removeMethod(m.id);
                showSnackbar({ message: `${m.label} removed`, type: 'success' });
              }}
            />
          </View>
        ))}
        {savedMethods.length === 0 ? (
          <AppText size={13} color="textMuted" style={styles.none}>
            No saved payment methods yet.
          </AppText>
        ) : null}
      </Section>

      {adding ? (
        <Section variant="page" animateIndex={null}>
          <View style={styles.field}>
            <AppText size={12} weight="semibold" color="textMuted">
              UPI ID
            </AppText>
            <TextInput
              value={upi}
              onChangeText={setUpi}
              placeholder="name@okaxis"
              placeholderTextColor={colors.textPlaceholder}
              selectionColor={brand.plum}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              returnKeyType="done"
              onSubmitEditing={add}
              accessibilityLabel="UPI ID"
              style={styles.input}
            />
          </View>
          <View style={styles.actions}>
            <PillButton title="Cancel" variant="outline" icon={null} onPress={() => setAdding(false)} style={styles.flex} />
            <PillButton title="Verify & save" icon="check" paddingHorizontal={12} onPress={add} style={styles.flex} />
          </View>
        </Section>
      ) : (
        <Section variant="plain" animateIndex={3}>
          <DashedAddButton label="Add UPI ID" onPress={() => setAdding(true)} />
        </Section>
      )}
    </Screen>
  );
}

const useStyles = createStyles(({ s, fs, fonts }) => ({
  flex: { flex: 1, minWidth: 0 },
  note: { flexDirection: 'row', gap: s(10), alignItems: 'flex-start', paddingVertical: s(12), paddingHorizontal: s(14), borderRadius: s(14), backgroundColor: colors.successTint },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(14), paddingVertical: s(12), paddingHorizontal: s(14) },
  divider: { borderTopWidth: 1, borderTopColor: brand.divider },
  logo: { width: s(42), height: s(42), borderRadius: s(12), alignItems: 'center', justifyContent: 'center' },
  none: { padding: s(16) },
  field: { gap: s(2), paddingVertical: s(8), paddingHorizontal: s(16), borderRadius: s(14), borderWidth: 1.5, borderColor: brand.cardBorder, backgroundColor: brand.lavenderCard },
  input: { padding: 0, minHeight: s(26), fontFamily: fonts.bold, fontSize: fs(16), color: brand.text },
  actions: { flexDirection: 'row', gap: s(10), marginTop: s(12) },
}));
