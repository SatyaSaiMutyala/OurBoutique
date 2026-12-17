import { Link } from 'react-router-dom';
import { BRAND_NAME } from '../../data/site';
import { paths } from '../../constants/routes';
import { v2Images } from '../../mobile/assetsV2';

type Props = { size?: 'md' | 'sm'; onClick?: () => void };

/** The redesign's logo artwork (web/design/mobile-v2) — same image as the app header. */
export function BrandLogo({ size = 'md', onClick }: Props) {
  const height = size === 'md' ? 56 : 44;
  return (
    <Link
      to={paths.home}
      onClick={onClick}
      aria-label={`${BRAND_NAME} home`}
      style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}
    >
      <img src={v2Images.logo} alt={BRAND_NAME} style={{ height, width: 'auto', display: 'block', mixBlendMode: 'multiply' }} />
    </Link>
  );
}
