import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { Box } from '@mui/material';
import { Button, Card, Icon, type IconName } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { findBoutique } from '../../data/boutiques';
import { BoutiqueGallery } from '../../features/boutiques/components/BoutiqueGallery';
import { BoutiqueReviews } from '../../features/boutiques/components/BoutiqueReviews';
import { BoutiqueStats } from '../../features/boutiques/components/BoutiqueStats';
import { ServiceRow } from '../../features/boutiques/components/ServiceRow';
import { YourOrderBar, YourOrderCard } from '../../features/boutiques/components/YourOrder';
import { useBooking } from '../../store';
import { colors, fonts } from '../../theme/tokens';
import type { Boutique } from '../../types/models';
import { formatINR } from '../../utils/format';

const COUPON = 'FIRST100';

/** Header pill (12.5px / 14px icon — larger than the shared Tag). */
function HeaderTag({ icon, bg, fg, children }: { icon: IconName; bg: string; fg: string; children: ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 9px',
        borderRadius: 20,
        background: bg,
        color: fg,
        fontSize: 12.5,
        fontWeight: 700,
        whiteSpace: 'nowrap',
      }}
    >
      <Icon name={icon} size={14} color={fg} strokeWidth={2.2} />
      {children}
    </span>
  );
}

/** Design "04 · Boutique & services": photos (9:16 explore grid) · owner header · stats · FIRST100 · services · reviews · "Your order". */
export function BoutiqueDetail() {
  const { boutiqueId } = useParams();
  const boutique = findBoutique(boutiqueId);
  return boutique ? <BoutiqueView key={boutique.id} boutique={boutique} /> : <BoutiqueNotFound />;
}

function BoutiqueNotFound() {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: paths.home }, { label: 'Boutiques', to: paths.boutiques }, { label: 'Not found' }]} />
      <section className="wrap" style={{ paddingTop: 28, paddingBottom: 80 }}>
        <Card className="fu" sx={{ p: { xs: '32px 20px', md: '56px 32px' }, textAlign: 'center' }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              mx: 'auto',
              borderRadius: '50%',
              background: colors.tintPink,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="store" size={28} color={colors.primary} />
          </Box>
          <Box component="h1" sx={{ m: '16px 0 6px', fontFamily: fonts.heading, fontSize: { xs: 26, md: 32 }, fontWeight: 600 }}>
            Boutique not found
          </Box>
          <Box component="p" sx={{ m: '0 0 22px', fontSize: 15, color: colors.textMuted }}>
            This boutique may have moved or the link is incorrect. Pick one from the boutiques near you.
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button to={paths.boutiques} size="md" endIcon="chevronRight">
              Browse boutiques
            </Button>
          </Box>
        </Card>
      </section>
    </>
  );
}

function BoutiqueView({ boutique: b }: { boutique: Boutique }) {
  const { draft, summary, selectBoutique, setQty, patch } = useBooking();
  const { showError, showSuccess } = useSnackbar();

  useEffect(() => {
    selectBoutique(b.id);
  }, [b.id, selectBoutique]);

  const count = summary.itemCount;
  const countLabel = `${count} ${count === 1 ? 'item' : 'items'} selected`;
  const total = formatINR(summary.quote.stitching);
  const visitLabel = b.homeVisitToday ? 'Home visit today from 4:00 PM' : 'Next home visit tomorrow from 10:00 AM';
  const couponSaved = draft.couponCode === COUPON;

  const onContinue = (e: MouseEvent<HTMLElement>) => {
    if (count === 0) {
      e.preventDefault();
      showError('Add at least one item to continue');
    }
  };

  const saveCoupon = () => {
    patch({ couponCode: COUPON });
    showSuccess(`${COUPON} saved — ₹100 off at checkout`);
  };

  return (
    <>
      <Breadcrumbs
        items={[{ label: 'Home', to: paths.home }, { label: 'Boutiques', to: paths.boutiques }, { label: b.name }]}
      />

      <section className="wrap" style={{ paddingTop: 18 }}>
        <BoutiqueGallery photos={b.gallery} name={b.name} />
      </section>

      <Box component="section" className="wrap" sx={{ pt: { xs: 3, md: 3.5 }, pb: { xs: 4, md: 10 } }}>
        <GridContainer spacing={{ xs: 3, md: 3.75 }}>
          <GridItem size={{ xs: 12, md: 8 }} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Owner + name + badges */}
            <Box className="fu" sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 2, sm: '18px' }, alignItems: 'center' }}>
              <Box
                component="img"
                src={b.ownerAvatar}
                alt={`${b.owner}, owner`}
                sx={{
                  width: { xs: 60, sm: 72 },
                  height: { xs: 60, sm: 72 },
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: `3px solid ${colors.tintPink}`,
                }}
              />
              <Box sx={{ flex: { xs: '1 1 0', sm: '1 1 300px' }, minWidth: 0 }}>
                <Box component="h1" sx={{ m: 0, fontFamily: fonts.heading, fontSize: { xs: 26, sm: 32, md: 36 }, fontWeight: 600 }}>
                  {b.name}
                </Box>
                <Box sx={{ fontSize: { xs: 14, sm: 15 }, color: colors.textMuted }}>
                  by {b.owner} · {b.address} · since {b.since}
                </Box>
              </Box>
              <div style={{ display: 'flex', gap: 8 }}>
                <HeaderTag icon="shieldCheck" bg={colors.successTint} fg={colors.success}>
                  Verified
                </HeaderTag>
                {b.fastrack && (
                  <HeaderTag icon="zap" bg="#ECE6FA" fg={colors.violet}>
                    Fastrack
                  </HeaderTag>
                )}
              </div>
            </Box>

            <BoutiqueStats boutique={b} />

            {/* FIRST100 — tap to save the coupon for checkout */}
            <Box
              component="button"
              type="button"
              onClick={saveCoupon}
              aria-label={couponSaved ? `${COUPON} saved` : `Save coupon ${COUPON}: ₹100 off your first order`}
              className="fu d2"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                p: '14px 18px',
                border: 'none',
                borderRadius: '14px',
                background: colors.successTint,
                color: '#1D5E37',
                fontWeight: 600,
                fontSize: { xs: 14.5, sm: 16 },
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <Icon name="tag" size={20} color={colors.success} />
              <span style={{ flex: 1 }}>{COUPON} — ₹100 off your first order with this boutique</span>
              {couponSaved && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700, color: colors.success }}>
                  <Icon name="check" size={16} color={colors.success} strokeWidth={2.4} />
                  Saved
                </span>
              )}
            </Box>

            {/* Services & prices */}
            <Box
              component="section"
              aria-labelledby="services-title"
              className="fu d3"
              sx={{ background: colors.white, border: `1px solid ${colors.border}`, borderRadius: '20px', overflow: 'hidden' }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px 12px',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: { xs: '16px 14px', sm: '18px 22px' },
                  borderBottom: `1px solid ${colors.border}`,
                }}
              >
                <Box component="h2" id="services-title" sx={{ m: 0, fontSize: 20, fontWeight: 700 }}>
                  Services &amp; prices
                </Box>
                <span style={{ fontSize: 13, color: colors.textMuted }}>Final price confirmed at home visit</span>
              </Box>
              {b.services.map(s => (
                <ServiceRow key={s.id} service={s} qty={draft.quantities[s.id] ?? 0} onChange={q => setQty(s.id, q)} />
              ))}
            </Box>

            <BoutiqueReviews reviews={b.reviews} />
          </GridItem>

          <GridItem size={{ md: 4 }} sx={{ display: { xs: 'none', md: 'block' } }}>
            <YourOrderCard countLabel={countLabel} total={total} visitLabel={visitLabel} onContinue={onContinue} />
          </GridItem>
        </GridContainer>
      </Box>

      <YourOrderBar countLabel={countLabel} total={total} onContinue={onContinue} />
    </>
  );
}
