import { useState } from 'react';
import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { GridContainer, GridItem } from '../../../components/layout';
import { useBooking } from '../../../store';
import { colors } from '../../../theme/tokens';
import { PANEL_TITLE_SX } from '../utils/layout';
import { shortName } from '../utils/measurements';
import { AddPersonDialog } from './AddPersonDialog';
import { BookingPanel } from './BookingPanel';
import { MeasurementsEditor } from './MeasurementsEditor';
import { PersonAvatar } from './PersonAvatar';
import { VideoGuideDialog } from './VideoGuideDialog';

const ADD_BORDER = '#D99AB6';
const cardSize = { xs: 12, sm: 6, lg: 4 } as const;

/** "Who are these blouses for?" — people cards, add/remove, and the active person's measurements. */
export function PeopleSection() {
  const { draft, summary, patch, removePerson } = useBooking();
  const { showSuccess } = useSnackbar();
  const [addOpen, setAddOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const active = draft.people.find(p => p.id === draft.activePersonId) ?? draft.people[0];
  const itemName = summary.cart[0]?.service.name.toLowerCase() ?? 'outfit';

  return (
    <BookingPanel id="people">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <Box component="h2" sx={PANEL_TITLE_SX}>
            Who are these {itemName}s for?
          </Box>
          <p style={{ margin: '4px 0 0', fontSize: 14.5, color: colors.textBody }}>
            Each person gets separate measurements and a separate piece.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontWeight: 700,
            fontSize: 'inherit',
            color: colors.primary,
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
          }}
        >
          <Icon name="video" size={18} />
          Video guide
        </button>
      </div>

      <GridContainer spacing={1.75} role="group" aria-label="People">
        {draft.people.map((p, i) => {
          const selected = p.id === active?.id;
          return (
            <GridItem key={p.id} size={cardSize} sx={{ position: 'relative' }}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => patch({ activePersonId: p.id })}
                className="press"
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: 14,
                  borderRadius: 18,
                  border: `2px solid ${selected ? colors.primary : colors.border}`,
                  background: selected ? colors.tintSoft : colors.white,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <PersonAvatar name={p.name} src={p.avatar} size={60} />
                <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <b style={{ fontSize: 16, color: colors.text, overflowWrap: 'anywhere' }}>{p.name}</b>
                  <span style={{ fontSize: 13, color: colors.textMuted }}>{p.sub}</span>
                </span>
              </button>
              {i > 0 && (
                <button
                  type="button"
                  aria-label={`Remove ${shortName(p.name)}`}
                  onClick={() => {
                    removePerson(p.id);
                    showSuccess(`${shortName(p.name)} removed`);
                  }}
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    border: `1px solid ${colors.border}`,
                    background: colors.white,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <Icon name="close" size={14} color={colors.textMuted} />
                </button>
              )}
            </GridItem>
          );
        })}
        <GridItem size={cardSize}>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="press"
            style={{
              width: '100%',
              height: '100%',
              minHeight: 88,
              borderRadius: 18,
              border: `2px dashed ${ADD_BORDER}`,
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontWeight: 700,
              fontSize: 'inherit',
              color: colors.primary,
              cursor: 'pointer',
            }}
          >
            <Icon name="plus" size={20} strokeWidth={2.4} />
            Add person
          </button>
        </GridItem>
      </GridContainer>

      {active && <MeasurementsEditor person={active} />}

      <AddPersonDialog open={addOpen} onClose={() => setAddOpen(false)} />
      <VideoGuideDialog open={guideOpen} onClose={() => setGuideOpen(false)} />
    </BookingPanel>
  );
}
