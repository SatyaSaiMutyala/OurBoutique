import { Link } from 'react-router-dom';
import { BRAND_NAME } from '../../data/site';
import { paths } from '../../constants/routes';
import { colors, fonts } from '../../theme/tokens';
import { Icon } from '../common/Icon';

type Props = { size?: 'md' | 'sm'; light?: boolean; onClick?: () => void };

/** Hanger icon + "My Style Boutique" in Great Vibes. */
export function BrandLogo({ size = 'md', light, onClick }: Props) {
  const color = light ? colors.white : colors.primaryDeep;
  return (
    <Link
      to={paths.home}
      onClick={onClick}
      aria-label={`${BRAND_NAME} home`}
      style={{ display: 'flex', alignItems: 'center', gap: 8, color, flexShrink: 0 }}
    >
      <Icon name="hanger" size={size === 'md' ? 28 : 24} color={color} strokeWidth={1.8} />
      <span style={{ fontFamily: fonts.script, fontSize: size === 'md' ? 34 : 28, lineHeight: 1, whiteSpace: 'nowrap' }}>
        {BRAND_NAME}
      </span>
    </Link>
  );
}
