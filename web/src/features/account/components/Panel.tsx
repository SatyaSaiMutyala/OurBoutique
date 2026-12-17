import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Card } from '../../../components/common';
import { brand } from '../../../theme/tokens';
import { cardTitle } from './panelStyles';

type Props = {
  title: string;
  /** Right side of the header, e.g. "+ New booking". */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Account content card: lavender header row "My orders … + New booking" over a white body. */
export function Panel({ title, action, children, className }: Props) {
  return (
    <Card className={className} component="section" sx={{ overflow: 'hidden' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
          px: { xs: 2, sm: 2.75 },
          py: 2.25,
          background: brand.lavenderCard,
          borderBottom: `1px solid ${brand.cardBorder}`,
        }}
      >
        <h2 style={cardTitle(22)}>{title}</h2>
        {action}
      </Box>
      {children}
    </Card>
  );
}
