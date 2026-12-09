import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Card } from '../../../components/common';
import { colors } from '../../../theme/tokens';

type Props = {
  title: string;
  /** Right side of the header, e.g. "+ New booking". */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Account content card: 22px radius, header row "My orders … + New booking" with bottom rule. */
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
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, lineHeight: 1.3 }}>{title}</h2>
        {action}
      </Box>
      {children}
    </Card>
  );
}
