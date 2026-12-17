import type { ReactNode } from 'react';
import { Card } from '../../../components/common';
import { brand, fonts } from '../../../theme/tokens';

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

/** Redesign card used across the order pages: lavender tint, brand card border + soft shadow, serif plum-heading title. */
export function OrderCard({ title, children, className, padding = 26, gap }: Props) {
  return (
    <Card
      tint
      className={className}
      sx={{
        p: { xs: '18px', sm: `${padding}px` },
        minWidth: 0,
        ...(gap !== undefined && { display: 'flex', flexDirection: 'column', gap: `${gap}px` }),
      }}
    >
      {title && <b style={{ fontFamily: fonts.heading, fontSize: padding === 26 ? 22 : 18, color: brand.heading }}>{title}</b>}
      {children}
    </Card>
  );
}
