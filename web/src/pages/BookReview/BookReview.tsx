import { Box } from '@mui/material';
import { Navigate } from 'react-router-dom';
import { Button } from '../../components/common';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { BookingStepper } from '../../features/booking/components/BookingStepper';
import { BookingSummaryCard } from '../../features/booking/components/BookingSummaryCard';
import { ConfirmLabel } from '../../features/booking/components/ConfirmLabel';
import { CouponCard } from '../../features/booking/components/CouponCard';
import { MobileCtaBar } from '../../features/booking/components/MobileCtaBar';
import { PaymentStepsCard } from '../../features/booking/components/PaymentStepsCard';
import { ReviewBookingCard } from '../../features/booking/components/ReviewBookingCard';
import { ReviewHeaderCard } from '../../features/booking/components/ReviewHeaderCard';
import { SupportChatCard } from '../../features/booking/components/SupportChatCard';
import { BOOKING_COLUMNS_SPACING, BOOKING_PAGE_PB, STICKY_SUMMARY_SX } from '../../features/booking/utils/layout';
import { useConfirmBooking } from '../../features/booking/utils/useConfirmBooking';
import { useEmptyCartGuard } from '../../features/booking/utils/useEmptyCartGuard';
import { BOOKING_STEPS } from '../../data/booking';
import { useBooking } from '../../store';

/** Review & confirm (adapted from design 06 "Checkout"). Booking is free — nothing is paid here. */
export function BookReview() {
  const { summary } = useBooking();
  const empty = useEmptyCartGuard();
  const { confirming, confirm } = useConfirmBooking();

  if (empty) return <Navigate to={paths.boutiqueServices(summary.boutique.id)} replace />;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: paths.home }, { label: 'Book', to: paths.book }, { label: 'Review' }]} />
      <section className="wrap" style={{ paddingTop: 18 }}>
        <BookingStepper active={BOOKING_STEPS.length - 1} />
      </section>

      <Box component="section" className="wrap" sx={{ pt: 3, pb: BOOKING_PAGE_PB }}>
        <GridContainer spacing={BOOKING_COLUMNS_SPACING}>
          <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <ReviewHeaderCard />
            <ReviewBookingCard confirming={confirming} onConfirm={confirm} />
            <CouponCard />
            <PaymentStepsCard />
            <SupportChatCard />
          </GridItem>
          <GridItem size={{ xs: 12, md: 5, lg: 4 }}>
            <Box sx={STICKY_SUMMARY_SX}>
              <BookingSummaryCard
                cta={
                  <Button size="xl" shine={!confirming} endIcon={confirming ? undefined : 'chevronRight'} onClick={confirm} fullWidth>
                    <ConfirmLabel confirming={confirming} />
                  </Button>
                }
                footnote="Free booking · tailor measures you at home"
              />
            </Box>
          </GridItem>
        </GridContainer>
      </Box>

      <MobileCtaBar>
        <Button size="sm" shine={!confirming} onClick={confirm} fullWidth>
          <ConfirmLabel confirming={confirming} />
        </Button>
      </MobileCtaBar>
    </>
  );
}
