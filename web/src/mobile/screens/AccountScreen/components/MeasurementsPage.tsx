import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { measurementRows, measurementSummary } from '../../../../contract';
import { MEASURED_AT_VISIT_NOTE } from '../../../../data/booking';
import { personAvatar, takenAtVisit } from '../../../../features/account/components/accountUtils';
import { PersonAvatar } from '../../../../features/account/components/PersonAvatar';
import { useAuth, useProfileMeasurements } from '../../../../store';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { AppSection } from './AppSection';
import { SectionScreen } from './SectionScreen';
import { serifTitle } from './tokens';

/** /account/measurements — every person the tailors measured at home visits, all values, read-only. */
export function MeasurementsPage() {
  const { user } = useAuth();
  const people = useProfileMeasurements();

  return (
    <SectionScreen
      title="My measurements"
      subtitle={people.length ? `${people.length} ${people.length === 1 ? 'person' : 'people'} · taken by your tailor` : 'Taken at your home visit'}
    >
      {people.length === 0 && (
        <AppSection first animateIndex={1}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Icon name="ruler" size={20} color={app.brand.plum} />
            <AppText size={14}>
              <b>No measurements yet.</b> {MEASURED_AT_VISIT_NOTE} — they appear here after your first visit.
            </AppText>
          </div>
        </AppSection>
      )}
      {people.map((p, i) => (
        <AppSection key={p.person} first={i === 0} animateIndex={i + 1}>
          <section aria-label={`${p.person}'s measurements`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <PersonAvatar name={p.person} src={personAvatar(p.person, user)} size={50} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ ...serifTitle(18), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.person}</h2>
                <AppText size={12.5} color="textMuted" lines={1}>
                  {measurementSummary(p.values)}
                </AppText>
              </div>
            </div>
            <dl style={{ margin: '14px 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
              {measurementRows(p.values).map(row => (
                <div
                  key={row.label}
                  style={{ padding: '8px 12px', borderRadius: 12, background: app.brand.lavenderCard, border: `1px solid ${app.brand.cardBorder}` }}
                >
                  <AppText as="dt" size={12} color="textMuted" lines={1}>
                    {row.label}
                  </AppText>
                  <AppText as="dd" size={15} weight="bold" color={app.brand.plum}>
                    {row.value}
                  </AppText>
                </div>
              ))}
            </dl>
            <AppText size={12.5} color="textMuted" style={{ marginTop: 10 }}>
              {takenAtVisit(p)} ·{' '}
              <Link to={paths.track(p.orderId)} style={{ color: app.brand.magenta, fontWeight: 700 }}>
                order #{p.orderId}
              </Link>
            </AppText>
          </section>
        </AppSection>
      ))}
      <AppSection card={false} animateIndex={people.length + 1}>
        <div
          style={{
            display: 'flex',
            gap: 8,
            alignItems: 'center',
            padding: '12px 14px',
            borderRadius: 14,
            background: app.brand.pinkCard,
            border: `1px solid ${app.brand.cardBorder}`,
          }}
        >
          <Icon name="info" size={16} color={app.brand.plum} />
          <AppText size={12.5} color="textMuted">
            Your tailor measures every person at the home visit and saves it here — nothing to enter yourself.
          </AppText>
        </div>
      </AppSection>
    </SectionScreen>
  );
}
