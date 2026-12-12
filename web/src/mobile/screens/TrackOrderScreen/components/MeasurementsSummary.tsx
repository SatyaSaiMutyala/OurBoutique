import { measurementRows, type OrderMeasurements } from '../../../../contract';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** "Your measurements" body — who took them and when, then one card per person with every value. */
export function MeasurementsSummary({ measurements }: { measurements: OrderMeasurements }) {
  return (
    <>
      <AppText size={13} color="textMuted" style={{ marginTop: -6, marginBottom: 12 }}>
        Taken by {measurements.takenBy} · {measurements.takenOn}
      </AppText>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
        {measurements.people.map(p => (
          <section
            key={p.person}
            aria-label={`${p.person}'s measurements`}
            style={{ padding: 12, borderRadius: 12, background: app.colors.surfaceSelected, border: `1px solid ${app.colors.border}` }}
          >
            <AppText as="h3" size={14.5} weight="bold">
              {p.person}
            </AppText>
            <dl style={{ margin: '8px 0 0', display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 4, columnGap: 12 }}>
              {measurementRows(p.values).map(row => (
                <div key={row.label} style={{ display: 'contents' }}>
                  <AppText as="dt" size={13} color="textBody">
                    {row.label}
                  </AppText>
                  <AppText as="dd" size={13} weight="bold" align="right" style={{ margin: 0 }}>
                    {row.value}
                  </AppText>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
