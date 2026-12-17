import { Icon } from '../../../../components/common';
import { BRIDAL_FITTING_PATH, FESTIVE_WEEK_ENDS_AT, LOOKBOOK_ID, festiveHeroImages } from '../../../../data/campaign';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { Countdown } from './Countdown';

const img = { width: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' } as const;

/** Campaign hero in the redesign: pink card · tag · serif title · copy · live countdown · pill CTAs · photo collage. */
export function FestiveHeroCard() {
  const scrollToLookbook = () => document.getElementById(LOOKBOOK_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <section
      aria-label="Festive Week"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 16,
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
        padding: '16px 16px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <span
        className="fade"
        style={{
          alignSelf: 'flex-start',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          height: 24,
          padding: '0 10px',
          borderRadius: 999,
          background: '#fff',
          color: app.brand.tagText,
          fontFamily: app.fonts.sans,
          fontSize: 11.5,
          fontWeight: 700,
          letterSpacing: 0.3,
        }}
      >
        <Icon name="gift" size={13} color={app.brand.magenta} strokeWidth={2.2} />
        FESTIVE WEEK · 1–14 DEC
      </span>
      <h2 className="fu" style={{ margin: 0, fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 28, lineHeight: 1.15, color: app.brand.heading }}>
        The Bridal &amp;
        <br />
        <span style={{ fontStyle: 'italic', color: app.brand.magenta }}>Festive Edit</span>
      </h2>
      <p className="fu d1" style={{ margin: 0, fontFamily: app.fonts.sans, fontSize: 14, lineHeight: 1.5, color: app.brand.text }}>
        Maggam blouses, lehenga cholis and designer gowns from 120+ boutiques — measured at home, stitched for your big day.
      </p>
      <Countdown end={FESTIVE_WEEK_ENDS_AT} />
      <div className="fu d3" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <PillButton to={BRIDAL_FITTING_PATH} size="md" style={{ flex: '1.3 1 auto' }}>
          Book bridal fitting
        </PillButton>
        <PillButton variant="outline" size="md" icon={null} onClick={scrollToLookbook} style={{ flex: '1 1 auto' }}>
          View lookbook
        </PillButton>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
        <img
          className="fu d1"
          src={festiveHeroImages.main.src}
          alt={festiveHeroImages.main.alt}
          style={{ ...img, height: 230, borderRadius: '120px 120px 16px 16px', border: '4px solid #fff', boxSizing: 'border-box' }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 24 }}>
          <img className="fu d2" src={festiveHeroImages.top.src} alt={festiveHeroImages.top.alt} style={{ ...img, height: 116, borderRadius: 16 }} />
          <img className="fu d3" src={festiveHeroImages.bottom.src} alt={festiveHeroImages.bottom.alt} style={{ ...img, height: 80, borderRadius: 16 }} />
        </div>
      </div>
    </section>
  );
}
