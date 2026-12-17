import { Icon } from '../../../../components/common';
import { measurementRows, type OrderMeasurements } from '../../../../contract';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** "Your measurements" body — who took them and when, then one lavender card per person with every value. */
export function MeasurementsSummary({ measurements }: { measurements: OrderMeasurements }) {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: -4, marginBottom: 12 }}>
        <Icon name="ruler" size={15} color={app.brand.magenta} strokeWidth={2} />
        <AppText size={13} color={app.brand.textMuted}>
          Taken by {measurements.takenBy} · {measurements.takenOn}
        </AppText>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
        {measurements.people.map(p => (
          <section
            key={p.person}
            aria-label={`${p.person}'s measurements`}
            style={{ padding: '12px 14px', borderRadius: 14, background: app.brand.lavenderCard, border: `1px solid ${app.brand.cardBorder}` }}
          >
            <AppText as="h3" family="serif" size={16} weight="bold" color={app.brand.heading}>
              {p.person}
            </AppText>
            <dl style={{ margin: '8px 0 0', display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 5, columnGap: 12 }}>
              {measurementRows(p.values).map(row => (
                <div key={row.label} style={{ display: 'contents' }}>
                  <AppText as="dt" size={13} color={app.brand.textMuted}>
                    {row.label}
                  </AppText>
                  <AppText as="dd" size={13} weight="bold" color={app.brand.plum} align="right" style={{ margin: 0 }}>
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
