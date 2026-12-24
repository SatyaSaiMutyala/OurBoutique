import { Share } from 'react-native';
import { ReferralBanner, ScratchCard, StatCard } from '../../components/account';
import { FadeInUp } from '../../components/animations';
import { Section } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { referralOffer } from '../../data/rewards';
import { currentUser } from '../../data/user';
import { Routes } from '../../navigation/routes';
import { useAccount } from '../../store';
import { brand, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';

const CARD_COLUMNS = { phone: 2, tablet: 3 };
const code = currentUser.referralCode;

/** Rewards: stat tiles · scratch cards · referral strip. */
export default function RewardsScreen() {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { scratchCards: cards, revealScratchCard } = useAccount();

  const totalWon = cards.reduce((sum, c) => (c.revealed ? sum + c.amount : sum), 0);
  const toScratch = cards.filter(c => !c.revealed).length;

  const reveal = (id: string) => {
    const card = revealScratchCard(id);
    if (card) showSnackbar({ message: `You won ${card.value} ${card.label.toLowerCase()}! Added to your rewards`, type: 'success' });
  };

  const share = () =>
    Share.share({ message: `Get ₹100 off your first stitching order on My Style Boutique with my code ${code}.` }).catch(() =>
      showSnackbar({ message: `Your referral code is ${code}`, type: 'info' }),
    );

  return (
    <Screen header={<AppHeader title="Rewards" subtitle="Scratch cards & referrals" />} tabBar={Routes.Account} gutter>
      <FadeInUp style={styles.stats}>
        <StatCard value={formatINR(totalWon)} label="Total won" />
        <StatCard value={String(toScratch)} label="To scratch" tint={brand.pinkCard} />
        <StatCard value={code} label="Refer code" />
      </FadeInUp>
      <Section title="Scratch cards" variant="plain" animateIndex={1}>
        <ResponsiveGrid columns={CARD_COLUMNS} gap={12}>
          {cards.map((card, i) => (
            <FadeInUp key={card.id} index={i + 2}>
              <ScratchCard value={card.value} label={card.label} revealed={card.revealed} orderId={card.orderId} onReveal={() => reveal(card.id)} />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      </Section>
      <FadeInUp index={3} style={styles.referral}>
        <ReferralBanner {...referralOffer} onPress={share} />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  stats: { flexDirection: 'row', gap: s(8) },
  referral: { marginTop: s(20) },
}));
