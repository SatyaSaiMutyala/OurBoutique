import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { useBooking } from '../../../store';
import type { Look } from '../../../types/models';

type Props = {
  look: Look;
  /** Overlay title (defaults to the look's title). */
  title?: string;
  /** Title font size; the Festive lookbook uses the inherited size. */
  titleSize?: number;
  /** Entrance delay class d1…d9. */
  delay?: number;
  /** Grid placement (masonry spans). */
  style?: CSSProperties;
};

/**
 * Style-inspiration tile (`.look` hover zoom + `.ov` overlay). "Get this stitched →" starts a booking
 * with this look as the reference photo and opens the booking page.
 */
export function LookCard({ look, title = look.title, titleSize, delay, style }: Props) {
  const { startFromLook } = useBooking();
  return (
    <Link
      to={paths.book}
      onClick={() => startFromLook(look.id)}
      className={`look fu${delay ? ` d${delay}` : ''}`}
      style={style}
    >
      <img
        src={look.image}
        alt={`Woman wearing ${title}`}
        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
      />
      <div className="ov">
        <b style={titleSize ? { fontSize: titleSize } : undefined}>{title}</b>
        <div style={{ fontSize: 13, opacity: 0.9 }}>Get this stitched →</div>
      </div>
    </Link>
  );
}
