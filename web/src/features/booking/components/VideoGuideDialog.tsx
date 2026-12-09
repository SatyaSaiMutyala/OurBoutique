import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { Button, Icon, type IconName } from '../../../components/common';
import { colors, fonts } from '../../../theme/tokens';

type Step = { icon: IconName; title: string; text: string };

const STEPS: Step[] = [
  { icon: 'hanger', title: 'Wear a well-fitting blouse', text: 'Measure over a blouse that fits you well, not over a loose top.' },
  { icon: 'ruler', title: 'Bust, waist & hip', text: 'Wrap a soft tape around the fullest part, keeping it level and snug — not tight.' },
  { icon: 'user', title: 'Shoulder & sleeve', text: 'Shoulder: tip to tip across the back. Sleeve: shoulder tip down to where you want it to end.' },
  { icon: 'scissors', title: 'Length & neck depth', text: 'Blouse length from the shoulder to the hem; neck depth from the shoulder down to the neckline.' },
  { icon: 'shieldCheck', title: 'Not sure? Don’t worry', text: 'Your tailor checks every measurement at the home visit and re-measures for free.' },
];

/** How-to-measure guide opened from "Video guide". */
export function VideoGuideDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="video-guide-title"
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: '22px', m: 2, width: 'calc(100% - 32px)' } } }}
    >
      <DialogTitle id="video-guide-title" sx={{ fontFamily: fonts.heading, fontWeight: 600, fontSize: 24, pb: 0.5 }}>
        How to measure at home
      </DialogTitle>
      <DialogContent>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {STEPS.map((s, i) => (
            <li key={s.title} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <span
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  background: colors.tintPink,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name={s.icon} size={22} strokeWidth={1.8} />
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <b style={{ fontSize: 15.5 }}>
                  {i + 1}. {s.title}
                </b>
                <span style={{ fontSize: 14, lineHeight: 1.5, color: colors.textBody }}>{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </DialogContent>
      <DialogActions sx={{ p: '8px 24px 20px' }}>
        <Button size="sm" onClick={onClose}>
          Got it
        </Button>
      </DialogActions>
    </Dialog>
  );
}
