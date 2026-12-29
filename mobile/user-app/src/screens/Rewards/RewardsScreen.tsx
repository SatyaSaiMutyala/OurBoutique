import { Share } from 'react-native';
import { ReferralBanner, ScratchCard, ScratchCardShimmer, StatCard } from '../../components/account';
import { FadeInUp } from '../../components/animations';
import { AppText, Section } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { CARD_LABEL, referralOffer, referralShareText, scratchUpTo, wonMessage } from '../../data/rewards';
import { Routes } from '../../navigation/routes';
import { useGetRewardsQuery, useScratchCardMutation } from '../../services/api/api';
import { failureMessage } from '../../services/api/baseQuery';
import { useAccount } from '../../store';
import { brand, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';

const CARD_COLUMNS = { phone: 2, tablet: 3 };
const SHIMMER_CARDS = [0, 1];

/** Rewards: stat tiles · scratch cards · referral strip. Cards and totals come from GET /me/rewards. */
export default function RewardsScreen() {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { profile, signedIn } = useAccount();
  const { data, isLoading } = useGetRewardsQuery(undefined, { skip: !signedIn });
  const [scratch] = useScratchCardMutation();
  const cards = data?.cards ?? [];
  const code = data?.referralCode ?? profile.referralCode;
  const reward = data?.referralReward;

  const toScratch = cards.filter(c => !c.scratched).length;

  const reveal = async (id: string) => {
    try {
      const after = await scratch({ id }).unwrap();
      const card = after.cards.find(c => c.id === id);
      if (card) showSnackbar({ message: wonMessage(card.amount), type: 'success' });
    } catch (e) {
      showSnackbar({ message: failureMessage(e), type: 'error' });
    }
  };

  const share = () =>
    Share.share({ message: referralShareText(code, reward) }).catch(() => showSnackbar({ message: `Your referral code is ${code}`, type: 'info' }));

  return (
    <Screen header={<AppHeader title="Rewards" subtitle="Scratch cards & referrals" />} tabBar={Routes.Account} gutter>
      <FadeInUp style={styles.stats}>
        <StatCard value={formatINR(data?.totalWon ?? 0)} label="Total won" loading={isLoading} />
        <StatCard value={String(toScratch)} label="To scratch" tint={brand.pinkCard} loading={isLoading} />
        <StatCard value={code} label="Refer code" loading={isLoading && !code} />
      </FadeInUp>
      {data && data.balance > 0 ? (
        <FadeInUp index={1}>
          <AppText size={13} color={brand.textMuted} style={styles.balance}>
            {formatINR(data.balance)} comes off your next booking.
          </AppText>
        </FadeInUp>
      ) : null}
      <Section title="Scratch cards" variant="plain" animateIndex={1}>
        {isLoading ? (
          <ResponsiveGrid columns={CARD_COLUMNS} gap={12}>
            {SHIMMER_CARDS.map(i => (
              <ScratchCardShimmer key={i} />
            ))}
          </ResponsiveGrid>
        ) : cards.length ? (
          <ResponsiveGrid columns={CARD_COLUMNS} gap={12}>
            {cards.map((card, i) => (
              <FadeInUp key={card.id} index={i + 2}>
                <ScratchCard
                  value={formatINR(card.amount)}
                  label={CARD_LABEL}
                  revealed={card.scratched}
                  orderId={card.orderId}
                  onReveal={() => reveal(card.id)}
                />
              </FadeInUp>
            ))}
          </ResponsiveGrid>
        ) : (
          <AppText size={13.5} color={brand.textMuted} align="center" style={styles.none}>
            Rate a delivered order to win a scratch card worth up to {scratchUpTo()}.
          </AppText>
        )}
      </Section>
      <FadeInUp index={3} style={styles.referral}>
        <ReferralBanner {...referralOffer(reward)} onPress={share} />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  stats: { flexDirection: 'row', gap: s(8) },
  balance: { marginTop: s(10) },
  none: { paddingVertical: s(18) },
  referral: { marginTop: s(20) },
}));
