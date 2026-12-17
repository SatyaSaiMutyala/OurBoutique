import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { AppHeader, AppScreen, AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { iconTile, ORDER_BODY_PADDING } from '../ui';

type Props = {
  /** Header title (the screen's h1). */
  screenTitle: string;
  icon: IconName;
  title: string;
  children: ReactNode;
  action: { label: string; to: string };
};

/** Full-screen message card: unknown order, nothing to pay, not out for delivery yet … */
export function OrderNotice({ screenTitle, icon, title, children, action }: Props) {
  return (
    <AppScreen padding={ORDER_BODY_PADDING} header={<AppHeader title={screenTitle} backTo={paths.account('orders')} />}>
      <div
        className="fu"
        style={{
          background: app.brand.heroPink,
          border: `1px solid ${app.brand.cardBorder}`,
          borderRadius: 18,
          padding: '28px 20px 22px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          textAlign: 'center',
        }}
      >
        <span className="bob" style={iconTile(64, app.colors.white)}>
          <Icon name={icon} size={30} color={app.brand.plum} strokeWidth={1.8} />
        </span>
        <AppText as="h2" family="serif" size={22} weight="bold" color={app.brand.heading}>
          {title}
        </AppText>
        <AppText size={14} lineHeight={21} color={app.brand.textMuted}>
          {children}
        </AppText>
        <div style={{ alignSelf: 'stretch', marginTop: 6 }}>
          <PillButton to={action.to} fullWidth size="lg">
            {action.label}
          </PillButton>
        </div>
      </div>
    </AppScreen>
  );
}
