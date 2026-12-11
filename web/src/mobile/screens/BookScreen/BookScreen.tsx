import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { useEmptyCartGuard } from '../../../features/booking/utils/useEmptyCartGuard';
import { useBooking } from '../../../store';
import { DesignStep } from './components/DesignStep';
import { MeasurementsStep } from './components/MeasurementsStep';
import { bookStepPath, DEFAULT_SLEEVE, parseStep } from './components/steps';
import { VisitStep } from './components/VisitStep';

/**
 * `/book` on phones — the app's 3-step booking: Measurements → Choose design → Schedule visit.
 * The step lives in `?step=` so browser back moves between steps. Booking is free: the last step
 * creates the request directly (like the app) and opens the confirmation.
 */
export function BookScreen() {
  const [params] = useSearchParams();
  const step = parseStep(params.get('step'));
  const navigate = useNavigate();
  const { summary, confirmBooking } = useBooking();
  const empty = useEmptyCartGuard();
  /** Sleeve style is not part of the shared booking draft yet — kept for the session of this flow. */
  const [sleeve, setSleeve] = useState(DEFAULT_SLEEVE);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [step]);

  if (empty) return <Navigate to={paths.boutique(summary.boutique.id)} replace />;

  switch (step) {
    case 'design':
      return (
        <DesignStep
          backTo={bookStepPath('measurements')}
          onNext={() => navigate(bookStepPath('visit'))}
          sleeve={sleeve}
          onSleeveChange={setSleeve}
        />
      );
    case 'visit':
      return (
        <VisitStep
          backTo={bookStepPath('design')}
          onConfirm={() => {
            const order = confirmBooking();
            navigate(paths.orderConfirmed(order.id), { replace: true });
          }}
        />
      );
    default:
      return (
        <MeasurementsStep
          backTo={paths.boutique(summary.boutique.id)}
          onNext={() => navigate(bookStepPath('design'))}
        />
      );
  }
}
