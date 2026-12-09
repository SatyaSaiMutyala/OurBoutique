import type { ReactNode } from 'react';
import { Card } from '../../../components/common';

type Props = {
  title?: ReactNode;
  children: ReactNode;
  /** Entrance classes, e.g. "fu d2". */
  className?: string;
  /** Design padding at desktop (26 main column · 22 side column). */
  padding?: 26 | 22;
  /** Flex column gap between children (px). */
  gap?: number;
};

/** White design card used across the order pages: 22px radius, #F1D9E4 border, 20px bold title. */
export function OrderCard({ title, children, className, padding = 26, gap }: Props) {
  return (
    <Card
      className={className}
      sx={{
        p: { xs: '18px', sm: `${padding}px` },
        minWidth: 0,
        ...(gap !== undefined && { display: 'flex', flexDirection: 'column', gap: `${gap}px` }),
      }}
    >
      {title && <b style={{ fontSize: padding === 26 ? 20 : 17 }}>{title}</b>}
      {children}
    </Card>
  );
}
