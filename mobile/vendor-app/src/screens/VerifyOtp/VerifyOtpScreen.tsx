import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Button, Icon, PressableScale } from '../../components/common';
import { GradientHeader, ResponsiveContainer, Screen } from '../../components/layout';
import { FadeInUp, Spin } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { NumericKeypad, OtpInput, useKeypadInput } from '../../components/auth';
import { authConfig } from '../../data/auth';
import { formatPhone } from '../../utils/format';
import { Routes } from '../../navigation/routes';
import { homeRouteFor } from '../../navigation/RootNavigator';
import { useRequestOtpMutation, useVerifyOtpMutation } from '../../services/api/api';
import { failureMessage } from '../../services/api/baseQuery';
import { usePartner } from '../../store';
import type { RootStackScreenProps } from '../../navigation/types';

/** Readable form width on tablets (unscaled px). */
const FORM_MAX_WIDTH = 560;

const formatSeconds = (sec: number) => `00:${String(sec).padStart(2, '0')}`;

export default function VerifyOtpScreen({ navigation, route }: RootStackScreenProps<'VerifyOtp'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const otp = useKeypadInput('', authConfig.otpLength);
  const [secondsLeft, setSecondsLeft] = useState<number>(route.params.resendInSeconds ?? authConfig.otpAutoReadSeconds);
  const [testOtp, setTestOtp] = useState(route.params.testOtp);
  const [verifying, setVerifying] = useState(false);
  const phone = route.params.phone;
  const [requestOtp] = useRequestOtpMutation();
  const [verifyOtp] = useVerifyOtpMutation();
  const { signIn } = usePartner();

  // "Auto-reading SMS…" until the code can be sent again (a screen timer, no API calls).
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const handleResend = async () => {
    try {
      const sent = await requestOtp({ phone }).unwrap();
      setSecondsLeft(sent.resendInSeconds);
      setTestOtp(sent.testOtp);
      otp.clear();
      showSnackbar({ message: `OTP resent to ${authConfig.countryCode} ${formatPhone(phone)}`, type: 'success' });
    } catch (e) {
      showSnackbar({ message: failureMessage(e), type: 'error' });
    }
  };

  const handleVerify = async () => {
    if (verifying) return;
    if (!otp.isComplete) {
      showSnackbar({ message: `Enter the ${authConfig.otpLength}-digit OTP`, type: 'error' });
      return;
    }
    setVerifying(true);
    try {
      const login = await verifyOtp({ phone, code: otp.value }).unwrap();
      const me = await signIn(login);
      // A new number fills in the sign-up form; one waiting for approval sees its checklist; a live boutique goes Home.
      const next = homeRouteFor(me);
      if (next === Routes.MainTabs) showSnackbar({ message: 'Welcome back! You’re logged in', type: 'success' });
      else if (next === Routes.Onboarding) showSnackbar({ message: 'Welcome back! We’re still checking your boutique', type: 'info' });
      navigation.reset({ index: 0, routes: [{ name: next }] });
    } catch (e) {
      otp.clear();
      showSnackbar({ message: failureMessage(e), type: 'error' });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Screen
      constrain={false}
      contentStyle={styles.scrollContent}
      header={<GradientHeader title="Verify number" subtitle={`Code sent to ${authConfig.countryCode} ${formatPhone(phone)}`} />}
      footer={<NumericKeypad onDigit={otp.onDigit} onDelete={otp.onDelete} />}
    >
      <View style={styles.formCard}>
        <ResponsiveContainer maxWidth={FORM_MAX_WIDTH}>
          <FadeInUp>
            <AppText size={22} weight="bold">
              {`Enter ${authConfig.otpLength}-digit OTP`}
            </AppText>
          </FadeInUp>
          <FadeInUp index={1} style={styles.boxes}>
            <OtpInput value={otp.value} length={authConfig.otpLength} />
          </FadeInUp>
          <FadeInUp index={2} style={styles.statusRow}>
            <View style={styles.status}>
              {secondsLeft > 0 ? (
                <>
                  <Spin>
                    <Icon name="loader" size={14} color="primary" strokeWidth={3} />
                  </Spin>
                  <AppText size={13.5} color="textMuted">
                    {`Auto-reading SMS… ${formatSeconds(secondsLeft)}`}
                  </AppText>
                </>
              ) : (
                <AppText size={13.5} color="textMuted">
                  Didn’t get the code?
                </AppText>
              )}
            </View>
            <PressableScale onPress={handleResend} accessibilityLabel="Resend OTP" hitSlop={8}>
              <AppText size={13.5} weight="bold" color="primary">
                Resend
              </AppText>
            </PressableScale>
          </FadeInUp>
          {testOtp ? (
            <FadeInUp index={3} style={styles.demo}>
              <Icon name="info" size={15} color="primary" strokeWidth={2} />
              <AppText size={12.5} color="textMuted">
                Demo OTP:{' '}
                <AppText size={12.5} weight="bold" color="primary">
                  {testOtp}
                </AppText>
              </AppText>
            </FadeInUp>
          ) : null}
        </ResponsiveContainer>
      </View>

      <View style={styles.actionCard}>
        <ResponsiveContainer maxWidth={FORM_MAX_WIDTH}>
          <Button title="Verify" onPress={handleVerify} loading={verifying} />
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
    paddingBottom: s(22),
  },
  boxes: { marginTop: s(20) },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: s(16), gap: s(12) },
  status: { flexDirection: 'row', alignItems: 'center', gap: s(6), flexShrink: 1 },
  demo: { flexDirection: 'row', alignItems: 'center', gap: s(6), marginTop: s(14) },
  actionCard: {
    marginTop: s(8),
    paddingVertical: s(14),
    paddingHorizontal: s(20),
    backgroundColor: colors.surface,
  },
}));
