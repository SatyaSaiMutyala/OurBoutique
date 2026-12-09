import { Box } from '@mui/material';
import { images } from '../../../assets/images';
import { Button, Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { TRACK_DEMO_ORDER_ID, trackFeatures } from '../../../data/home';
import { colors } from '../../../theme/tokens';
import { SectionTitle } from './SectionTitle';
import { TrackPhone } from './TrackPhone';

/** "TRACK EVERY STITCH" plum band: features + Track my order · phone mock-up with tailor toast. */
export function TrackSection() {
  return (
    <Box
      component="section"
      aria-labelledby="home-track"
      sx={{
        mt: { xs: 8, md: 11.25 },
        background: 'linear-gradient(160deg,#A3196A 0%,#7A0A4E 70%,#660C33 100%)',
        color: colors.white,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: -120,
          bottom: -120,
          width: 380,
          height: 380,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
        }}
      />
      <Box className="wrap" sx={{ position: 'relative', py: { xs: 7, md: 10 } }}>
        <GridContainer columnSpacing={7} rowSpacing={6} sx={{ alignItems: 'center' }}>
          <GridItem size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <SectionTitle
                id="home-track"
                light
                align="left"
                eyebrow="TRACK EVERY STITCH"
                title="Know exactly where your outfit is"
                subtitle="Live updates on WhatsApp and web — from fabric pickup with your secure visit code to the moment it reaches your door."
              />
              <GridContainer spacing={1.75} component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {trackFeatures.map(f => (
                  <GridItem key={f.text} component="li" size={{ xs: 12, sm: 6, lg: 4 }}>
                    <div
                      style={{
                        height: '100%',
                        display: 'flex',
                        gap: 10,
                        alignItems: 'center',
                        padding: 12,
                        borderRadius: 14,
                        background: 'rgba(255,255,255,0.1)',
                      }}
                    >
                      <Icon name={f.icon} size={22} color={colors.pink400} strokeWidth={1.8} />
                      <span style={{ fontSize: 14 }}>{f.text}</span>
                    </div>
                  </GridItem>
                ))}
              </GridContainer>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Button variant="pink" to={paths.track(TRACK_DEMO_ORDER_ID)} endIcon="chevronRight" style={{ height: 52 }}>
                  Track my order
                </Button>
              </div>
            </Box>
          </GridItem>
          <GridItem size={{ xs: 12, md: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
              <TrackPhone />
              <div
                className="toast"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 40,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                  padding: '10px 14px',
                  borderRadius: 16,
                  background: colors.white,
                  color: colors.text,
                  boxShadow: '0 14px 30px rgba(0,0,0,0.25)',
                }}
              >
                <img
                  src={images.people.lakshmiDevi}
                  alt=""
                  style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <b style={{ fontSize: 13 }}>Lakshmi shared a photo</b>
                  <div style={{ fontSize: 11.5, color: colors.textMuted }}>Neck design ready for approval</div>
                </div>
              </div>
            </div>
          </GridItem>
        </GridContainer>
      </Box>
    </Box>
  );
}
