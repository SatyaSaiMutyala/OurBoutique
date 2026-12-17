import { Link } from 'react-router-dom';
import { paths } from '../../../../constants/routes';
import { lookbookTiles } from '../../../../data/campaign';
import { findLook } from '../../../../data/looks';
import { useBooking } from '../../../../store';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** Masonry lookbook (2 columns, 3 on tablets). Each look starts a booking with it as the reference photo. */
export function LookbookGrid({ columns }: { columns: number }) {
  const { startFromLook } = useBooking();
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoRows: 150, gridAutoFlow: 'dense', gap: 10 }}>
      {lookbookTiles.map((t, i) => {
        const look = findLook(t.lookId);
        if (!look) return null;
        return (
          <Link
            key={t.lookId}
            to={paths.book}
            onClick={() => startFromLook(look.id)}
            aria-label={`${t.title} — get this stitched`}
            className={`press fu d${Math.min(i + 1, 9)}`}
            style={{
              position: 'relative',
              display: 'block',
              overflow: 'hidden',
              borderRadius: 14,
              boxShadow: app.brand.cardShadow,
              gridColumn: `span ${t.colSpan}`,
              gridRow: `span ${t.rowSpan}`,
              textDecoration: 'none',
            }}
          >
            <img
              src={look.image}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
            />
            <span
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                padding: '28px 10px 10px',
                background: 'linear-gradient(180deg, rgba(74,8,64,0) 0%, rgba(74,8,64,0.85) 100%)',
              }}
            >
              <AppText as="span" size={13} weight="bold" color="white" lines={1} style={{ display: 'block' }}>
                {t.title}
              </AppText>
              <AppText as="span" size={11.5} color="whiteMuted" style={{ display: 'block' }}>
                Get this stitched →
              </AppText>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
