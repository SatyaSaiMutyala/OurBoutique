import { useMediaQuery } from '@mui/material';
import { useSnackbar } from '../../../../components/feedback';
import { LoadingRegion, Shimmer } from '../../../../components/feedback/skeleton/Shimmer';
import { useAuth } from '../../../../store';
import { paths } from '../../../../constants/routes';
import { referralAmount, referralShareText, wonMessage } from '../../../../data/rewards';
import { failureMessage } from '../../../../services/api/baseQuery';
import { useGetRewardsQuery, useScratchCardMutation } from '../../../../services/api/api';
import { formatINR } from '../../../../utils/format';
import { AppHeader, AppScreen, AppText } from '../../../components';
import { app } from '../../../theme';
import { AppSection } from './AppSection';
import { ReferralBanner } from './ReferralBanner';
import { ScratchCard } from './ScratchCard';
import { StatCard } from './StatCard';
import { fadeInUp } from './tokens';

/** /account/rewards: stat tiles · scratch cards · referral strip. */
export function RewardsTab() {
  const { user } = useAuth();
  const { showSuccess, showInfo, showError } = useSnackbar();
  const rewards = useGetRewardsQuery();
  const [scratchCard] = useScratchCardMutation();
  const cards = rewards.data?.cards ?? [];
  const isTablet = useMediaQuery('(min-width:600px)', { noSsr: true });
  const columns = isTablet ? 3 : 2;

  const totalWon = rewards.data?.totalWon ?? 0;
  const toScratch = cards.filter(c => !c.scratched).length;
  const code = user.referralCode;

  const reveal = async (id: string) => {
    try {
      const next = await scratchCard({ id }).unwrap();
      showSuccess(wonMessage(next.cards.find(c => c.id === id)?.amount ?? 0));
    } catch (e) {
      showError(failureMessage(e));
    }
  };

  const share = async () => {
    const shared = () => showInfo(`Referral code ${code} shared`);
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: 'My Style Boutique', text: referralShareText(code) });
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
        <StatCard value={formatINR(totalWon)} label="Total won" loading={rewards.isLoading} />
        <StatCard value={String(toScratch)} label="To scratch" tint={app.brand.pinkCard} loading={rewards.isLoading} />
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
                value={formatINR(card.amount)}
                label="Off next booking"
                revealed={card.scratched}
                orderId={card.orderId}
                onReveal={() => void reveal(card.id)}
              />
            </li>
          ))}
        </ul>
        {rewards.isLoading && (
          <LoadingRegion
            label="Loading scratch cards"
            style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 12 }}
          >
            {Array.from({ length: columns }, (_, i) => (
              <Shimmer key={i} h={150} r={16} />
            ))}
          </LoadingRegion>
        )}
        {!cards.length && !rewards.isLoading && (
          <AppText size={13} color={app.brand.textMuted} style={{ padding: `0 ${app.brand.gutter}px` }}>
            Rate a delivered order to get a scratch card.
          </AppText>
        )}
      </AppSection>
      <div className={fadeInUp(3)} style={{ margin: `20px ${app.brand.gutter}px 0` }}>
        <ReferralBanner
          title={`Refer a friend, get ${referralAmount()}`}
          subtitle={`They get ${referralAmount()} off too`}
          icon="send"
          actionLabel="Share"
          onClick={share}
        />
      </div>
    </AppScreen>
  );
}
