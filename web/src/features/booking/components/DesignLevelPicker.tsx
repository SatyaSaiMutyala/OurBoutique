import { designChargeLabel, designLevelsOfItem, rateCardOf } from '../../../contract';
import { useBooking } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

/**
 * "Design-Based Additional Charges": for each item in the booking, the design levels the admin
 * set for its service (Basic included, Medium / Heavy + the boutique's charge, Custom quoted at
 * the visit). Used by the desktop booking page and the phone "Choose Design" step.
 */
export function DesignLevelPicker({ compact = false }: { compact?: boolean }) {
  const { summary, setDesign } = useBooking();
  const card = rateCardOf(summary.boutique.id);
  const lines = summary.cart.filter(l => designLevelsOfItem(l.service.id).length > 0);
  if (!lines.length) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 14 : 18 }}>
      {lines.map(line => {
        const levels = designLevelsOfItem(line.service.id);
        const groupId = `design-${line.service.id}`;
        return (
          <div key={line.service.id}>
            <div id={groupId} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8, fontSize: compact ? 13.5 : 15 }}>
              <b style={{ color: colors.text }}>
                {line.service.name}
                {line.qty > 1 ? ` × ${line.qty}` : ''}
              </b>
              <span style={{ color: colors.textMuted }}>
                {line.unit.quoteAtVisit ? `from ${formatINR(line.unit.base)} + quote` : `${formatINR(line.unit.total)} each`}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-labelledby={groupId}
              style={{ display: 'grid', gridTemplateColumns: compact ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8 }}
            >
              {levels.map(level => {
                const selected = line.design?.id === level.id;
                const charge = designChargeLabel(card, line.service.serviceId, level);
                return (
                  <button
                    key={level.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`${line.service.name}: ${level.name}, ${charge}`}
                    onClick={() => setDesign(line.service.id, level.id)}
                    style={{
                      textAlign: 'left',
                      padding: compact ? '10px 11px' : '12px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${selected ? brand.magenta : brand.cardBorder}`,
                      background: selected ? brand.lavenderCard : colors.white,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 3,
                      font: 'inherit',
                    }}
                  >
                    <b style={{ fontSize: compact ? 13 : 14, color: colors.text }}>{level.name}</b>
                    <span style={{ fontSize: compact ? 11.5 : 12.5, color: colors.textMuted, lineHeight: 1.35 }}>{level.description}</span>
                    <b style={{ fontSize: compact ? 12.5 : 13.5, color: level.kind === 'included' ? '#22894D' : brand.magenta }}>{charge}</b>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {summary.quoteAtVisit ? (
        <p style={{ margin: 0, fontSize: compact ? 12 : 13, color: colors.textMuted }}>
          Custom / bridal design: your tailor tells you the price at the home visit, before you pay anything.
        </p>
      ) : null}
    </div>
  );
}
