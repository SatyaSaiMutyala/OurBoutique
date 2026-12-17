import { Icon } from '../../../../components/common';
import { app } from '../../../theme';

/** "🛡 Verified Tailor" — navy filled shield with a white check (design 02). */
export function VerifiedLine({ label = 'Verified Tailor', size = 14.5 }: { label?: string; size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: app.fonts.sans, fontSize: size, color: app.brand.text }}>
      <Icon name="shieldCheck" size={size + 2} color="#fff" fill={app.brand.verified} strokeWidth={2.2} />
      <span>{label}</span>
    </div>
  );
}
