import { useState } from 'react';
import { useMediaQuery } from '@mui/material';
import { useSnackbar } from '../../../../components/feedback';
import { useAuth } from '../../../../store';
import { formatINR } from '../../../../utils/format';
import { AppHeader, AppScreen } from '../../../components';
import { referralOffer, scratchCards as initialCards } from './accountScreenData';
import { AppSection } from './AppSection';
import { ReferralBanner } from './ReferralBanner';
import { ScratchCard } from './ScratchCard';
import { StatCard } from './StatCard';
import { fadeInUp } from './tokens';

const shareText = (code: string) => `Get ₹100 off your first stitching order on My Style Boutique with my code ${code}.`;

/** Rewards tab root (RN screens/Rewards): stats header · scratch cards · referral strip. */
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

  const header = (
    <AppHeader title="Rewards" showBack={false} large>
      <div className={fadeInUp()} style={{ display: 'flex', gap: 10, padding: '0 16px 18px' }}>
        <StatCard value={formatINR(totalWon)} label="Total won" />
        <StatCard value={String(toScratch)} label="To scratch" />
        <StatCard value={code} label="Refer code" />
      </div>
    </AppHeader>
  );

  return (
    <AppScreen header={header} padding={0}>
      <AppSection title="Scratch cards" first>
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
      <div className={fadeInUp(1)} style={{ marginTop: 8 }}>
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
