import { useState } from 'react';
import { PillButton, SectionTitle } from '../../../components/brand';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { homeFaqs, type Faq } from '../../../data/home';
import { brand, colors } from '../../../theme/tokens';

type ItemProps = { faq: Faq; index: number; open: boolean; onToggle: () => void };

function FaqItem({ faq, index, open, onToggle }: ItemProps) {
  const panelId = `home-faq-${index}`;
  return (
    <div
      style={{
        borderRadius: 16,
        background: open ? brand.lavenderCard : '#fff',
        border: `1px solid ${open ? '#E7C9E2' : brand.cardBorder}`,
        boxShadow: brand.cardShadow,
        overflow: 'hidden',
        transition: 'border-color .25s, background .25s',
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          padding: '18px 20px',
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          textAlign: 'left',
          fontSize: 16.5,
          fontWeight: 700,
          color: brand.heading,
          fontFamily: 'inherit',
        }}
      >
        {faq.q}
        <span
          aria-hidden
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: brand.navPill,
            color: brand.plum,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            flexShrink: 0,
            transform: `rotate(${open ? 45 : 0}deg)`,
            transition: 'transform .3s',
          }}
        >
          +
        </span>
      </button>
      {open && (
        <p id={panelId} className="fade" style={{ margin: 0, padding: '0 20px 18px', fontSize: 15.5, lineHeight: 1.65, color: colors.textBody }}>
          {faq.a}
        </p>
      )}
    </div>
  );
}

/** "Questions, answered" — accordion (first open, one at a time) beside a help card. */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section id="faq" aria-labelledby="home-faq" style={{ margin: '64px 0 72px', scrollMarginTop: 96 }}>
      <GridContainer columnSpacing={5} rowSpacing={3}>
        <GridItem size={{ xs: 12, md: 4 }}>
          <SectionTitle id="home-faq" subtitle="Still unsure? Our team replies on WhatsApp in under 5 minutes.">
            Questions, Answered
          </SectionTitle>
          <div
            className="fu d2"
            style={{
              padding: '22px 22px 24px',
              borderRadius: 20,
              background: brand.heroPink,
              border: `1px solid ${brand.cardBorder}`,
              boxShadow: brand.cardShadow,
            }}
          >
            <b style={{ display: 'block', fontSize: 17, color: brand.heading }}>Need help with an order?</b>
            <p style={{ margin: '6px 0 16px', fontSize: 14.5, lineHeight: 1.55, color: colors.textBody }}>
              Track it live, pay after measurement or ask for an alteration from your account.
            </p>
            <PillButton to={paths.account('help')} size="sm" variant="outline">
              Get help
            </PillButton>
          </div>
        </GridItem>
        <GridItem size={{ xs: 12, md: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {homeFaqs.map((f, i) => (
              <FaqItem key={f.q} faq={f} index={i} open={openIndex === i} onToggle={() => setOpenIndex(openIndex === i ? -1 : i)} />
            ))}
          </div>
        </GridItem>
      </GridContainer>
    </section>
  );
}
