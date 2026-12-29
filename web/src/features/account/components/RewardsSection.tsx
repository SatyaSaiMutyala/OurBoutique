import { Box } from '@mui/material';
import { Button, Card, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { LoadingRegion, Shimmer } from '../../../components/feedback/skeleton/Shimmer';
import { GridContainer, GridItem } from '../../../components/layout';
import { referralAmount, referralShareText, rewardDate, rewardTitle } from '../../../data/rewards';
import { useGetRewardsQuery } from '../../../services/api/api';
import { brand, colors, fonts, gradients, shadows } from '../../../theme/tokens';
import type { User } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { Panel } from './Panel';
import { cardTitle } from './panelStyles';
import { ScratchCard } from './ScratchCard';

/** /account/rewards — balance, referral code (copy / share), scratch card and history. */
export function RewardsSection({ user }: { user: User }) {
  const { showSuccess, showError } = useSnackbar();
  const rewards = useGetRewardsQuery();
  const history = rewards.data?.entries ?? [];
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
      await navigator.share({ title: 'My Style Boutique', text: referralShareText(code) });
    } catch (e) {
      // Closing the share sheet is not an error.
      if (!(e instanceof DOMException && e.name === 'AbortError')) await copy();
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.75 }}>
      <h2 className="fu" style={cardTitle(26)}>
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
              background: gradients.primaryButton,
              boxShadow: shadows.button,
              color: colors.white,
            }}
          >
            <Icon name="gift" size={26} color={colors.gold} />
            <div style={{ fontSize: 14, opacity: 0.85, marginTop: 12 }}>Rewards balance</div>
            <div style={{ fontFamily: fonts.heading, fontSize: 40, fontWeight: 700, lineHeight: 1.15 }}>
              {rewards.isLoading ? (
                <Shimmer onDark w={140} h={40} r={10} style={{ margin: '6px 0 2px' }} />
              ) : (
                formatINR(rewards.data?.balance ?? user.rewardsBalance)
              )}
            </div>
            <div style={{ fontSize: 13, opacity: 0.85, marginTop: 6 }}>Comes off your next booking by itself.</div>
          </Box>
        </GridItem>
        <GridItem size={{ xs: 12, sm: 7 }}>
          <Card tint className="fu d2" sx={{ p: 2.75, height: '100%' }}>
            <h2 style={cardTitle(20)}>Refer a friend, both get {referralAmount()}</h2>
            <p style={{ margin: '4px 0 14px', fontSize: 14, color: colors.textMuted }}>
              Your friend types your code on their first booking and gets {referralAmount()} off; you get {referralAmount()} once it’s delivered.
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
                border: `1.5px dashed ${brand.magenta}`,
                background: colors.white,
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
          </Box>
        </GridItem>
        <GridItem size={{ xs: 12, md: 6 }}>
          <Panel title="Reward history" className="fu d4">
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {rewards.isLoading && (
                <li>
                  <LoadingRegion label="Loading reward history">
                    {[0, 1, 2].map(i => (
                      <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: { xs: 2, sm: 2.75 }, py: 1.75, borderBottom: `1px solid ${brand.divider}` }}>
                        <Shimmer w={38} h={38} r={12} />
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                          <Shimmer w="55%" h={13} />
                          <Shimmer w="30%" h={11} />
                        </div>
                        <Shimmer w={56} h={16} />
                      </Box>
                    ))}
                  </LoadingRegion>
                </li>
              )}
              {!history.length && !rewards.isLoading && (
                <li style={{ padding: '18px 22px', fontSize: 14, color: colors.textMuted }}>Nothing yet — rate a delivered order or refer a friend.</li>
              )}
              {history.map(r => (
                <Box
                  component="li"
                  key={r.id}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: { xs: 2, sm: 2.75 }, py: 1.75, borderBottom: `1px solid ${brand.divider}` }}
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
                    <b style={{ fontSize: 14.5 }}>{rewardTitle(r)}</b>
                    <div style={{ fontSize: 13, color: colors.textMuted }}>{rewardDate(r.createdAt)}</div>
                  </div>
                  <b style={{ color: r.amount < 0 ? colors.textMuted : colors.success, whiteSpace: 'nowrap' }}>
                    {r.amount < 0 ? `−${formatINR(-r.amount)}` : `+${formatINR(r.amount)}`}
                  </b>
                </Box>
              ))}
            </ul>
          </Panel>
        </GridItem>
      </GridContainer>
    </Box>
  );
}
