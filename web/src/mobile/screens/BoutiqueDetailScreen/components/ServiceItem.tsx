import type { BoutiqueService } from '../../../../types/models';
import { rs } from '../../../components/brand';
import { app } from '../../../theme';
import { servicePhoto } from '../../BoutiquesScreen/boutiqueImages';

type Props = {
  service: BoutiqueService;
  quantity: number;
  onChangeQuantity: (quantity: number) => void;
  max?: number;
  /** The style the customer picked on Book Tailor ("Your pick" tag + tinted row). */
  highlighted?: boolean;
};

const BOX = { width: 84, height: 34, flexShrink: 0, boxSizing: 'border-box', borderRadius: 999 } as const;

const stepBtn = {
  width: 28,
  height: 32,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  fontFamily: app.fonts.sans,
  fontSize: 18,
  fontWeight: 700,
  color: '#fff',
} as const;

/** Service row: photo · name / Rs. price / note · magenta-outline "ADD" pill that turns into a plum − n + stepper. */
export function ServiceItem({ service, quantity, onChangeQuantity, max = 10, highlighted = false }: Props) {
  return (
    <div
      role={highlighted ? 'group' : undefined}
      aria-label={highlighted ? `${service.name}, your pick` : undefined}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: highlighted ? '12px 10px' : '12px 0',
        margin: highlighted ? '0 -10px' : undefined,
        borderRadius: highlighted ? 12 : undefined,
        background: highlighted ? app.brand.lavenderCard : undefined,
        boxShadow: highlighted ? `inset 3px 0 0 ${app.brand.magenta}` : undefined,
        borderBottom: `1px solid ${app.brand.divider}`,
        fontFamily: app.fonts.sans,
      }}
    >
      <img
        src={servicePhoto(service)}
        alt={service.name}
        style={{ width: 68, height: 68, borderRadius: 12, objectFit: 'cover', display: 'block', background: app.brand.chipTile, flexShrink: 0 }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: app.brand.heading }}>
          {service.name}
          {highlighted ? (
            <span
              style={{ marginLeft: 6, padding: '1px 8px', borderRadius: 999, background: app.brand.magenta, color: '#fff', fontSize: 11, fontWeight: 700, verticalAlign: 'middle' }}
            >
              Your pick
            </span>
          ) : null}
        </h3>
        <div style={{ marginTop: 2, fontSize: 15, fontWeight: 700, color: app.brand.text }}>{rs(service.price)}</div>
        <div style={{ fontSize: 12.5, color: app.brand.textMuted }}>{service.note}</div>
      </div>

      {quantity === 0 ? (
        <button
          type="button"
          onClick={() => onChangeQuantity(1)}
          aria-label={`Add ${service.name}`}
          className="press"
          style={{
            ...BOX,
            border: `1.5px solid ${app.brand.magenta}`,
            background: '#fff',
            cursor: 'pointer',
            fontFamily: app.fonts.sans,
            fontSize: 14,
            fontWeight: 700,
            color: app.brand.plum,
          }}
        >
          ADD
        </button>
      ) : (
        <div
          role="group"
          aria-label={`${service.name} quantity`}
          style={{ ...BOX, background: app.gradients.button, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 3px' }}
        >
          <button type="button" style={stepBtn} aria-label={`Remove one ${service.name}`} onClick={() => onChangeQuantity(Math.max(0, quantity - 1))}>
            −
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{quantity}</span>
          <button
            type="button"
            style={{ ...stepBtn, opacity: quantity >= max ? 0.5 : 1 }}
            aria-label={`Add one ${service.name}`}
            disabled={quantity >= max}
            onClick={() => onChangeQuantity(Math.min(max, quantity + 1))}
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}
