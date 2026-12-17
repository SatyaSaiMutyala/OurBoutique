import { Share, View } from 'react-native';
import { ReferralBanner, ScratchCard, StatCard } from '../../components/account';
import { FadeInUp } from '../../components/animations';
import { Section } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { currentUser } from '../../data';
import { referralOffer } from '../../data/rewards';
import { useAccount } from '../../store';
import type { MainTabScreenProps } from '../../navigation/types';
import { createStyles } from '../../theme';
import { formatINR } from '../../utils/format';

const CARD_COLUMNS = { phone: 2, tablet: 3, largeTablet: 4 };

export default function RewardsScreen(_props: MainTabScreenProps<'Rewards'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { scratchCards: cards, revealScratchCard } = useAccount();

  const totalWon = cards.reduce((sum, c) => (c.revealed ? sum + c.amount : sum), 0);
  const toScratch = cards.filter(c => !c.revealed).length;

  const reveal = (id: string) => {
    const card = revealScratchCard(id);
    if (card) {
      showSnackbar({ message: `You won ${card.value} ${card.label.toLowerCase()}! Added to your rewards`, type: 'success' });
    }
  };

  const header = (
    <GradientHeader title="Rewards" showBack={false}>
      <FadeInUp style={styles.stats}>
        <StatCard value={formatINR(totalWon)} label="Total won" />
        <StatCard value={String(toScratch)} label="To scratch" />
        <StatCard value={currentUser.referralCode} label="Refer code" />
      </FadeInUp>
    </GradientHeader>
  );

  return (
    <Screen header={header}>
      <Section title="Scratch cards" first>
        <ResponsiveGrid columns={CARD_COLUMNS} gap={12}>
          {cards.map((card, i) => (
            <FadeInUp key={card.id} index={i + 2}>
              <ScratchCard
                value={card.value}
                label={card.label}
                revealed={card.revealed}
                orderId={card.orderId}
                onReveal={() => reveal(card.id)}
              />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      </Section>
      <View style={styles.gap}>
        <FadeInUp index={1}>
          <ReferralBanner
            title={referralOffer.title}
            subtitle={referralOffer.subtitle}
            icon={referralOffer.icon}
            actionLabel={referralOffer.actionLabel}
            onPress={() =>
              Share.share({
                message: `Get ₹100 off your first stitching order on My Style Boutique — use my code ${currentUser.referralCode}`,
              }).catch(() => showSnackbar({ message: 'Could not open share sheet', type: 'error' }))
            }
          />
        </FadeInUp>
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  stats: { flexDirection: 'row', gap: s(10), paddingHorizontal: s(16), paddingBottom: s(18) },
  gap: { marginTop: s(8) },
}));
