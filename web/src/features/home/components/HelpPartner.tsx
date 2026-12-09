import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { images } from '../../../assets/images';
import { Button } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { GridContainer, GridItem } from '../../../components/layout';
import { SUPPORT_PHONE } from '../../../data/site';
import { colors, fonts } from '../../../theme/tokens';

type BandCardProps = {
  image: string;
  imageAlt: string;
  imageBorder?: string;
  title: string;
  text: string;
  dark?: boolean;
  delay?: number;
  children: ReactNode;
};

function BandCard({ image, imageAlt, imageBorder, title, text, dark, delay, children }: BandCardProps) {
  return (
    <Box
      className={`fu${delay ? ` d${delay}` : ''} card-h`}
      sx={{
        position: 'relative',
        height: '100%',
        display: 'flex',
        gap: '22px',
        alignItems: 'center',
        p: { xs: 2.75, sm: 3.75 },
        borderRadius: '28px',
        flexWrap: 'wrap',
        overflow: 'hidden',
        ...(dark
          ? { background: 'linear-gradient(160deg,#7E1749 0%,#660C33 100%)', color: colors.white }
          : { background: colors.white, border: `1px solid ${colors.border}` }),
      }}
    >
      <img
        src={image}
        alt={imageAlt}
        style={{ width: 150, height: 170, borderRadius: 22, objectFit: 'cover', objectPosition: 'top', border: imageBorder }}
      />
      <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ margin: 0, fontFamily: fonts.heading, fontSize: 26, fontWeight: 700 }}>{title}</h3>
        <span style={{ fontSize: 15, lineHeight: 1.55, ...(dark ? { opacity: 0.9 } : { color: colors.textBody }) }}>{text}</span>
        {children}
      </div>
    </Box>
  );
}

const telHref = `tel:${SUPPORT_PHONE.replace(/\s+/g, '')}`;

/** "Need help choosing?" support card + "Are you a tailor?" partner card. */
export function HelpPartner() {
  const { show } = useSnackbar();
  return (
    <Box component="section" aria-label="Help and partners" className="wrap" sx={{ pt: { xs: 8, md: 11.25 } }}>
      <GridContainer spacing={3}>
        <GridItem size={{ xs: 12, md: 6 }}>
          <BandCard
            image={images.people.supportAgent}
            imageAlt="Customer support agent with headset"
            title="Need help choosing?"
            text="Our style experts help you pick fabric, design and the right boutique — free."
          >
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button
                shine
                endIcon="messageCircle"
                style={{ height: 46 }}
                onClick={() => show('Meera will message you on WhatsApp in a minute', 'info')}
              >
                Chat now
              </Button>
              <Button variant="outline" href={telHref} endIcon="phone" style={{ height: 46 }}>
                Call us
              </Button>
            </div>
          </BandCard>
        </GridItem>
        <GridItem size={{ xs: 12, md: 6 }}>
          <BandCard
            dark
            delay={1}
            image={images.people.lakshmiDevi}
            imageAlt="Tailor partner"
            imageBorder="4px solid rgba(255,255,255,0.25)"
            title="Are you a tailor?"
            text="Get daily orders from women near you and weekly payouts. Zero commission on your first 5 orders."
          >
            <div>
              <Button
                variant="pink"
                endIcon="chevronRight"
                style={{ height: 46 }}
                onClick={() => show('Partner sign-up opens in the partner app', 'info')}
              >
                Join as partner
              </Button>
            </div>
          </BandCard>
        </GridItem>
      </GridContainer>
    </Box>
  );
}
