import { useState } from 'react';
import { useMediaQuery } from '@mui/material';
import { useSnackbar } from '../../../../components/feedback';
import { useAuth } from '../../../../store';
import { paths } from '../../../../constants/routes';
import { formatINR } from '../../../../utils/format';
import { AppHeader, AppScreen } from '../../../components';
import { app } from '../../../theme';
import { referralOffer, scratchCards as initialCards } from './accountScreenData';
import { AppSection } from './AppSection';
import { ReferralBanner } from './ReferralBanner';
import { ScratchCard } from './ScratchCard';
import { StatCard } from './StatCard';
import { fadeInUp } from './tokens';

const shareText = (code: string) => `Get ₹100 off your first stitching order on My Style Boutique with my code ${code}.`;

/** /account/rewards: stat tiles · scratch cards · referral strip. */
export function RewardsTab() {
  const { user } = useAuth();
  const { showSuccess, showInfo } = useSnackbar();
  const [cards, setCards] = useState(initialCards);
  const isTablet = useMediaQuery('(min-width:600px)', { noSsr: true });
  const columns = isTablet ? 3 : 2;

  const totalWon = cards.reduce((sum, c) => (c.revealed ? sum + c.amount : sum), 0);
  const toScratch = cards.filter(c => !c.revealed).length;
  const code = user.referralCode;

  const reveal = (id: string) => {
    const card = cards.find(c => c.id === id);
    setCards(prev => prev.map(c => (c.id === id ? { ...c, revealed: true } : c)));
    if (card) showSuccess(`You won ${card.value} ${card.label.toLowerCase()}! Added to your rewards`);
  };

  const share = async () => {
    const shared = () => showInfo(`Referral code ${code} shared`);
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: 'My Style Boutique', text: shareText(code) });
        shared();
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(code);
        showSuccess(`${code} copied`);
      } else {
        shared();
      }
    } catch (e) {
      // Closing the share sheet is not an error.
      if (!(e instanceof DOMException && e.name === 'AbortError')) showInfo(`Your referral code is ${code}`);
    }
  };

  return (
    <AppScreen header={<AppHeader title="Rewards" subtitle="Scratch cards & referrals" backTo={paths.account()} />} padding="4px 0 28px">
      <div className={fadeInUp()} style={{ display: 'flex', gap: 8, padding: `0 ${app.brand.gutter}px` }}>
        <StatCard value={formatINR(totalWon)} label="Total won" />
        <StatCard value={String(toScratch)} label="To scratch" tint={app.brand.pinkCard} />
        <StatCard value={code} label="Refer code" />
      </div>
      <AppSection title="Scratch cards" card={false} animateIndex={1}>
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gap: 12,
          }}
        >
          {cards.map((card, i) => (
            <li key={card.id} className={fadeInUp(i + 2)}>
              <ScratchCard
                value={card.value}
                label={card.label}
                revealed={card.revealed}
                orderId={card.orderId}
                onReveal={() => reveal(card.id)}
              />
            </li>
          ))}
        </ul>
      </AppSection>
      <div className={fadeInUp(3)} style={{ margin: `20px ${app.brand.gutter}px 0` }}>
        <ReferralBanner
          title={referralOffer.title}
          subtitle={referralOffer.subtitle}
          icon={referralOffer.icon}
          actionLabel={referralOffer.actionLabel}
          onClick={share}
        />
      </div>
    </AppScreen>
  );
}
