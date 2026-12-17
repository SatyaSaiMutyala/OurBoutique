import { Box } from '@mui/material';
import { useId } from 'react';
import { Link } from 'react-router-dom';
import { BoutiqueLogo, LocationLine, RatingLine, TagChip } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { POPULAR_SEARCHES } from '../../../data/search';
import type { Boutique, StyleCategory } from '../../../types/models';
import { brand, colors } from '../../../theme/tokens';
import { serifHeading, visuallyHidden } from './ui';

export const SEARCH_LABEL = 'Search boutiques, dresses and styles';

/** Big rounded search field; the query lives in the URL (`?q=`). */
export function SearchField({ value, onChange }: { value: string; onChange: (q: string) => void }) {
  const inputId = useId();
  return (
    <form role="search" aria-label="Site search" onSubmit={e => e.preventDefault()} style={{ margin: 0 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          height: 62,
          padding: '0 10px 0 24px',
          borderRadius: 999,
          border: `1.5px solid ${brand.cardBorder}`,
          background: '#fff',
          boxShadow: '0 10px 30px rgba(110,10,94,0.08)',
        }}
      >
        <Icon name="search" size={24} color={brand.plum} strokeWidth={2} />
        <label htmlFor={inputId} style={visuallyHidden}>
          {SEARCH_LABEL}
        </label>
        <input
          id={inputId}
          type="search"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="Search boutiques, dresses, styles…"
          enterKeyHint="search"
          style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: 17.5, color: colors.text }}
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onChange('')}
            style={{ border: 'none', background: brand.chipTile, borderRadius: 999, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <Icon name="close" size={18} color={brand.plum} strokeWidth={2.2} />
          </button>
        )}
      </div>
    </form>
  );
}

/** "Popular searches" pills. */
export function SuggestionChips({ label, onPick }: { label: string; onPick: (q: string) => void }) {
  return (
    <div>
      <h2 style={{ ...serifHeading(20), marginBottom: 12 }}>{label}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {POPULAR_SEARCHES.map(p => (
          <button
            key={p}
            type="button"
            onClick={() => onPick(p)}
            className="press"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              height: 40,
              padding: '0 18px',
              borderRadius: 999,
              border: `1px solid ${brand.cardBorder}`,
              background: brand.tagBg,
              color: brand.tagText,
              fontFamily: 'inherit',
              fontSize: 15,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Icon name="search" size={14} color={brand.tagText} strokeWidth={2} />
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Tailors / boutiques result cards (3 across). */
export function BoutiqueResults({ items }: { items: Boutique[] }) {
  return (
    <Box
      component="ul"
      sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5 }}
    >
      {items.map((b, i) => (
        <li key={b.id} className={`fu d${Math.min(i + 1, 9)}`}>
          <Link
            to={paths.boutique(b.id)}
            className="card-h"
            style={{
              height: '100%',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '16px 18px',
              borderRadius: 18,
              background: '#fff',
              border: `1px solid ${brand.cardBorder}`,
              boxShadow: brand.cardShadow,
              color: colors.text,
            }}
          >
            <BoutiqueLogo name={b.name} size={58} />
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 16.5, fontWeight: 700 }}>{b.name}</span>
              <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={13} />
              <LocationLine size={13}>{`${b.area}, Hyderabad`}</LocationLine>
              <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                {b.tags.map(t => (
                  <TagChip key={t}>{t}</TagChip>
                ))}
              </span>
            </span>
            <Icon name="chevronRight" size={22} color={brand.magenta} strokeWidth={2} />
          </Link>
        </li>
      ))}
    </Box>
  );
}

/** Tailoring style tiles → Book Tailor filtered by that style. */
export function StyleResults({ items }: { items: StyleCategory[] }) {
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: 'repeat(4, minmax(0, 1fr))', lg: 'repeat(6, minmax(0, 1fr))' }, gap: 2 }}>
      {items.map((s, i) => (
        <li key={s.id} className={`fu d${Math.min(i + 1, 9)}`}>
          <Link
            to={paths.tailoringFor(s.id)}
            className="card-h"
            style={{ display: 'flex', flexDirection: 'column', borderRadius: 16, overflow: 'hidden', background: '#F7EFEA', boxShadow: brand.cardShadow, color: colors.text }}
          >
            <img src={s.image} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }} />
            <span style={{ padding: '10px 8px', textAlign: 'center', fontSize: 15, fontWeight: 600, background: '#FBF6F3' }}>{s.name}</span>
          </Link>
        </li>
      ))}
    </Box>
  );
}
