import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import heroImage from '../../assets/images/looks/bride-portrait.jpg';
import logo from '../../assets/images/logo.png';
import { useLoginMutation } from '../../api';
import type { ApiFailure } from '../../api/baseQuery';
import { useSignIn } from '../../api/useAuth';
import { useAppSelector } from '../../store/hooks';
import { colors, fonts, gradients, shadows } from '../../theme';
import { EMAIL_PATTERN } from '../../utils/format';

/** Email + password, checked by the API. Errors show on the form (not in the snackbar). */
export default function LoginPage() {
  const [login, { isLoading }] = useLoginMutation();
  const signIn = useSignIn();
  const navigate = useNavigate();
  const location = useLocation();
  const signedIn = useAppSelector(s => s.ui.signedIn);
  const [email, setEmail] = useState('admin@mystyleboutique.in');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (signedIn) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (!EMAIL_PATTERN.test(email.trim())) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Enter your password (at least 6 characters).');
    setError('');
    try {
      signIn(await login({ email: email.trim().toLowerCase(), password }).unwrap());
      navigate(from, { replace: true });
    } catch (err) {
      setError((err as ApiFailure).message ?? 'Something went wrong. Please try again.');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' } }}>
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'relative',
          overflow: 'hidden',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          p: 6,
          color: colors.white,
          background: gradients.sidebar,
        }}
      >
        <Box component="img" src={heroImage} alt="" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55 }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,6,40,.15) 0%, rgba(46,6,40,.85) 100%)' }} />
        <Box sx={{ position: 'relative', maxWidth: 440 }}>
          <Typography sx={{ fontFamily: fonts.heading, fontSize: 38, fontWeight: 700, lineHeight: 1.15 }}>Run every boutique, order and payout from one place.</Typography>
          <Typography sx={{ mt: 1.5, opacity: 0.8, lineHeight: 1.6 }}>Services, prices, orders, wallets, offers and app content — all in your hands.</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', placeItems: 'center', p: { xs: 2.5, sm: 4 }, background: gradients.page }}>
        <Box component="form" onSubmit={submit} noValidate sx={{ width: '100%', maxWidth: 400 }}>
          <Stack spacing={2.75}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Box sx={{ width: 48, height: 48, borderRadius: 3, bgcolor: colors.white, display: 'grid', placeItems: 'center', boxShadow: shadows.card, border: `1px solid ${colors.border}` }}>
                <Box component="img" src={logo} alt="" sx={{ width: 34, height: 34 }} />
              </Box>
              <Box>
                <Typography sx={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: 18, color: colors.heading }}>My Style Boutique</Typography>
                <Typography variant="body2" color="text.secondary">
                  Admin panel
                </Typography>
              </Box>
            </Stack>
            <Box>
              <Typography variant="h4" component="h1">
                Welcome back
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Log in to manage the platform.
              </Typography>
            </Box>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" size="medium" />
            <TextField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" size="medium" />
            <Button type="submit" variant="contained" size="large" loading={isLoading}>
              Log in
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
