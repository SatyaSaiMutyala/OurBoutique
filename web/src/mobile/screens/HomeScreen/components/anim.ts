/** RN `<FadeInUp index={n}>` → design classes `fu d{n}` (60ms steps, d9 max). */
export const fadeInUp = (index: number | null = 0) =>
  index === null ? undefined : index > 0 ? `fu d${Math.min(index, 9)}` : 'fu';
