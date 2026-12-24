import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { FadeInUp, Spin } from '../../components/animations';
import { AuthLayout, OtpInput } from '../../components/auth';
import { PillButton } from '../../components/brand';
import { AppText, Icon, PressableScale } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { authConfig, DEMO_OTP } from '../../data/auth';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { brand, createStyles } from '../../theme';
import { formatPhone } from '../../utils/format';

const formatSeconds = (sec: number) => `00:${String(sec).padStart(2, '0')}`;

/** Step 2: "Verify OTP" · 4 OTP boxes, auto-read countdown, Resend, demo hint, Verify → Set location. */
export default function VerifyOtpScreen({ navigation, route }: RootStackScreenProps<'VerifyOtp'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState<number>(authConfig.otpResendSeconds);
  const number = `${authConfig.countryCode} ${formatPhone(route.params.phone)}`;

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const resend = () => {
    setSecondsLeft(authConfig.otpResendSeconds);
    setOtp('');
    showSnackbar({ message: `OTP resent to ${number}`, type: 'success' });
  };

  const verify = () => {
    if (otp.length < authConfig.otpLength) {
      showSnackbar({ message: `Enter the ${authConfig.otpLength}-digit OTP`, type: 'error' });
      return;
    }
    if (otp !== DEMO_OTP) {
      showSnackbar({ message: 'Incorrect OTP. Please try again.', type: 'error' });
      setOtp('');
      return;
    }
    navigation.navigate(Routes.SetLocation);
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
      <FadeInUp index={3} style={styles.demo}>
        <Icon name="info" size={15} color={brand.plum} />
        <AppText size={12.5} color={brand.textMuted}>
          Demo OTP:{' '}
          <AppText size={12.5} weight="bold" color={brand.plum}>
            {DEMO_OTP}
          </AppText>
        </AppText>
      </FadeInUp>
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
