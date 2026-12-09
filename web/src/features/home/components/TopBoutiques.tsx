import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { boutiques } from '../../../data/boutiques';
import { HOME_BOUTIQUE_COUNT, TOTAL_BOUTIQUES_NEARBY } from '../../../data/home';
import { BoutiqueCard } from '../../boutiques/components/BoutiqueCard';
import { SectionTitle } from './SectionTitle';

/** "NEAR JUBILEE HILLS · Top-rated boutiques" — 4 · 2 · 1 across. */
export function TopBoutiques() {
  return (
    <Box
      component="section"
      aria-labelledby="home-boutiques"
      className="wrap"
      sx={{ pt: { xs: 8, md: 11.25 }, display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
        <SectionTitle id="home-boutiques" eyebrow="NEAR JUBILEE HILLS" title="Top-rated boutiques" align="left" />
        <Link to={paths.boutiques} style={{ fontWeight: 700, fontSize: 15 }}>
          See all {TOTAL_BOUTIQUES_NEARBY} boutiques →
        </Link>
      </Box>
      <GridContainer spacing={2.75}>
        {boutiques.slice(0, HOME_BOUTIQUE_COUNT).map((b, i) => (
          <GridItem key={b.id} size={{ xs: 12, sm: 6, lg: 3 }}>
            <BoutiqueCard boutique={b} delay={i + 1} />
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}
