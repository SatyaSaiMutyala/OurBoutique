import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { colors } from '../../../theme/tokens';
import type { Review } from '../../../types/models';

/** "What customers say" — review tiles with 13px filled stars (design stroke 1). */
export function BoutiqueReviews({ reviews }: { reviews: Review[] }) {
  return (
    <Box
      component="section"
      aria-labelledby="boutique-reviews-title"
      className="fu d4"
      sx={{ background: colors.white, border: `1px solid ${colors.border}`, borderRadius: '20px', p: { xs: '18px', sm: '22px' } }}
    >
      <Box component="h2" id="boutique-reviews-title" sx={{ m: 0, fontSize: 20, fontWeight: 700 }}>
        What customers say
      </Box>
      <GridContainer spacing={2} sx={{ mt: 2 }}>
        {reviews.map(r => (
          <GridItem key={r.id} size={{ xs: 12, sm: 6 }}>
            <Box sx={{ p: '16px', borderRadius: '16px', background: colors.tintMuted, height: '100%' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <img src={r.avatar} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <b style={{ fontSize: 14.5 }}>{r.name}</b>
                  <div role="img" aria-label={`${r.rating} out of 5 stars`} style={{ display: 'flex', gap: 2 }}>
                    {Array.from({ length: r.rating }, (_, i) => (
                      <Icon key={i} name="star" size={13} color={colors.star} fill={colors.star} strokeWidth={1} />
                    ))}
                  </div>
                </div>
              </div>
              <p style={{ margin: '10px 0 0 0', fontSize: 14, lineHeight: 1.55, color: colors.textBody }}>{r.text}</p>
            </Box>
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}
