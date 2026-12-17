import { SectionTitle } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { testimonials, type Testimonial } from '../../../data/home';
import { brand, colors, fonts } from '../../../theme/tokens';

function TestimonialCard({ t, delay }: { t: Testimonial; delay: number }) {
  return (
    <figure
      className={`card-h fu d${delay}`}
      style={{
        margin: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        padding: '24px 24px 22px',
        boxSizing: 'border-box',
        borderRadius: 20,
        background: brand.lavenderCard,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
      }}
    >
      <span aria-hidden style={{ display: 'flex', gap: 2 }}>
        {[0, 1, 2, 3, 4].map(i => (
          <Icon key={i} name="star" size={17} color={brand.star} fill={brand.star} strokeWidth={1.2} />
        ))}
      </span>
      <blockquote style={{ margin: 0, fontFamily: fonts.heading, fontStyle: 'italic', fontSize: 17, lineHeight: 1.6, color: colors.text }}>
        “{t.quote}”
      </blockquote>
      <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto' }}>
        <img src={t.avatar} alt="" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${brand.navPill}` }} />
        <div>
          <b style={{ fontSize: 15.5, color: brand.heading }}>{t.name}</b>
          <div style={{ fontSize: 13, color: colors.textMuted }}>{t.meta}</div>
        </div>
      </figcaption>
    </figure>
  );
}

/** "Loved by women across Hyderabad" — three review cards. */
export function Testimonials() {
  return (
    <section id="stories" aria-labelledby="home-stories" style={{ marginTop: 64, scrollMarginTop: 96 }}>
      <SectionTitle id="home-stories" subtitle="Real fits, real stories from our customers.">
        Loved Across Hyderabad
      </SectionTitle>
      <GridContainer spacing={2.5}>
        {testimonials.map((t, i) => (
          <GridItem key={t.name} size={{ xs: 12, md: 4 }}>
            <TestimonialCard t={t} delay={i + 1} />
          </GridItem>
        ))}
      </GridContainer>
    </section>
  );
}
