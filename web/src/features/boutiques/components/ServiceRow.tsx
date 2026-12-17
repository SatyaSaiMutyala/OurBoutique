import { Box } from '@mui/material';
import { brand, colors, gradients } from '../../../theme/tokens';
import type { BoutiqueService } from '../../../types/models';
import { formatINR } from '../../../utils/format';

type Props = {
  service: BoutiqueService;
  qty: number;
  onChange: (qty: number) => void;
  /** The style the customer picked on Book Tailor ("Your pick" tag + tinted row). */
  highlighted?: boolean;
};

const control = { width: { xs: 96, sm: 112 }, height: 42, borderRadius: '999px', flexShrink: 0 } as const;

const stepButton = {
  width: 30,
  height: 34,
  border: 'none',
  background: 'transparent',
  color: colors.white,
  fontSize: 20,
  cursor: 'pointer',
  padding: 0,
} as const;

/** "Services & prices" row (redesign): photo · name · price · note · magenta-outline ADD pill → plum − qty + stepper. */
export function ServiceRow({ service: s, qty, onChange, highlighted = false }: Props) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: { xs: '12px', sm: '18px' },
        alignItems: 'center',
        p: { xs: '14px', sm: '16px 22px' },
        borderBottom: `1px solid ${brand.divider}`,
        background: highlighted ? brand.lavenderCard : undefined,
        boxShadow: highlighted ? `inset 4px 0 0 ${brand.magenta}` : undefined,
      }}
      data-highlighted={highlighted || undefined}
      aria-label={highlighted ? `${s.name}, your pick` : undefined}
      role={highlighted ? 'group' : undefined}
    >
      <Box
        component="img"
        src={s.image}
        alt={s.name}
        sx={{ width: { xs: 64, sm: 84 }, height: { xs: 64, sm: 84 }, borderRadius: '14px', objectFit: 'cover', flexShrink: 0, background: brand.chipTile }}
      />
      <Box sx={{ flex: '1 1 0', minWidth: 0 }}>
        <Box component="b" sx={{ fontSize: { xs: 15.5, sm: 17 }, color: brand.heading }}>
          {s.name}
        </Box>
        {highlighted && (
          <Box
            component="span"
            sx={{ ml: 1, px: 1, py: '2px', borderRadius: 999, background: brand.magenta, color: colors.white, fontSize: 11.5, fontWeight: 700, verticalAlign: 'middle' }}
          >
            Your pick
          </Box>
        )}
        <Box sx={{ fontSize: { xs: 15.5, sm: 17 }, fontWeight: 700, mt: '2px', color: brand.plum }}>{formatINR(s.price)}</Box>
        <Box sx={{ fontSize: 13, color: colors.textMuted }}>{s.note}</Box>
      </Box>
      {qty === 0 ? (
        <Box
          component="button"
          type="button"
          onClick={() => onChange(1)}
          aria-label={`Add ${s.name}`}
          className="press"
          sx={{
            ...control,
            border: `1.5px solid ${brand.magenta}`,
            background: colors.white,
            color: brand.plum,
            fontSize: 15,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          ADD
        </Box>
      ) : (
        <Box
          component="span"
          role="group"
          aria-label={`${s.name} quantity`}
          sx={{
            ...control,
            background: gradients.primaryButton,
            color: colors.white,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: '0 6px',
          }}
        >
          <button type="button" onClick={() => onChange(qty - 1)} aria-label={`Remove one ${s.name}`} style={stepButton}>
            −
          </button>
          <b aria-live="polite">{qty}</b>
          <button type="button" onClick={() => onChange(qty + 1)} aria-label={`Add one ${s.name}`} style={stepButton}>
            +
          </button>
        </Box>
      )}
    </Box>
  );
}
