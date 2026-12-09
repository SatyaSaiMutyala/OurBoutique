import { useState } from 'react';
import { Box } from '@mui/material';
import { images } from '../../../assets/images';
import { GridContainer, GridItem } from '../../../components/layout';
import { homeFaqs, type Faq } from '../../../data/home';
import { colors } from '../../../theme/tokens';
import { SectionTitle } from './SectionTitle';

type ItemProps = { faq: Faq; index: number; open: boolean; onToggle: () => void };

function FaqItem({ faq, index, open, onToggle }: ItemProps) {
  const panelId = `home-faq-${index}`;
  return (
    <div
      style={{
        borderRadius: 18,
        background: colors.white,
        border: `1px solid ${open ? colors.borderAccent : colors.border}`,
        overflow: 'hidden',
        transition: 'border-color .25s',
      }}
    >
      <Box
        component="button"
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          p: { xs: '18px 18px', sm: '20px 22px' },
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          textAlign: 'left',
          fontSize: { xs: 16, sm: 17 },
          fontWeight: 700,
          color: colors.text,
          fontFamily: 'inherit',
        }}
      >
        {faq.q}
        <span
          aria-hidden="true"
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: colors.tintPink,
            color: colors.primary,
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
      </Box>
      {open && (
        <Box
          component="p"
          id={panelId}
          className="fade"
          sx={{ m: 0, p: { xs: '0 18px 18px 18px', sm: '0 22px 20px 22px' }, fontSize: 15.5, lineHeight: 1.65, color: colors.textBody }}
        >
          {faq.a}
        </Box>
      )}
    </div>
  );
}

/** "FAQ · Questions, answered" — accordion, first question open (one at a time). */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <Box component="section" aria-labelledby="home-faq" className="wrap" sx={{ py: { xs: 8, md: 11.25 } }}>
      <GridContainer columnSpacing={6} rowSpacing={4}>
        <GridItem size={{ xs: 12, md: 4 }}>
          <SectionTitle
            id="home-faq"
            align="left"
            eyebrow="FAQ"
            title="Questions, answered"
            subtitle="Still unsure? Our team replies on WhatsApp in under 5 minutes."
          />
          <Box
            component="img"
            className="fu d2"
            src={images.people.priyaSharma}
            alt=""
            sx={{
              display: 'block',
              mt: 3.25,
              width: '100%',
              maxWidth: 360,
              aspectRatio: '4 / 3',
              objectFit: 'cover',
              objectPosition: 'top',
              borderRadius: '24px',
            }}
          />
        </GridItem>
        <GridItem size={{ xs: 12, md: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {homeFaqs.map((f, i) => (
              <FaqItem
                key={f.q}
                faq={f}
                index={i}
                open={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
              />
            ))}
          </div>
        </GridItem>
      </GridContainer>
    </Box>
  );
}
