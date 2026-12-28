import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { FadeInUp, Spin } from '../../components/animations';
import { AuthLayout, OtpInput } from '../../components/auth';
import { PillButton } from '../../components/brand';
import { AppText, Icon, PressableScale } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { authConfig } from '../../data/auth';
import { useRequestOtpMutation, useVerifyOtpMutation } from '../../services/api/api';
import { failureMessage } from '../../services/api/baseQuery';
import { useAccount } from '../../store';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { brand, createStyles } from '../../theme';
import { formatPhone } from '../../utils/format';

const formatSeconds = (sec: number) => `00:${String(sec).padStart(2, '0')}`;

/** Step 2: "Verify OTP" · 4 OTP boxes, auto-read countdown, Resend, test-code hint (test servers), Verify → Set location. */
export default function VerifyOtpScreen({ navigation, route }: RootStackScreenProps<'VerifyOtp'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { signIn } = useAccount();
  const [requestOtp] = useRequestOtpMutation();
  const [verifyOtp] = useVerifyOtpMutation();
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(route.params.resendInSeconds ?? authConfig.otpResendSeconds);
  const [testOtp, setTestOtp] = useState(route.params.testOtp);
  const number = `${authConfig.countryCode} ${formatPhone(route.params.phone)}`;

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const resend = async () => {
    try {
      const sent = await requestOtp({ phone: route.params.phone }).unwrap();
      setSecondsLeft(sent.resendInSeconds);
      setTestOtp(sent.testOtp);
      setOtp('');
      showSnackbar({ message: `OTP resent to ${number}`, type: 'success' });
    } catch (e) {
      showSnackbar({ message: failureMessage(e), type: 'error' });
    }
  };

  const verify = async () => {
    if (verifying) return;
    if (otp.length < authConfig.otpLength) {
      showSnackbar({ message: `Enter the ${authConfig.otpLength}-digit OTP`, type: 'error' });
      return;
    }
    setVerifying(true);
    try {
      const result = await verifyOtp({ phone: route.params.phone, code: otp }).unwrap();
      // Her name and saved address are loaded before Set location shows them.
      await signIn(result);
      navigation.navigate(Routes.SetLocation);
    } catch (e) {
      // The server says why: "That code isn’t right. 2 tries left."
      showSnackbar({ message: failureMessage(e), type: 'error' });
      setOtp('');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <AuthLayout title="Verify OTP" subtitle={`Code sent to ${number}`} backLabel="Change number" onBack={() => navigation.popTo(Routes.Login)}>
      <FadeInUp index={1}>
        <AppText size={13.5} weight="semibold" color={brand.textMuted} style={styles.label}>
          {`Enter ${authConfig.otpLength}-digit OTP`}
        </AppText>
        <OtpInput value={otp} onChange={setOtp} onSubmit={verify} length={authConfig.otpLength} />
      </FadeInUp>
      <FadeInUp index={2} style={styles.statusRow}>
        <View style={styles.status}>
          {secondsLeft > 0 ? (
            <Spin>
              <Icon name="loader" size={14} color={brand.plum} strokeWidth={3} />
            </Spin>
          ) : null}
          <AppText size={13.5} color={brand.textMuted}>
            {secondsLeft > 0 ? `Auto-reading SMS… ${formatSeconds(secondsLeft)}` : 'Didn’t get the code?'}
          </AppText>
        </View>
        <PressableScale onPress={resend} accessibilityLabel="Resend OTP" hitSlop={10}>
          <AppText size={13.5} weight="bold" color={brand.magenta}>
            Resend
          </AppText>
        </PressableScale>
      </FadeInUp>
      {testOtp ? (
        <FadeInUp index={3} style={styles.demo}>
          <Icon name="info" size={15} color={brand.plum} />
          <AppText size={12.5} color={brand.textMuted}>
            Demo OTP:{' '}
            <AppText size={12.5} weight="bold" color={brand.plum}>
              {testOtp}
            </AppText>
          </AppText>
        </FadeInUp>
      ) : null}
      <PillButton title="Verify" size="lg" icon="check" fullWidth onPress={verify} style={styles.cta} />
    </AuthLayout>
  );
}

const useStyles = createStyles(({ s }) => ({
  label: { marginBottom: s(8) },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: s(12), marginTop: s(14) },
  status: { flexDirection: 'row', alignItems: 'center', gap: s(6), flexShrink: 1 },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(8),
    marginTop: s(16),
    paddingVertical: s(10),
    paddingHorizontal: s(12),
    borderRadius: s(12),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
  },
  cta: { marginTop: s(24) },
}));
