import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Card } from '../../../components/common';
import { PANEL_PADDING, PANEL_TITLE_SX } from '../utils/layout';

type Props = {
  /** Anchor id (e.g. "schedule" → /book#schedule). */
  id?: string;
  /** Lora 26px heading; omit when the panel renders its own header row. */
  title?: string;
  /** Entrance delay class d1…d9. */
  delay?: number;
  children: ReactNode;
};

/** Lavender booking card (redesign: cardBorder + soft shadow) with 24px padding and 18px rhythm. */
export function BookingPanel({ id, title, delay, children }: Props) {
  const headingId = id && title ? `${id}-title` : undefined;
  return (
    <Card
      tint
      component="section"
      id={id}
      aria-labelledby={headingId}
      className={`fu${delay ? ` d${delay}` : ''}`}
      sx={{ p: PANEL_PADDING, display: 'flex', flexDirection: 'column', gap: '18px', scrollMarginTop: 24, minWidth: 0 }}
    >
      {title && (
        <Box component="h2" id={headingId} sx={PANEL_TITLE_SX}>
          {title}
        </Box>
      )}
      {children}
    </Card>
  );
}
