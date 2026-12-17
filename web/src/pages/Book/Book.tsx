import { Box } from '@mui/material';
import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Button } from '../../components/common';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { BookingStepper } from '../../features/booking/components/BookingStepper';
import { BookingSummaryCard } from '../../features/booking/components/BookingSummaryCard';
import { DesignSection } from '../../features/booking/components/DesignSection';
import { MeasuredAtVisitNote } from '../../features/booking/components/MeasuredAtVisitNote';
import { MobileCtaBar } from '../../features/booking/components/MobileCtaBar';
import { ScheduleVisitSection } from '../../features/booking/components/ScheduleVisitSection';
import { BOOKING_COLUMNS_SPACING, BOOKING_PAGE_PB, STICKY_SUMMARY_SX } from '../../features/booking/utils/layout';
import { useEmptyCartGuard } from '../../features/booking/utils/useEmptyCartGuard';
import { useBooking } from '../../store';

/** Book — design & visit (design 05); the tailor takes measurements at the home visit. Booking is free; the CTA leads to Review & confirm. */
export function BookingFlow() {
  const { summary } = useBooking();
  const empty = useEmptyCartGuard();
  const { boutique } = summary;
  const { hash } = useLocation();

  // "Change" / "Edit" on the review page link to /book#schedule and /book#design: jump there once the page has rendered.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  if (empty) return <Navigate to={paths.boutiqueServices(boutique.id)} replace />;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: 'Home', to: paths.home },
          { label: boutique.name, to: paths.boutique(boutique.id) },
          { label: 'Book' },
        ]}
      />
      <section className="wrap" style={{ paddingTop: 18 }}>
        <BookingStepper active={1} />
      </section>

      <Box component="section" className="wrap" sx={{ pt: 3, pb: BOOKING_PAGE_PB }}>
        <GridContainer spacing={BOOKING_COLUMNS_SPACING}>
          <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <MeasuredAtVisitNote />
            <DesignSection />
            <ScheduleVisitSection />
          </GridItem>
          <GridItem size={{ xs: 12, md: 5, lg: 4 }}>
            <Box sx={STICKY_SUMMARY_SX}>
              <BookingSummaryCard
                cta={
                  <Button to={paths.bookReview} size="lg" shine endIcon="chevronRight" fullWidth>
                    Continue
                  </Button>
                }
                footnote="Free booking · tailor measures you at home"
              />
            </Box>
          </GridItem>
        </GridContainer>
      </Box>

      <MobileCtaBar>
        <Button to={paths.bookReview} size="sm" shine endIcon="chevronRight" fullWidth>
          Continue
        </Button>
      </MobileCtaBar>
    </>
  );
}
