import { useId, useState, type CSSProperties } from 'react';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = {
  label: string;
  /** Inches. */
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
};

const fmt = (v: number) => String(Math.round(v * 100) / 100);
const round = (v: number, step: number) => Math.round(v / step) * step;

const stepBtn: CSSProperties = {
  width: 32,
  height: 34,
  border: 'none',
  padding: 0,
  background: app.colors.surfaceSelected,
  color: app.colors.primary,
  fontFamily: app.fonts.sans,
  fontSize: 16,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  WebkitTapHighlightColor: 'transparent',
};

/**
 * "Bust / Chest   − 36" +" row of the measurements form (the app's MeasurementRow + soft QuantityStepper).
 * The value is also typeable (decimal keypad on phones).
 */
export function MeasurementRow({ label, value, onChange, step = 0.5, min = 1, max = 80 }: Props) {
  const id = useId();
  /** Text while the customer is typing; null shows the stored value. */
  const [text, setText] = useState<string | null>(null);

  const type = (raw: string) => {
    const cleaned = raw.replace(/[^\d.]/g, '');
    setText(cleaned);
    const n = Number.parseFloat(cleaned);
    if (Number.isFinite(n) && n >= min && n <= max) onChange(n);
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '9px 16px',
        borderBottom: `1px solid ${app.colors.border}`,
      }}
    >
      <label htmlFor={id} style={{ flex: 1, minWidth: 0 }}>
        <AppText as="span" size={15}>
          {label}
          <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}> in inches</span>
        </AppText>
      </label>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          height: 34,
          borderRadius: 10,
          border: `1px solid ${app.colors.border}`,
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          className="press"
          style={stepBtn}
          onClick={() => {
            setText(null);
            onChange(Math.max(min, round(value - step, step)));
          }}
        >
          −
        </button>
        <span
          style={{
            minWidth: 56,
            height: 34,
            background: app.colors.white,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <input
            id={id}
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="next"
            value={text ?? fmt(value)}
            onChange={e => type(e.target.value)}
            onFocus={e => e.currentTarget.select()}
            onBlur={() => setText(null)}
            maxLength={5}
            style={{
              width: 34,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              padding: 0,
              textAlign: 'right',
              fontFamily: app.fonts.sans,
              fontSize: 15,
              fontWeight: 700,
              color: app.colors.text,
            }}
          />
          <span aria-hidden>
            <AppText as="span" size={15} weight="bold" style={{ paddingRight: 6 }}>
              "
            </AppText>
          </span>
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          className="press"
          style={stepBtn}
          onClick={() => {
            setText(null);
            onChange(Math.min(max, round(value + step, step)));
          }}
        >
          +
        </button>
      </div>
    </div>
  );
}
