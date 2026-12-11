import { Icon } from '../../../../components/common';
import { bridalSteps } from '../../../../data/campaign';
import { AppText } from '../../../components';
import { app } from '../../../theme';

const PINK_400 = '#F9A1BA';

/** "BRIDAL JOURNEY" plum band — the 5 steps as a vertical list. */
export function BridalJourney() {
  return (
    <section
      aria-labelledby="festive-journey"
      className="fu d1"
      style={{ marginTop: 8, padding: '20px 16px', background: app.gradients.header, display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      <div>
        <AppText size={11} weight="bold" color={PINK_400} letterSpacing={1.2}>
          BRIDAL JOURNEY
        </AppText>
        <AppText as="h2" id="festive-journey" size={19} weight="bold" color="white" style={{ marginTop: 4 }}>
          Your outfit, planned to the day
        </AppText>
        <AppText size={13} color="whiteMuted" style={{ marginTop: 2 }}>
          An extra trial fitting is included in every bridal booking.
        </AppText>
      </div>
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
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.14)',
            }}
          >
            <span
              style={{
                width: 40,
                height: 40,
                flex: '0 0 40px',
                borderRadius: 12,
                background: 'rgba(249,161,186,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={s.icon} size={20} color={PINK_400} strokeWidth={1.8} />
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <AppText as="span" size={11} weight="bold" color="white" style={{ opacity: 0.7, display: 'block' }}>
                STEP {i + 1}
              </AppText>
              <AppText as="h3" size={15} weight="bold" color="white">
                {s.title}
              </AppText>
              <AppText size={13} color="white" lineHeight={19} style={{ opacity: 0.85 }}>
                {s.text}
              </AppText>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
