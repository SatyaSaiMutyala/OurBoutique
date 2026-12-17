import { Link } from 'react-router-dom';
import { app } from '../../theme';

/** Square category photo with its name on a soft strip (design: "Customise by Category" / "Shop by Category"). */
export function CategoryTile({ name, image, to, className }: { name: string; image: string; to: string; className?: string }) {
  return (
    <Link
      to={to}
      className={`press ${className ?? ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 12,
        overflow: 'hidden',
        background: '#F7EFEA',
        boxShadow: app.brand.cardShadow,
        textDecoration: 'none',
        minWidth: 0,
      }}
    >
      <img src={image} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '1 / 0.97', objectFit: 'cover', display: 'block' }} />
      <span
        style={{
          padding: '7px 4px 8px',
          textAlign: 'center',
          fontFamily: app.fonts.sans,
          fontSize: 13.5,
          fontWeight: 500,
          color: app.brand.text,
          background: '#FBF6F3',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {name}
      </span>
    </Link>
  );
}
