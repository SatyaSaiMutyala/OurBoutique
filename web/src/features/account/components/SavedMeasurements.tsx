import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Card, Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { measurementRows, measurementSummary } from '../../../contract';
import { MEASURED_AT_VISIT_NOTE } from '../../../data/booking';
import { useAuth, type ProfileMeasurement } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { personAvatar, takenAtVisit } from './accountUtils';
import { Panel } from './Panel';
import { cardTitle, magentaLink } from './panelStyles';
import { PersonAvatar } from './PersonAvatar';

type Props = {
  /** Latest tailor-taken values per person (`useProfileMeasurements`). Read-only. */
  people: ProfileMeasurement[];
};

function EmptyMeasurements() {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, color: colors.textBody }}>
      <Icon name="ruler" size={20} color={brand.plum} />
      <span>
        <b style={{ color: colors.text }}>No measurements yet.</b> {MEASURED_AT_VISIT_NOTE} — they appear here after your
        first visit.
      </span>
    </div>
  );
}

/** Overview card: "My measurements" with one row per person, from the tailor's home visits. */
export function MeasurementsOverview({ people }: Props) {
  const { user } = useAuth();
  return (
    <Card tint className="fu d2" sx={{ p: { xs: 2.25, sm: 2.75 }, height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <h2 style={cardTitle(20)}>My measurements</h2>
        {people.length > 0 && (
          <Link to={paths.account('measurements')} style={{ ...magentaLink, fontSize: 14 }} aria-label="View all measurements">
            View
          </Link>
        )}
      </div>
      {people.length === 0 ? (
        <div style={{ marginTop: 14 }}>
          <EmptyMeasurements />
        </div>
      ) : (
        people.map(p => (
          <div key={p.person} style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 14 }}>
            <PersonAvatar name={p.person} src={personAvatar(p.person, user)} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>{p.person}</b>
              <div style={{ fontSize: 13, color: colors.textMuted }}>{measurementSummary(p.values)}</div>
            </div>
          </div>
        ))
      )}
    </Card>
  );
}

/** /account/measurements — every person the tailors measured, all values, read-only. */
export function MeasurementsSection({ people }: Props) {
  const { user } = useAuth();
  return (
    <Panel title="My measurements" className="fu d1">
      {people.length === 0 ? (
        <Box sx={{ px: { xs: 2, sm: 2.75 }, py: 3 }}>
          <EmptyMeasurements />
        </Box>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {people.map((p, i) => (
            <Box
              component="li"
              key={p.person}
              aria-label={`${p.person}'s measurements`}
              className={`fu d${Math.min(i + 1, 9)}`}
              sx={{ px: { xs: 2, sm: 2.75 }, py: 2.5, borderBottom: `1px solid ${brand.divider}` }}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <PersonAvatar name={p.person} src={personAvatar(p.person, user)} size={56} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ fontSize: 16 }}>{p.person}</b>
                  <div style={{ fontSize: 13, color: colors.textMuted }}>
                    {takenAtVisit(p)} ·{' '}
                    <Link to={paths.track(p.orderId)} style={{ fontWeight: 700, color: brand.magenta }}>
                      order #{p.orderId}
                    </Link>
                  </div>
                </div>
              </div>
              <GridContainer spacing={1} sx={{ mt: 1.75 }}>
                {measurementRows(p.values).map(row => (
                  <GridItem key={row.label} size={{ xs: 6, sm: 3 }}>
                    <Box sx={{ px: 1.5, py: 1, borderRadius: '14px', background: brand.lavenderCard, border: `1px solid ${brand.cardBorder}` }}>
                      <div style={{ fontSize: 12, color: colors.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.label}
                      </div>
                      <b style={{ fontSize: 15 }}>{row.value}</b>
                    </Box>
                  </GridItem>
                ))}
              </GridContainer>
            </Box>
          ))}
        </ul>
      )}
      <Box sx={{ px: { xs: 2, sm: 2.75 }, py: 2, display: 'flex', gap: 1, alignItems: 'center', color: colors.textMuted, fontSize: 13 }}>
        <Icon name="info" size={16} color={colors.textMuted} />
        Measurements are taken by your tailor at every home visit and saved here automatically.
      </Box>
    </Panel>
  );
}
