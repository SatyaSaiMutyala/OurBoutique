import { Chip } from '@mui/material';
import { colors } from '../../theme';

export type Tone = 'green' | 'amber' | 'red' | 'blue' | 'violet' | 'orange' | 'grey' | 'plum';

const TONES: Record<Tone, { bg: string; fg: string }> = {
  green: { bg: colors.successBg, fg: colors.success },
  amber: { bg: colors.warningBg, fg: colors.warning },
  red: { bg: colors.dangerBg, fg: colors.danger },
  blue: { bg: colors.infoBg, fg: colors.info },
  violet: { bg: colors.violetBg, fg: colors.violet },
  orange: { bg: colors.orangeBg, fg: colors.orange },
  grey: { bg: colors.greyBg, fg: colors.muted },
  plum: { bg: colors.pink, fg: colors.plum },
};

export function StatusChip({ label, tone }: { label: string; tone: Tone }) {
  const t = TONES[tone];
  return (
    <Chip
      size="small"
      label={label}
      icon={<span aria-hidden style={{ width: 6, height: 6, borderRadius: '50%', background: t.fg, marginLeft: 9, marginRight: -2 }} />}
      sx={{ bgcolor: t.bg, color: t.fg, height: 25, fontSize: 12.5, '& .MuiChip-label': { px: 1.1 } }}
    />
  );
}
