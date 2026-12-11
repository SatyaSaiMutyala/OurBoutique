import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { AppButton, AppHeader, AppScreen, AppText } from '../../../components';
import { app } from '../../../theme';

type Props = {
  /** Header title (the screen's h1). */
  screenTitle: string;
  icon: IconName;
  title: string;
  children: ReactNode;
  action: { label: string; to: string };
};

/** App-styled full-screen message: unknown order, nothing to pay, not out for delivery yet … */
export function OrderNotice({ screenTitle, icon, title, children, action }: Props) {
  return (
    <AppScreen header={<AppHeader title={screenTitle} backTo={paths.account('orders')} />}>
      <div
        className="fu"
        style={{
          background: app.colors.surface,
          borderRadius: 16,
          padding: '28px 20px 22px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          textAlign: 'center',
        }}
      >
        <span
          className="bob"
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            background: app.colors.tintPink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={30} color={app.colors.primary} strokeWidth={1.8} />
        </span>
        <AppText as="h2" size={19} weight="bold">
          {title}
        </AppText>
        <AppText size={14} lineHeight={21} color="textBody">
          {children}
        </AppText>
        <div style={{ alignSelf: 'stretch', marginTop: 6 }}>
          <AppButton to={action.to} iconRight="chevronRight">
            {action.label}
          </AppButton>
        </div>
      </div>
    </AppScreen>
  );
}
