import { useCallback, useState } from 'react';

/**
 * State for a value typed on <NumericKeypad/> (phone number, OTP).
 * Mirrors the design logic: digits are appended until `maxLength`, ⌫ removes the last one.
 */
export function useKeypadInput(initial: string, maxLength: number) {
  const [value, setValue] = useState(initial.slice(0, maxLength));

  const onDigit = useCallback(
    (digit: string) => setValue(v => (v.length < maxLength ? v + digit : v)),
    [maxLength],
  );
  const onDelete = useCallback(() => setValue(v => v.slice(0, -1)), []);
  const clear = useCallback(() => setValue(''), []);

  return { value, setValue, onDigit, onDelete, clear, isComplete: value.length === maxLength };
}
