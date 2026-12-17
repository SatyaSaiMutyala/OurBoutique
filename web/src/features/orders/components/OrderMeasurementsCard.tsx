import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { hasMeasurements, measurementRows } from '../../../contract';
import { brand, colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { OrderCard } from './OrderCard';

/** Shown on an order before the home visit. */
export const VISIT_MEASUREMENTS_NOTE = 'Your tailor takes measurements at the home visit';

/**
 * Track order · "Your measurements" — what the tailor took at the home visit, one card per person.
 * Before the visit: a note that the tailor measures at home. Nothing for rejected / cancelled orders.
 */
export function OrderMeasurementsCard({ order }: { order: Order }) {
  const { measurements } = order;

  if (!hasMeasurements(order.status)) {
    if (order.status === 'rejected' || order.status === 'cancelled') return null;
    return (
      <OrderCard className="fu d2" padding={26}>
        <div role="note" style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 15 }}>
          <Icon name="ruler" size={22} color={brand.plum} strokeWidth={1.8} />
          <span>
            <b>{VISIT_MEASUREMENTS_NOTE}.</b> Nothing to measure yourself — they appear here once taken.
          </span>
        </div>
      </OrderCard>
    );
  }
  if (!measurements) return null;

  return (
    <OrderCard className="fu d2" title="Your measurements" gap={14}>
      <div style={{ fontSize: 14, color: colors.textMuted, marginTop: -8 }}>
        Taken by {measurements.takenBy} · {measurements.takenOn}
      </div>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fill, minmax(240px, 1fr))' }, gap: 2 }}>
        {measurements.people.map(p => (
          <Box
            component="section"
            key={p.person}
            aria-label={`${p.person}'s measurements`}
            sx={{ border: `1px solid ${brand.cardBorder}`, borderRadius: '16px', p: 2, background: colors.tintSoft, minWidth: 0 }}
          >
            <b style={{ fontSize: 16 }}>{p.person}</b>
            <Box component="dl" sx={{ m: '10px 0 0', display: 'grid', gridTemplateColumns: '1fr auto', rowGap: '6px', columnGap: 2, fontSize: 14 }}>
              {measurementRows(p.values).map(row => (
                <Box key={row.label} sx={{ display: 'contents' }}>
                  <Box component="dt" sx={{ color: colors.textBody }}>
                    {row.label}
                  </Box>
                  <Box component="dd" sx={{ m: 0, fontWeight: 700, textAlign: 'right' }}>
                    {row.value}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
      <Link to={paths.account('measurements')} style={{ fontSize: 14, fontWeight: 700, alignSelf: 'flex-start' }}>
        Saved to My measurements
      </Link>
    </OrderCard>
  );
}
