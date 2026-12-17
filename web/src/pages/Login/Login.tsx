import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { OTP_SEND_DELAY_MS } from '../../data/auth';
import { LoginBrandPanel } from '../../features/auth/components/LoginBrandPanel';
import { OtpStep } from '../../features/auth/components/OtpStep';
import { PhoneStep } from '../../features/auth/components/PhoneStep';
import { useAuth } from '../../store';
import { brand, colors } from '../../theme/tokens';

/** Only same-site paths are allowed as the post-login redirect. */
const safeNext = (next: string | null) => (next && next.startsWith('/') && !next.startsWith('//') ? next : null);

/** /login?next=… — phone → OTP (demo 1234) → back to where the customer was going. */
export function Login() {
  const { signedIn, signIn, user } = useAuth();
  const { showSuccess } = useSnackbar();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next')) ?? paths.account();

  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const sendTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(sendTimer.current), []);

  if (signedIn) return <Navigate to={next} replace />;

  const sendOtp = (number: string) =>
    new Promise<void>(resolve => {
      sendTimer.current = window.setTimeout(() => {
        setPhone(number);
        setStep('otp');
        resolve();
      }, OTP_SEND_DELAY_MS);
    });

  const verified = () => {
    signIn();
    showSuccess(`Welcome back, ${user.name}!`);
    navigate(next, { replace: true });
  };

  return (
    <Box component="section" sx={{ background: colors.page, py: { xs: 3, sm: 5, md: 7 } }}>
      <div className="wrap">
        <Card className="fu" sx={{ overflow: 'hidden', borderRadius: { xs: '22px', md: '28px' }, boxShadow: brand.cardShadow, maxWidth: 1040, mx: 'auto' }}>
          <GridContainer spacing={0}>
            <GridItem size={{ xs: 12, md: 6 }}>
              <LoginBrandPanel />
            </GridItem>
            <GridItem size={{ xs: 12, md: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
              <Box sx={{ width: '100%', maxWidth: 440, mx: 'auto', px: { xs: 2.5, sm: 5, md: 5.5 }, py: { xs: 3.5, sm: 5, md: 7 } }}>
                {step === 'phone' ? (
                  <PhoneStep key="phone" initialPhone={phone} onSubmit={sendOtp} />
                ) : (
                  <OtpStep key={phone} phone={phone} onChangeNumber={() => setStep('phone')} onVerified={verified} />
                )}
              </Box>
            </GridItem>
          </GridContainer>
        </Card>
      </div>
    </Box>
  );
}
