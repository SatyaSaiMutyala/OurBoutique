import { useState } from 'react';
import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { AuthLayout, PhoneNumberField } from '../../components/auth';
import { PillButton } from '../../components/brand';
import { AppText, Icon } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { authConfig } from '../../data/auth';
import { useRequestOtpMutation } from '../../services/api/api';
import { APP_CONTENT } from '../../contract';
import { failureMessage } from '../../services/api/baseQuery';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { brand, createStyles } from '../../theme';


/** Step 1: "Welcome back" · mobile number → Continue. */
export default function LoginScreen({ navigation }: RootStackScreenProps<'Login'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const [phone, setPhone] = useState('');
  const [requestOtp, sending] = useRequestOtpMutation();

  const submit = async () => {
    if (sending.isLoading) return;
    if (!authConfig.phonePattern.test(phone)) {
      showSnackbar({ message: 'Enter a valid 10-digit mobile number', type: 'error' });
      return;
    }
    try {
      const sent = await requestOtp({ phone }).unwrap();
      navigation.navigate(Routes.VerifyOtp, { phone, resendInSeconds: sent.resendInSeconds, testOtp: sent.testOtp });
    } catch (e) {
      showSnackbar({ message: failureMessage(e), type: 'error' });
    }
  };

  const link = (label: string, message: string) => (
    <AppText size={12} weight="bold" color={brand.magenta} accessibilityRole="link" onPress={() => showSnackbar({ message, type: 'info' })}>
      {label}
    </AppText>
  );

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={`Login or sign up with your mobile number. We’ll send a ${authConfig.otpLength}-digit OTP.`}
      backLabel="Back"
      onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.replace(Routes.Splash))}
    >
      <FadeInUp index={1}>
        <PhoneNumberField value={phone} onChange={setPhone} onSubmit={submit} countryCode={authConfig.countryCode} flag={authConfig.countryFlag} length={authConfig.phoneLength} />
      </FadeInUp>
      <FadeInUp index={2} style={styles.private}>
        <Icon name="lock" size={15} color={brand.textMuted} strokeWidth={2} />
        <AppText size={13} color={brand.textMuted}>
          Your number stays private until you book
        </AppText>
      </FadeInUp>
      <View style={styles.cta}>
        <PillButton title="Continue" size="lg" fullWidth onPress={submit} />
        <AppText size={12} color={brand.textMuted} align="center" style={styles.policy}>
          By continuing you agree to our {link('Terms', APP_CONTENT.policies.terms)} & {link('Privacy Policy', APP_CONTENT.policies.privacy)}
        </AppText>
      </View>
    </AuthLayout>
  );
}

const useStyles = createStyles(({ s }) => ({
  private: { flexDirection: 'row', alignItems: 'center', gap: s(8), marginTop: s(12) },
  cta: { marginTop: s(24) },
  policy: { marginTop: s(14) },
}));
