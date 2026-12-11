import { Icon } from '../../../../components/common';
import { BRIDAL_FITTING_PATH, FESTIVE_WEEK_ENDS_AT, LOOKBOOK_ID, festiveHeroImages } from '../../../../data/campaign';
import { AppButton, AppText } from '../../../components';
import { app } from '../../../theme';
import { Countdown } from './Countdown';

const GOLD = '#FFD15C';
const GOLD_INK = '#3A2400';
const img = { width: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' } as const;

/** Campaign hero at phone size: gold pill · serif title · copy · live countdown · CTAs · 3-photo collage. */
export function FestiveHeroCard() {
  const scrollToLookbook = () => document.getElementById(LOOKBOOK_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <section
      aria-label="Festive Week"
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(120deg,#3C0721 0%,#7A0A4E 55%,#A3196A 100%)',
        padding: '20px 16px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <span
        aria-hidden
        className="ring"
        style={{
          position: 'absolute',
          right: -40,
          top: 40,
          width: 200,
          height: 200,
          borderRadius: '50%',
          border: '2px solid rgba(255,209,92,0.35)',
          pointerEvents: 'none',
        }}
      />
      <span
        className="fade"
        style={{
          position: 'relative',
          alignSelf: 'flex-start',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 9px',
          borderRadius: 20,
          background: GOLD,
        }}
      >
        <Icon name="gift" size={13} color={GOLD_INK} strokeWidth={2.2} />
        <AppText as="span" size={11.5} weight="bold" color={GOLD_INK} letterSpacing={0.3}>
          FESTIVE WEEK · 1–14 DEC
        </AppText>
      </span>
      <AppText as="h2" family="serif" size={30} weight="semibold" color="white" lineHeight={34} className="fu" style={{ position: 'relative' }}>
        The Bridal &amp;
        <br />
        <span style={{ fontStyle: 'italic', color: '#FFD7E8' }}>Festive Edit</span>
      </AppText>
      <AppText size={14.5} color="white" lineHeight={21} className="fu d1" style={{ opacity: 0.9, position: 'relative' }}>
        Maggam blouses, lehenga cholis and designer gowns from 120+ boutiques — measured at home, stitched for your big day.
      </AppText>
      <Countdown end={FESTIVE_WEEK_ENDS_AT} />
      <div className="fu d3" style={{ display: 'flex', gap: 10, position: 'relative' }}>
        <AppButton to={BRIDAL_FITTING_PATH} variant="white" size="md" iconRight="chevronRight" style={{ flex: 1.3 }}>
          Book bridal fitting
        </AppButton>
        <AppButton
          variant="ghost"
          size="md"
          onClick={scrollToLookbook}
          style={{ flex: 1, color: app.colors.white, border: '1.5px solid rgba(255,255,255,0.5)' }}
        >
          View lookbook
        </AppButton>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6, position: 'relative' }}>
        <img
          className="fu d1"
          src={festiveHeroImages.main.src}
          alt={festiveHeroImages.main.alt}
          style={{ ...img, height: 230, borderRadius: '120px 120px 16px 16px', border: '4px solid rgba(255,255,255,0.2)', boxSizing: 'border-box' }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 24 }}>
          <img className="fu d2" src={festiveHeroImages.top.src} alt={festiveHeroImages.top.alt} style={{ ...img, height: 116, borderRadius: 16 }} />
          <img className="fu d3" src={festiveHeroImages.bottom.src} alt={festiveHeroImages.bottom.alt} style={{ ...img, height: 80, borderRadius: 16 }} />
        </div>
      </div>
    </section>
  );
}
