import { useState, type FormEvent } from 'react';
import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { LOGIN_COPY, PHONE_PATTERN } from '../../../data/auth';
import { brand, colors, fonts } from '../../../theme/tokens';

type Props = {
  initialPhone: string;
  /** Sends the OTP; resolves when the "request" finishes. */
  onSubmit: (phone: string) => Promise<void>;
};

/** Step 1: +91 mobile number → "Get OTP". */
export function PhoneStep({ initialPhone, onSubmit }: Props) {
  const { showError } = useSnackbar();
  const [phone, setPhone] = useState(initialPhone);
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!PHONE_PATTERN.test(phone)) {
      showError(LOGIN_COPY.phoneError);
      return;
    }
    setSending(true);
    try {
      await onSubmit(phone);
    } finally {
      setSending(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} noValidate className="fade" sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <div>
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: colors.accent }}>WELCOME</span>
        <h2 style={{ margin: '6px 0 0', fontFamily: fonts.heading, fontSize: 30, fontWeight: 700, color: brand.heading, lineHeight: 1.2 }}>
          {LOGIN_COPY.phoneTitle}
        </h2>
        <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.55, color: colors.textMuted }}>{LOGIN_COPY.phoneSub}</p>
      </div>
      <Box
        component="label"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 0.75,
        }}
      >
        <span style={{ fontSize: 13, color: colors.textMuted, fontWeight: 600 }}>Mobile number</span>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            height: 56,
            borderRadius: '14px',
            border: `1.5px solid ${colors.borderStrong}`,
            background: colors.white,
            overflow: 'hidden',
            transition: 'border-color .2s ease, box-shadow .2s ease',
            '&:focus-within': { borderColor: colors.primary, boxShadow: '0 0 0 3px rgba(194,24,126,0.18)' },
            '& input:focus': { outline: 'none' },
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: 'flex',
              alignItems: 'center',
              height: '100%',
              padding: '0 14px',
              background: colors.tint,
              borderRight: `1px solid ${brand.cardBorder}`,
              fontSize: 16,
              fontWeight: 700,
              color: colors.text,
            }}
          >
            +91
          </span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder="98765 43210"
            value={phone}
            onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            autoFocus
            style={{
              flex: 1,
              minWidth: 0,
              height: '100%',
              border: 'none',
              padding: '0 14px',
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: 1,
              color: colors.text,
              background: 'transparent',
            }}
          />
        </Box>
      </Box>
      <Button type="submit" size="xl" fullWidth shine disabled={sending} endIcon={sending ? undefined : 'chevronRight'}>
        {sending ? (
          <>
            <Icon name="loader" size={20} color={colors.white} className="spin" />
            Sending OTP…
          </>
        ) : (
          'Get OTP'
        )}
      </Button>
      <p style={{ margin: 0, fontSize: 12.5, color: colors.textFaint, textAlign: 'center' }}>{LOGIN_COPY.terms}</p>
    </Box>
  );
}
