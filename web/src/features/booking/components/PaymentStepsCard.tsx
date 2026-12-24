import { Card, Icon, type IconName } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { ADVANCE_PCT } from '../../../contract';
import { brand, colors } from '../../../theme/tokens';

type Step = { icon: IconName; title: string; text: string; tint: string; tone: string };

const STEPS: Step[] = [
  { icon: 'calendar', title: 'Book free', text: 'Confirm now — nothing is charged today.', tint: colors.tintPink, tone: colors.primary },
  {
    icon: 'ruler',
    title: 'Tailor measures & confirms bill',
    text: 'At the home visit the tailor measures, collects fabric and confirms the final bill.',
    tint: brand.lavenderCard,
    tone: brand.plum,
  },
  {
    icon: 'wallet',
    title: `Pay ${ADVANCE_PCT}%, then stitching starts`,
    text: `Pay ${ADVANCE_PCT}% of the final bill in the app; the rest at delivery, online or in cash.`,
    tint: colors.successTint,
    tone: colors.success,
  },
];

/** "How payment works" — free booking → bill at the visit → advance in app, rest at delivery. */
export function PaymentStepsCard() {
  return (
    <Card component="section" aria-labelledby="payment-steps-title" className="fu d2" sx={{ p: { xs: '18px 16px', sm: '18px 22px' } }}>
      <b id="payment-steps-title" style={{ fontSize: 18, display: 'block', marginBottom: 14 }}>
        How payment works
      </b>
      <GridContainer component="ol" spacing={1.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {STEPS.map((s, i) => (
          <GridItem component="li" key={s.title} size={{ xs: 12, sm: 4 }}>
            <div
              style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                padding: 14,
                borderRadius: 16,
                background: brand.chipTile,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: s.tint,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon name={s.icon} size={20} color={s.tone} strokeWidth={1.8} />
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: colors.textMuted }}>STEP {i + 1}</span>
              </span>
              <b style={{ fontSize: 15 }}>{s.title}</b>
              <span style={{ fontSize: 13, lineHeight: 1.5, color: colors.textBody }}>{s.text}</span>
            </div>
          </GridItem>
        ))}
      </GridContainer>
    </Card>
  );
}
