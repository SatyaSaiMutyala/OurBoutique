import { Box } from '@mui/material';
import { Fragment, useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { PaymentMethod } from '../../../data/payments';
import { brand, colors } from '../../../theme/tokens';

const SELECTED_BG = colors.tintSoftAlt;

type Props = {
  methods: PaymentMethod[];
  selectedId: PaymentMethod['id'];
  onSelect: (id: PaymentMethod['id']) => void;
  /** Sub-line per method (e.g. the VPA the customer changed). Defaults to `method.sub`. */
  subFor?: (method: PaymentMethod) => string;
  /** Extra fields shown under the selected method (UPI ID, CVV, bank). */
  detail: ReactNode;
  labelledBy: string;
};

/** "Choose payment method" rows (design 06): logo tile · label & sub · purple radio. Arrow keys move the choice. */
export function PaymentMethodList({ methods, selectedId, onSelect, subFor, detail, labelledBy }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + methods.length) % methods.length;
    onSelect(methods[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-labelledby={labelledBy}>
      {methods.map((m, i) => {
        const selected = m.id === selectedId;
        const radio = selected ? brand.plum : colors.borderMuted;
        return (
          <Fragment key={m.id}>
            <Box
              component="button"
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              ref={(el: HTMLButtonElement | null) => {
                refs.current[i] = el;
              }}
              onClick={() => onSelect(m.id)}
              onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => onKeyDown(e, i)}
              sx={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 1.5, sm: 2 },
                p: { xs: '14px 18px', sm: '16px 22px' },
                border: 'none',
                borderBottom: selected ? 'none' : `1px solid ${brand.cardBorder}`,
                background: selected ? SELECTED_BG : colors.white,
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'inherit',
                transition: 'background .2s ease',
                '&:focus-visible': { outline: `2px solid ${colors.accent}`, outlineOffset: -2 },
              }}
            >
              <span
                aria-hidden
                style={{
                  width: 46,
                  height: 46,
                  flexShrink: 0,
                  borderRadius: 14,
                  background: m.tint,
                  color: m.tone,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 15,
                  fontWeight: 800,
                }}
              >
                {m.glyph}
              </span>
              <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <b style={{ fontSize: 16, color: colors.text }}>{m.label}</b>
                <span style={{ fontSize: 13, color: colors.textMuted, overflowWrap: 'anywhere' }}>{subFor?.(m) ?? m.sub}</span>
              </span>
              <span
                aria-hidden
                style={{
                  width: 22,
                  height: 22,
                  flexShrink: 0,
                  borderRadius: '50%',
                  border: `2px solid ${radio}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  className={selected ? 'pop' : undefined}
                  style={{ width: 11, height: 11, borderRadius: '50%', background: selected ? brand.plum : 'transparent' }}
                />
              </span>
            </Box>
            {selected && (
              <Box
                className="fade"
                sx={{
                  background: SELECTED_BG,
                  borderBottom: `1px solid ${brand.cardBorder}`,
                  p: { xs: '0 18px 16px', sm: '0 22px 18px 84px' },
                }}
              >
                {detail}
              </Box>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
