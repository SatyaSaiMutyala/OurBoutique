import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from '../../../components/layout';
import { Button, Icon, type IconName } from '../../../components/common';
import { brand, colors, fonts } from '../../../theme/tokens';

type Props = {
  crumbs: Crumb[];
  icon: IconName;
  title: string;
  children: ReactNode;
  action: { label: string; to: string };
};

/** Friendly full-page message: unknown order, nothing to pay, not out for delivery yet … */
export function OrderNotice({ crumbs, icon, title, children, action }: Props) {
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <Box component="section" className="wrap" sx={{ pt: '18px', pb: { xs: 7, md: 10 } }}>
        <Box
          className="fu"
          sx={{
            maxWidth: 560,
            mx: 'auto',
            p: { xs: 3, sm: 5 },
            textAlign: 'center',
            background: colors.white,
            border: `1px solid ${brand.cardBorder}`,
            borderRadius: '18px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.75,
          }}
        >
          <span
            className="bob"
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: colors.tint,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={icon} size={32} color={colors.primary} strokeWidth={1.8} />
          </span>
          <Box component="h1" sx={{ m: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: { xs: 24, sm: 28 }, color: brand.heading }}>
            {title}
          </Box>
          <div style={{ fontSize: 15, lineHeight: 1.6, color: colors.textBody }}>{children}</div>
          <Button to={action.to} endIcon="chevronRight" shine>
            {action.label}
          </Button>
        </Box>
      </Box>
    </>
  );
}
