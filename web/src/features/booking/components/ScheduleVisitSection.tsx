import { useState } from 'react';
import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { SPEED_OPTIONS, VISIT_DAYS, VISIT_SLOTS } from '../../../data/booking';
import { useBooking } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { BookingPanel } from './BookingPanel';
import { VisitAddressDialog } from './VisitAddressDialog';

/** Chip rows wrap like the design from `sm`; on phones they scroll sideways. */
const chipRowSx = {
  display: 'flex',
  gap: '10px',
  flexWrap: { xs: 'nowrap', sm: 'wrap' },
  overflowX: { xs: 'auto', sm: 'visible' },
  mx: { xs: -2, sm: 0 },
  px: { xs: 2, sm: 0 },
} as const;

/** "Schedule home visit" — day, time slot (full slots struck through), stitching speed and the visit address. */
export function ScheduleVisitSection() {
  const { draft, summary, patch, setAddress, isSlotFull } = useBooking();
  const [pickingAddress, setPickingAddress] = useState(false);
  const address = summary.address;
  return (
    <BookingPanel id="schedule" title="Schedule home visit" delay={2}>
      <Box role="group" aria-label="Visit day" className="no-scrollbar" sx={chipRowSx}>
        {VISIT_DAYS.map((d, i) => {
          const selected = draft.dayIndex === i;
          const month = d.label.split(' ').at(-1);
          return (
            <button
              key={d.label}
              type="button"
              aria-pressed={selected}
              aria-label={d.label}
              onClick={() => patch({ dayIndex: i })}
              className="press"
              style={{
                width: 86,
                flexShrink: 0,
                padding: '12px 0',
                borderRadius: 16,
                border: `1.5px solid ${selected ? brand.plum : brand.cardBorder}`,
                background: selected ? brand.plum : colors.white,
                color: selected ? colors.white : colors.text,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 12.5 }}>{d.weekday}</span>
              <b style={{ fontSize: 22 }}>{d.date}</b>
              <span style={{ fontSize: 11 }}>{month}</span>
            </button>
          );
        })}
      </Box>

      <Box role="group" aria-label="Visit time" className="no-scrollbar" sx={chipRowSx}>
        {VISIT_SLOTS.map((label, i) => {
          const full = isSlotFull(i);
          const selected = draft.slotIndex === i;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={selected}
              aria-label={full ? `${label} (full)` : label}
              disabled={full}
              onClick={() => patch({ slotIndex: i })}
              className="press"
              style={{
                flexShrink: 0,
                padding: '12px 20px',
                borderRadius: 999,
                border: `1.5px solid ${selected ? brand.plum : brand.cardBorder}`,
                background: selected ? brand.navPill : full ? colors.tintDisabled : colors.white,
                color: selected ? colors.primary : full ? colors.textFaint : colors.text,
                fontSize: 14.5,
                fontWeight: 600,
                cursor: full ? 'not-allowed' : 'pointer',
                textDecoration: full ? 'line-through' : 'none',
              }}
            >
              {label}
            </button>
          );
        })}
      </Box>

      <GridContainer spacing={1.5} role="group" aria-label="Stitching speed">
        {SPEED_OPTIONS.map(o => {
          const selected = draft.speed === o.id;
          const ring = selected ? colors.primary : colors.borderStrong;
          return (
            <GridItem key={o.id} size={{ xs: 12, sm: 6 }}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => patch({ speed: o.id })}
                className="press"
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: 16,
                  borderRadius: 16,
                  border: `2px solid ${ring}`,
                  background: selected ? colors.tintSoft : colors.white,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    border: `2px solid ${ring}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span style={{ width: 11, height: 11, borderRadius: '50%', background: selected ? colors.primary : 'transparent' }} />
                </span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <b style={{ fontSize: 16, color: colors.text }}>{o.label}</b>
                  <span style={{ fontSize: 13, color: colors.textMuted }}>{o.sub}</span>
                </span>
                <b style={{ color: o.tone }}>{o.price}</b>
              </button>
            </GridItem>
          );
        })}
      </GridContainer>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.75,
          p: '14px 16px',
          borderRadius: '16px',
          border: `1px solid ${brand.cardBorder}`,
          background: brand.lavenderCard,
        }}
      >
        <Icon name="mapPin" size={22} color={brand.magenta} fill={brand.magenta} strokeWidth={1.2} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontSize: 15.5, color: brand.heading }}>Visit address{address ? ` · ${address.label}` : ''}</b>
          <div style={{ fontSize: 14, color: colors.textMuted, overflowWrap: 'anywhere' }}>
            {summary.visitAddress || 'Add an address for the home visit'}
          </div>
        </Box>
        <button
          type="button"
          onClick={() => setPickingAddress(true)}
          aria-label="Change visit address"
          className="press"
          style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer', color: brand.magenta, fontSize: 14.5, fontWeight: 700, font: 'inherit' }}
        >
          <b style={{ color: brand.magenta }}>Change</b>
        </button>
      </Box>
      <VisitAddressDialog
        open={pickingAddress}
        selectedId={address?.id}
        onClose={() => setPickingAddress(false)}
        onSelect={setAddress}
      />
    </BookingPanel>
  );
}
