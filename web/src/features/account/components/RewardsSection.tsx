import { Box } from '@mui/material';
import { Button, Card, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { SCRATCH_CARD } from '../../../data/account';
import { rewardHistory } from '../../../data/user';
import { useOrders } from '../../../store';
import { colors, fonts } from '../../../theme/tokens';
import type { User } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { Panel } from './Panel';
import { ScratchCard } from './ScratchCard';

const shareText = (code: string) => `Get ₹100 off your first stitching order on My Style Boutique with my code ${code}.`;

/** /account/rewards — balance, referral code (copy / share), scratch card and history. */
export function RewardsSection({ user }: { user: User }) {
  const { showSuccess, showError } = useSnackbar();
  const { getOrder } = useOrders();
  const scratchPending = getOrder(SCRATCH_CARD.orderId)?.status === 'outForDelivery';
  const code = user.referralCode;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      showSuccess(`${code} copied`);
    } catch {
      showError('Couldn’t copy the code. Please copy it manually.');
    }
  };

  const share = async () => {
    if (typeof navigator.share !== 'function') {
      await copy();
      return;
    }
    try {
      await navigator.share({ title: 'My Style Boutique', text: shareText(code) });
    } catch (e) {
      // Closing the share sheet is not an error.
      if (!(e instanceof DOMException && e.name === 'AbortError')) await copy();
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.75 }}>
      <h2 className="fu" style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
        Rewards &amp; referrals
      </h2>
      <GridContainer spacing={2.5}>
        <GridItem size={{ xs: 12, sm: 5 }}>
          <Box
            className="fu d1 shine"
            sx={{
              height: '100%',
              borderRadius: '22px',
              p: 2.75,
              background: `linear-gradient(160deg,${colors.primaryBright} 0%,${colors.primaryDeep} 70%,${colors.wine} 100%)`,
              color: colors.white,
            }}
          >
            <Icon name="gift" size={26} color={colors.gold} />
            <div style={{ fontSize: 14, opacity: 0.85, marginTop: 12 }}>Rewards balance</div>
            <div style={{ fontFamily: fonts.heading, fontSize: 40, fontWeight: 600, lineHeight: 1.15 }}>
              {formatINR(user.rewardsBalance)}
            </div>
            <div style={{ fontSize: 13, opacity: 0.85, marginTop: 6 }}>Applied automatically on your next bill.</div>
          </Box>
        </GridItem>
        <GridItem size={{ xs: 12, sm: 7 }}>
          <Card className="fu d2" sx={{ p: 2.75, height: '100%' }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Refer a friend, both get ₹100</h2>
            <p style={{ margin: '4px 0 14px', fontSize: 14, color: colors.textMuted }}>
              Your friend gets ₹100 off their first order; you get ₹100 once it’s delivered.
            </p>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                flexWrap: 'wrap',
                p: '12px 16px',
                borderRadius: '14px',
                border: `1.5px dashed ${colors.borderAccent}`,
                background: colors.tintSoft,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2, color: colors.primaryDeep }} aria-label={`Referral code ${code}`}>
                {code}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="outline" size="sm" startIcon="copy" onClick={copy} style={{ height: 40, padding: '0 14px' }}>
                  Copy
                </Button>
                <Button size="sm" startIcon="send" onClick={share} style={{ height: 40, padding: '0 14px' }}>
                  Share
                </Button>
              </div>
            </Box>
          </Card>
        </GridItem>
      </GridContainer>

      <GridContainer spacing={2.5}>
        <GridItem size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%' }}>
            <Box sx={{ flex: 1 }}>
              <ScratchCard className="fu d3" />
            </Box>
            {scratchPending && (
              <Button to={paths.delivered(SCRATCH_CARD.orderId)} size="sm" variant="purple" endIcon="chevronRight" fullWidth>
                Rate order #{SCRATCH_CARD.orderId}
              </Button>
            )}
          </Box>
        </GridItem>
        <GridItem size={{ xs: 12, md: 6 }}>
          <Panel title="Reward history" className="fu d4">
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {rewardHistory.map(r => (
                <Box
                  component="li"
                  key={r.id}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: { xs: 2, sm: 2.75 }, py: 1.75, borderBottom: `1px solid ${colors.border}` }}
                >
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: colors.successTint,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name="gift" size={18} color={colors.success} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ fontSize: 14.5 }}>{r.title}</b>
                    <div style={{ fontSize: 13, color: colors.textMuted }}>{r.date}</div>
                  </div>
                  <b style={{ color: colors.success, whiteSpace: 'nowrap' }}>+{formatINR(r.amount)}</b>
                </Box>
              ))}
            </ul>
          </Panel>
        </GridItem>
      </GridContainer>
    </Box>
  );
}
