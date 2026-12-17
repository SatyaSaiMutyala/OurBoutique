import { useState } from 'react';
import { discountPct, type Product } from '../../../data/shop';
import { brand } from '../../../theme/tokens';

/** Large product photo with a thumbnail rail when there is more than one photo. */
export function ProductGallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const photos = product.photos;
  const many = photos.length > 1;
  const off = discountPct(product);
  return (
    <div style={{ display: 'flex', gap: 16, position: 'sticky', top: 96 }} className="fu">
      {many && (
        <div role="group" aria-label="Product photos" style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: '0 0 84px' }}>
          {photos.map((src, i) => {
            const on = i === index;
            return (
              <button
                key={src}
                type="button"
                aria-label={`Show photo ${i + 1} of ${photos.length}`}
                aria-pressed={on}
                onClick={() => setIndex(i)}
                className="press"
                style={{
                  padding: 0,
                  width: 84,
                  height: 104,
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: `2px solid ${on ? brand.plum : brand.cardBorder}`,
                  background: brand.productBg,
                  cursor: 'pointer',
                  opacity: on ? 1 : 0.75,
                }}
              >
                <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </button>
            );
          })}
        </div>
      )}
      <div
        style={{
          position: 'relative',
          flex: 1,
          minWidth: 0,
          borderRadius: 24,
          overflow: 'hidden',
          background: brand.productBg,
          border: `1px solid ${brand.cardBorder}`,
          boxShadow: brand.cardShadow,
        }}
      >
        {off > 0 && (
          <span
            style={{
              position: 'absolute',
              top: 18,
              left: 18,
              padding: '6px 14px',
              borderRadius: 999,
              background: brand.badge,
              color: '#fff',
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {off}% OFF
          </span>
        )}
        <img
          key={photos[index]}
          src={photos[index]}
          alt={`${product.name}${many ? `, photo ${index + 1} of ${photos.length}` : ''}`}
          className="fu"
          style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'contain', display: 'block' }}
        />
      </div>
    </div>
  );
}
