import { Icon } from '../../../../components/common';
import { bridalSteps } from '../../../../data/campaign';
import { TagChip } from '../../../components/brand';
import { app } from '../../../theme';

/** "Bridal journey" — the 5 steps as soft pink cards with a plum step number. */
export function BridalJourney() {
  return (
    <section aria-labelledby="festive-journey" className="fu d1">
      <TagChip>Bridal journey</TagChip>
      <h2
        id="festive-journey"
        style={{ margin: '8px 0 2px', fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 22, letterSpacing: -0.2, color: app.brand.heading }}
      >
        Your outfit, planned to the day
      </h2>
      <p style={{ margin: '0 0 12px', fontFamily: app.fonts.sans, fontSize: 13.5, color: app.brand.textMuted }}>
        An extra trial fitting is included in every bridal booking.
      </p>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {bridalSteps.map((s, i) => (
          <li
            key={s.title}
            className={`fu d${i + 1}`}
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
              padding: 14,
              borderRadius: 14,
              background: i % 2 ? app.brand.lavenderCard : app.brand.pinkCard,
              border: `1px solid ${app.brand.cardBorder}`,
              boxShadow: app.brand.cardShadow,
            }}
          >
            <span
              style={{
                width: 40,
                height: 40,
                flex: '0 0 40px',
                borderRadius: 20,
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={s.icon} size={20} color={app.brand.plum} strokeWidth={1.8} />
            </span>
            <span style={{ flex: 1, minWidth: 0, fontFamily: app.fonts.sans }}>
              <span style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: 0.6, color: app.brand.magenta }}>STEP {i + 1}</span>
              <h3 style={{ margin: '1px 0 2px', fontSize: 15, fontWeight: 600, color: app.brand.text }}>{s.title}</h3>
              <span style={{ display: 'block', fontSize: 13, lineHeight: 1.45, color: app.brand.textMuted }}>{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
