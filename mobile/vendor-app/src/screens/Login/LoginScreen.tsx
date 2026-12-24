import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Button, Icon } from '../../components/common';
import { GradientHeader, ResponsiveContainer, Screen } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { NumericKeypad, PhoneNumberField, useKeypadInput } from '../../components/auth';
import { authConfig, authDemo } from '../../data/auth';
import { PLATFORM_SETTINGS } from '../../contract';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';

/** Readable form width on tablets (unscaled px). */
const FORM_MAX_WIDTH = 560;

export default function LoginScreen({ navigation, route }: RootStackScreenProps<'Login'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const phone = useKeypadInput(authDemo.phone, authConfig.phoneLength);
  const mode = route.params?.mode ?? 'register';

  const handleContinue = () => {
    if (!phone.isComplete) {
      showSnackbar({ message: `Enter your ${authConfig.phoneLength}-digit mobile number`, type: 'error' });
      return;
    }
    navigation.navigate(Routes.VerifyOtp, { phone: phone.value, mode });
  };

  const POLICY: Record<string, string> = {
    Terms: `Terms: a ${PLATFORM_SETTINGS.commissionPct}% commission per order (zero on your first 5) — earnings go to your wallet; withdraw up to ${PLATFORM_SETTINGS.withdrawalsPerWeek}× a week.`,
    'Privacy Policy': "Privacy: customers' numbers stay masked — you see only their visit address and visit code.",
  };
  const showPolicy = (name: string) => showSnackbar({ message: POLICY[name] ?? name, type: 'info' });

  return (
    <Screen
      constrain={false}
      contentStyle={styles.scrollContent}
      header={<GradientHeader title={mode === 'login' ? 'Partner login' : 'Register your boutique'} subtitle={`We’ll send a ${authConfig.otpLength}-digit OTP`} />}
      footer={<NumericKeypad onDigit={phone.onDigit} onDelete={phone.onDelete} />}
    >
      <View style={styles.formCard}>
        <ResponsiveContainer maxWidth={FORM_MAX_WIDTH}>
          <FadeInUp>
            <AppText size={22} weight="bold">
              Enter your mobile number
            </AppText>
          </FadeInUp>
          <FadeInUp index={1} style={styles.field}>
            <PhoneNumberField
              value={phone.value}
              countryCode={authConfig.countryCode}
              flag={authConfig.countryFlag}
              maxLength={authConfig.phoneLength}
            />
          </FadeInUp>
          <FadeInUp index={2} style={styles.note}>
            <Icon name="lock" size={15} color="textMuted" strokeWidth={2} />
            <AppText size={13} color="textMuted" style={styles.noteText}>
              Your number stays private until you book
            </AppText>
          </FadeInUp>
        </ResponsiveContainer>
      </View>

      <View style={styles.actionCard}>
        <ResponsiveContainer maxWidth={FORM_MAX_WIDTH}>
          <Button title="Continue" onPress={handleContinue} />
          <AppText size={12} color="textMuted" align="center" style={styles.terms}>
            By continuing you agree to our{' '}
            <AppText size={12} weight="bold" color="primary" onPress={() => showPolicy('Terms')} accessibilityRole="link">
              Terms
            </AppText>
            {' & '}
            <AppText size={12} weight="bold" color="primary" onPress={() => showPolicy('Privacy Policy')} accessibilityRole="link">
              Privacy Policy
            </AppText>
          </AppText>
        </ResponsiveContainer>
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  scrollContent: { paddingBottom: 0 },
  formCard: {
    backgroundColor: colors.surface,
    paddingTop: s(26),
    paddingHorizontal: s(20),
    paddingBottom: s(20),
  },
  field: { marginTop: s(18) },
  note: { flexDirection: 'row', alignItems: 'center', gap: s(8), marginTop: s(14) },
  noteText: { flexShrink: 1 },
  actionCard: {
    marginTop: s(8),
    paddingVertical: s(14),
    paddingHorizontal: s(20),
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  terms: { marginTop: s(10) },
}));
