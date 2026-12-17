import type { ReactNode } from 'react';
import { Icon } from '../../../../components/common';
import { v2Images } from '../../../assetsV2';
import { AppHeader, AppScreen, AppText } from '../../../components';
import { app } from '../../../theme';
import { FORM_MAX_WIDTH } from './authStyles';

type Props = {
  /** Serif h1 inside the pink hero ("Welcome back", "Verify OTP"). */
  title: string;
  subtitle: string;
  /** Shows a "← Change number" row under the logo bar. */
  back?: { label: string; onClick: () => void };
  children: ReactNode;
};

const photoMask = 'linear-gradient(90deg, transparent, #000 30%)';

/** Login / OTP scaffold: logo bar · pink hero (serif title + model photo) · form on white. */
export function AuthLayout({ title, subtitle, back, children }: Props) {
  const header = (
    <AppHeader
      hideActions
      titleRow={
        back ? (
          <div style={{ padding: '2px 10px 6px' }}>
            <button
              type="button"
              onClick={back.onClick}
              className="press"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                border: 'none',
                background: 'transparent',
                padding: 4,
                cursor: 'pointer',
                fontFamily: app.fonts.sans,
                fontSize: 15,
                fontWeight: 600,
                color: app.brand.plum,
              }}
            >
              <Icon name="arrowLeft" size={22} color={app.brand.plum} strokeWidth={2.2} />
              {back.label}
            </button>
          </div>
        ) : undefined
      }
    />
  );
  return (
    <AppScreen header={header} padding={`4px ${app.brand.gutter}px 32px`}>
      <div style={{ maxWidth: FORM_MAX_WIDTH, margin: '0 auto' }}>
        <section
          className="fu"
          style={{
            position: 'relative',
            overflow: 'hidden',
            minHeight: 176,
            borderRadius: 18,
            background: app.brand.heroPink,
            border: `1px solid ${app.brand.cardBorder}`,
            boxShadow: app.brand.cardShadow,
          }}
        >
          <img
            src={v2Images.heroModel}
            alt=""
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '48%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
              maskImage: photoMask,
              WebkitMaskImage: photoMask,
            }}
          />
          <div style={{ position: 'relative', maxWidth: '60%', padding: '22px 16px' }}>
            <AppText size={13} family="serif" color={app.brand.textMuted} style={{ fontStyle: 'italic' }}>
              Discover · Book · Shop
            </AppText>
            <h1
              style={{
                margin: '6px 0 0',
                fontFamily: app.fonts.serif,
                fontWeight: 700,
                fontSize: 28,
                lineHeight: 1.12,
                letterSpacing: -0.3,
                color: app.brand.heading,
              }}
            >
              {title}
            </h1>
            <AppText size={13.5} color={app.brand.textMuted} lineHeight={19} style={{ marginTop: 8 }}>
              {subtitle}
            </AppText>
          </div>
        </section>
        {children}
      </div>
    </AppScreen>
  );
}
