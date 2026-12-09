import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { Box } from '@mui/material';
import { colors } from '../../../theme/tokens';

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
  /** Applies the design's `shake` class (after a wrong code). */
  shaking: boolean;
  disabled?: boolean;
};

/** N single-digit boxes with auto-advance, backspace-to-previous, arrow keys and paste. */
export function OtpInputs({ value, onChange, shaking, disabled }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => refs.current[Math.max(0, Math.min(value.length - 1, i))]?.focus();

  // After a wrong code the boxes are cleared — start again from the first one.
  useEffect(() => {
    if (shaking) refs.current[0]?.focus();
  }, [shaking]);

  /** Writes `digits` starting at box `start`; returns the index after the last written box. */
  const fill = (start: number, digits: string) => {
    const next = [...value];
    let i = start;
    for (const d of digits) {
      if (i >= next.length) break;
      next[i] = d;
      i += 1;
    }
    onChange(next);
    return i;
  };

  const handleChange = (i: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      onChange(value.map((d, j) => (j === i ? '' : d)));
      return;
    }
    // Typing over a filled box keeps only the newest digit; autofill may deliver the full code.
    const end = fill(i, digits.length > 1 && digits.length < value.length ? digits.slice(-1) : digits);
    focus(end);
  };

  const handleKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[i] && i > 0) {
      e.preventDefault();
      onChange(value.map((d, j) => (j === i - 1 ? '' : d)));
      focus(i - 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const handlePaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    const digits = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!digits) return;
    e.preventDefault();
    focus(fill(i, digits));
  };

  return (
    <Box role="group" aria-label="One-time password" sx={{ display: 'flex', gap: { xs: 1.25, sm: 1.75 } }}>
      {value.map((digit, i) => (
        <Box
          component="input"
          key={i}
          ref={(el: HTMLInputElement | null) => {
            refs.current[i] = el;
          }}
          aria-label={`Digit ${i + 1}`}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={value.length}
          value={digit}
          disabled={disabled}
          autoFocus={i === 0}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          onPaste={e => handlePaste(i, e)}
          onFocus={e => e.target.select()}
          className={shaking ? 'shake' : undefined}
          sx={{
            width: { xs: 56, sm: 64 },
            height: { xs: 60, sm: 68 },
            minWidth: 0,
            flex: '0 1 auto',
            textAlign: 'center',
            fontSize: 26,
            fontWeight: 700,
            color: colors.text,
            borderRadius: '14px',
            border: `1.5px solid ${shaking ? colors.heart : digit ? colors.primary : colors.borderStrong}`,
            background: digit ? colors.tintSoft : colors.white,
            transition: 'border-color .2s ease, background .2s ease',
            '&:focus': { outline: 'none', borderColor: colors.primary, boxShadow: '0 0 0 3px rgba(228,90,132,0.18)' },
          }}
        />
      ))}
    </Box>
  );
}
