import { useId, useState } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { Button } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { FULL_SLOTS, VISIT_DAYS, VISIT_SLOTS } from '../../../data/booking';
import { useOrders } from '../../../store';
import { brand, colors, fonts } from '../../../theme/tokens';
import type { Order } from '../../../types/models';

type Props = { order: Order; open: boolean; onClose: () => void };

const indexOr = (i: number, fallback: number) => (i >= 0 ? i : fallback);

/**
 * "Reschedule home visit" — pick another day and time slot (same days / slots as booking,
 * full slots struck through). Updates the order's visit; only offered before the tailor visits.
 * Shared by the desktop Track page and the phone Track screen.
 */
export function RescheduleVisitDialog({ order, open, onClose }: Props) {
  const titleId = useId();
  const { rescheduleVisit } = useOrders();
  const { showError, showSuccess } = useSnackbar();
  const [day, setDay] = useState(() => indexOr(VISIT_DAYS.findIndex(d => d.label === order.visit.date), 0));
  const [slot, setSlot] = useState(() => indexOr(VISIT_SLOTS.findIndex(s => s === order.visit.time), 0));

  const unchanged = VISIT_DAYS[day]?.label === order.visit.date && VISIT_SLOTS[slot] === order.visit.time;

  const save = async () => {
    if (unchanged) return onClose();
    if (FULL_SLOTS.includes(slot)) {
      showError('That slot is full — pick another time');
      return;
    }
    // A visit that can't be moved any more shows the server's sentence.
    if (!(await rescheduleVisit(order.id, day, slot))) return;
    onClose();
    showSuccess(`Home visit moved to ${VISIT_DAYS[day].label} · ${VISIT_SLOTS[slot]}`);
  };

  const chip = (selected: boolean, disabled = false) =>
    ({
      flexShrink: 0,
      padding: '10px 14px',
      borderRadius: 14,
      border: `1.5px solid ${selected ? brand.plum : brand.cardBorder}`,
      background: selected ? brand.plum : disabled ? colors.tintDisabled : colors.white,
      color: selected ? colors.white : disabled ? colors.textFaint : colors.text,
      textDecoration: disabled ? 'line-through' : 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      font: 'inherit',
      fontSize: 14,
      fontWeight: 600,
    }) as const;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: '22px', m: { xs: 2, sm: 4 }, width: { xs: 'calc(100% - 32px)', sm: undefined } } } }}
    >
      <DialogTitle id={titleId} sx={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: 24, color: brand.heading }}>
        Reschedule home visit
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ fontSize: 14, color: colors.textMuted }}>
          Now: {order.visit.date} · {order.visit.time}. Rescheduling is free.
        </div>
        <div role="group" aria-label="New visit day" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {VISIT_DAYS.map((d, i) => (
            <button key={d.label} type="button" aria-pressed={day === i} onClick={() => setDay(i)} className="press" style={chip(day === i)}>
              {d.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="New visit time" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {VISIT_SLOTS.map((label, i) => {
            const full = FULL_SLOTS.includes(i);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={slot === i}
                aria-label={full ? `${label} (full)` : label}
                disabled={full}
                onClick={() => setSlot(i)}
                className="press"
                style={chip(slot === i, full)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: 'wrap' }}>
        <Button variant="outline" size="sm" onClick={onClose}>
          Keep current time
        </Button>
        <Button size="sm" onClick={save}>
          Reschedule visit
        </Button>
      </DialogActions>
    </Dialog>
  );
}
