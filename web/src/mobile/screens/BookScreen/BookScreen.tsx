import { useEffect } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { useEmptyCartGuard } from '../../../features/booking/utils/useEmptyCartGuard';
import { useBooking } from '../../../store';
import { DesignStep } from './components/DesignStep';
import { bookStepPath, parseStep } from './components/steps';
import { VisitStep } from './components/VisitStep';

/**
 * `/book` on phones — the app's 2-step booking: Choose design → Schedule visit (no measurements:
 * the tailor takes them at the home visit).
 * The step lives in `?step=` so browser back moves between steps. The visit step leads to
 * `/book/review` (items, design, coupon, estimate) where the free booking request is confirmed.
 */
export function BookScreen() {
  const [params] = useSearchParams();
  const step = parseStep(params.get('step'));
  const navigate = useNavigate();
  const { summary } = useBooking();
  const empty = useEmptyCartGuard();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [step]);

  if (empty) return <Navigate to={paths.boutiqueServices(summary.boutique.id)} replace />;

  if (step === 'visit') {
    return (
      <VisitStep
        backTo={bookStepPath('design')}
        onNext={() => navigate(paths.bookReview)}
      />
    );
  }
  return (
    <DesignStep
      backTo={paths.boutique(summary.boutique.id)}
      onNext={() => navigate(bookStepPath('visit'))}
    />
  );
}
