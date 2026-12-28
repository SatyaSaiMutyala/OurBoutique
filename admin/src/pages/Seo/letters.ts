/** "48 / 60 letters" under a field; past the limit it turns orange (Google cuts the rest). */
export function letters(value: string, limit: number, help?: string) {
  const n = value.trim().length;
  const over = n > limit;
  return { text: `${help ? `${help} · ` : ''}${n} / ${limit} letters${over ? ' · Google cuts the rest' : ''}`, over };
}
