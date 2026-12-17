import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Button, Icon, PressableScale } from '../../components/common';
import { GradientHeader, ResponsiveContainer, Screen } from '../../components/layout';
import { FadeInUp, Spin } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { NumericKeypad, OtpInput, useKeypadInput } from '../../components/auth';
import { authConfig, authDemo } from '../../data/auth';
import { formatPhone } from '../../utils/format';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';

/** Readable form width on tablets (unscaled px). */
const FORM_MAX_WIDTH = 560;

const formatSeconds = (sec: number) => `00:${String(sec).padStart(2, '0')}`;

export default function VerifyOtpScreen({ navigation, route }: RootStackScreenProps<'VerifyOtp'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const otp = useKeypadInput(authDemo.otp, authConfig.otpLength);
  const [secondsLeft, setSecondsLeft] = useState<number>(authConfig.otpAutoReadSeconds);
  const phone = route.params?.phone ?? authDemo.phone;

  // Dummy "auto-reading SMS" countdown.
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const handleResend = () => {
    setSecondsLeft(authConfig.otpAutoReadSeconds);
    otp.clear();
    showSnackbar({ message: `OTP resent to ${authConfig.countryCode} ${formatPhone(phone)}`, type: 'success' });
  };

  const handleVerify = () => {
    if (!otp.isComplete) {
      showSnackbar({ message: `Enter the ${authConfig.otpLength}-digit OTP`, type: 'error' });
      return;
    }
    // Existing partner → straight to the dashboard; a new boutique → set-up checklist.
    if (route.params?.mode === 'login') {
      showSnackbar({ message: 'Welcome back! You’re logged in', type: 'success' });
      navigation.reset({ index: 0, routes: [{ name: Routes.MainTabs }] });
      return;
    }
    navigation.navigate(Routes.Onboarding);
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
        </ResponsiveContainer>
      </View>

      <View style={styles.actionCard}>
        <ResponsiveContainer maxWidth={FORM_MAX_WIDTH}>
          <Button title="Verify" onPress={handleVerify} />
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
  actionCard: {
    marginTop: s(8),
    paddingVertical: s(14),
    paddingHorizontal: s(20),
    backgroundColor: colors.surface,
  },
}));
