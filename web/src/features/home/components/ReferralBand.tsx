import { Box } from '@mui/material';
import { useSnackbar } from '../../../components/feedback';
import { referralAvatars } from '../../../data/home';
import { currentUser } from '../../../data/user';
import { colors, fonts, gradients } from '../../../theme/tokens';

/** "Bring your sister, mother & friends" band with the copyable referral code. */
export function ReferralBand() {
  const { showSuccess, showError } = useSnackbar();
  const code = currentUser.referralCode;

  const copyCode = async () => {
    if (!navigator.clipboard) {
      showError(`Copy isn’t available here — your code is ${code}`);
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      showSuccess(`Code ${code} copied`);
    } catch {
      showError(`Couldn’t copy — your code is ${code}`);
    }
  };

  return (
    <section aria-label="Refer a friend" className="wrap" style={{ paddingTop: 24 }}>
      <Box
        className="fu"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '20px',
          p: { xs: '18px 20px', sm: '22px 28px' },
          borderRadius: '22px',
          background: 'linear-gradient(100deg,#FBD3E2,#F6B8CF)',
        }}
      >
        <div style={{ display: 'flex' }}>
          {referralAvatars.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid #FFFFFF',
                marginLeft: i === 0 ? 0 : -14,
              }}
            />
          ))}
        </div>
        <div style={{ flex: '1 1 300px', minWidth: 0 }}>
          <b style={{ fontSize: 20, fontFamily: fonts.heading }}>Bring your sister, mother &amp; friends</b>
          <div style={{ fontSize: 14.5, color: colors.textBody }}>
            Book once for everyone — the tailor measures each person at one home visit, zero mix-ups. Refer a friend and you both get ₹100.
          </div>
        </div>
        <button
          type="button"
          onClick={() => void copyCode()}
          className="press"
          style={{
            padding: '12px 20px',
            border: 'none',
            borderRadius: 12,
            background: gradients.primaryButton,
            color: colors.white,
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Share code {code}
        </button>
      </Box>
    </section>
  );
}
