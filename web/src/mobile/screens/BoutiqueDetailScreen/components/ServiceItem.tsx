import type { BoutiqueService } from '../../../../types/models';
import { formatINR } from '../../../../utils/format';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { servicePhoto } from '../../BoutiquesScreen/boutiqueImages';

type Props = {
  service: BoutiqueService;
  quantity: number;
  onChangeQuantity: (quantity: number) => void;
  max?: number;
};

const stepBtn = {
  width: 24,
  height: 28,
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
  color: app.colors.white,
} as const;

/** Service row with photo, price & note and an ADD button that turns into a − n + stepper. */
export function ServiceItem({ service, quantity, onChangeQuantity, max = 10 }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '12px 16px',
        borderBottom: `1px solid ${app.colors.border}`,
        background: app.colors.surface,
      }}
    >
      <img
        src={servicePhoto(service)}
        alt={service.name}
        style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover', display: 'block', background: app.colors.tintPink, flexShrink: 0 }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText as="h3" size={15} weight="bold">
          {service.name}
        </AppText>
        <AppText size={15} weight="bold" style={{ marginTop: 2 }}>
          {formatINR(service.price)}
        </AppText>
        <AppText size={12} color="textMuted">
          {service.note}
        </AppText>
      </div>

      {quantity === 0 ? (
        <button
          type="button"
          onClick={() => onChangeQuantity(1)}
          aria-label={`Add ${service.name}`}
          className="press"
          style={{
            width: 76,
            height: 34,
            flexShrink: 0,
            borderRadius: 8,
            border: `1.5px solid ${app.colors.primary}`,
            background: app.colors.surfaceSelected,
            cursor: 'pointer',
            fontFamily: app.fonts.sans,
            fontSize: 14,
            fontWeight: 800,
            color: app.colors.primary,
          }}
        >
          ADD
        </button>
      ) : (
        <div
          role="group"
          aria-label={`${service.name} quantity`}
          style={{
            width: 76,
            height: 34,
            flexShrink: 0,
            boxSizing: 'border-box',
            borderRadius: 8,
            background: app.gradients.button,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 4px',
          }}
        >
          <button type="button" style={stepBtn} aria-label={`Remove one ${service.name}`} onClick={() => onChangeQuantity(Math.max(0, quantity - 1))}>
            −
          </button>
          <AppText as="span" size={14} weight="bold" color="white">
            {quantity}
          </AppText>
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
