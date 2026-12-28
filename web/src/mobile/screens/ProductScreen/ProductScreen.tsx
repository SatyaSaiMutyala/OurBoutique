import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon, type IconName } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import {
  discountPct,
  findProduct,
  findShopCategory,
  PRODUCTS,
  SHOP_DELIVERY_NOTE,
  type Product,
  type Size,
} from '../../../data/shop';
import { buyNowPath } from '../../../features/cart/useCheckout';
import { useCart, useWishlist } from '../../../store';
import { AppHeader, AppScreen, StickyFooter } from '../../components';
import { BoutiqueLogo, inr, PillButton, ProductCard, RatingLine, rs, SectionTitle } from '../../components/brand';
import { app } from '../../theme';
import { fadeInUp } from '../HomeScreen/components/anim';

/** Swipeable photos (scroll-snap) with dots. */
function PhotoCarousel({ product }: { product: Product }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const photos = product.photos;

  const onScroll = () => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };
  const goTo = (i: number) => {
    setIndex(i);
    const el = track.current;
    el?.scrollTo?.({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <div style={{ position: 'relative', background: app.brand.productBg, borderRadius: 16, overflow: 'hidden' }} className="fu">
      <div
        ref={track}
        onScroll={onScroll}
        className="no-scrollbar"
        aria-label={`${product.name} photos`}
        role="region"
        style={{ display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
      >
        {photos.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={`${product.name}, photo ${i + 1} of ${photos.length}`}
            style={{ flex: '0 0 100%', width: '100%', height: 340, objectFit: 'contain', scrollSnapAlign: 'center', display: 'block' }}
          />
        ))}
      </div>
      {photos.length > 1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, display: 'flex', justifyContent: 'center', gap: 6 }}>
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show photo ${i + 1} of ${photos.length}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => goTo(i)}
              style={{
                width: i === index ? 18 : 7,
                height: 7,
                padding: 0,
                border: 'none',
                borderRadius: 4,
                background: i === index ? app.brand.plum : '#D9C6D6',
                transition: 'width .2s ease',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function InfoRow({ icon, children }: { icon: IconName; children: string }) {
  return (
    <li style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: app.fonts.sans, fontSize: 13.5, color: app.brand.text }}>
      <span
        aria-hidden
        style={{ width: 30, height: 30, flex: '0 0 30px', borderRadius: 15, background: app.brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={icon} size={16} color={app.brand.plum} strokeWidth={1.9} />
      </span>
      {children}
    </li>
  );
}

const card = {
  padding: 14,
  borderRadius: 14,
  background: app.brand.lavenderCard,
  border: `1px solid ${app.brand.cardBorder}`,
  boxShadow: app.brand.cardShadow,
} as const;

function ProductDetail({ product }: { product: Product }) {
  const navigate = useNavigate();
  const { add } = useCart();
  const wishlist = useWishlist();
  const saved = wishlist.has(product.id);
  const { showError, showSuccess } = useSnackbar();
  const [size, setSize] = useState<Size | null>(null);
  const boutique = findBoutique(product.boutiqueId);
  const category = findShopCategory(product.categoryId);
  const related = [
    ...PRODUCTS.filter(p => p.categoryId === product.categoryId && p.id !== product.id),
    ...PRODUCTS.filter(p => p.categoryId !== product.categoryId),
  ].slice(0, 4);

  /** Size chosen and the dress not sold out (the server checks the stock again at checkout). */
  const canBuy = () => {
    const problem = product.stock === 0 ? `${product.name} is sold out right now.` : !size ? 'Please select a size' : null;
    if (problem) showError(problem);
    return !problem;
  };

  const addToBag = () => {
    if (!canBuy() || !size) return false;
    add(product.id, size);
    return true;
  };

  const footer = (
    <StickyFooter>
      <div style={{ display: 'flex', gap: 10 }}>
        <PillButton
          variant="outline"
          icon="bag"
          fullWidth
          style={{ flex: 1 }}
          onClick={() => {
            if (addToBag()) showSuccess(`Added to bag · Size ${size}`);
          }}
        >
          Add to Bag
        </PillButton>
        <PillButton
          fullWidth
          style={{ flex: 1 }}
          onClick={() => {
            if (!canBuy() || !size) return;
            navigate(buyNowPath(product.id, size));
          }}
        >
          Buy Now
        </PillButton>
      </div>
    </StickyFooter>
  );

  return (
    <AppScreen
      header={
        <AppHeader
          title={product.name}
          subtitle={category?.name}
          backTo={paths.shopCategory(product.categoryId)}
          right={
            <button
              type="button"
              aria-label={saved ? `Remove ${product.name} from Saved` : `Save ${product.name}`}
              aria-pressed={saved}
              onClick={() => {
                wishlist.toggle(product.id);
                showSuccess(saved ? 'Removed from Saved' : 'Saved · find it in My Account → Saved');
              }}
              className="press"
              style={{ border: 'none', background: 'transparent', padding: 4, display: 'inline-flex', cursor: 'pointer' }}
            >
              <Icon name="heart" size={24} color={app.brand.magenta} fill={saved ? app.brand.magenta : undefined} strokeWidth={2} />
            </button>
          }
        />
      }
      footer={footer}
      padding={`4px ${app.brand.gutter}px 24px`}
    >
      <PhotoCarousel product={product} />

      <section aria-label="Price" className="fu d1" style={{ marginTop: 14 }}>
        <p style={{ margin: 0, fontFamily: app.fonts.sans, fontSize: 16, lineHeight: 1.3, color: app.brand.text }}>{product.name}</p>
        <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, marginTop: 6, fontFamily: app.fonts.sans }}>
          <span style={{ fontSize: 22, fontWeight: 700, color: app.brand.text }}>{rs(product.price)}</span>
          <span style={{ fontSize: 14, color: app.brand.textMuted }}>
            MRP: <s>{inr(product.mrp)}</s>
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: app.brand.magenta }}>{discountPct(product)}% off</span>
        </div>
        <p style={{ margin: '2px 0 8px', fontFamily: app.fonts.sans, fontSize: 12, color: app.brand.textMuted }}>Inclusive of all taxes</p>
        <RatingLine rating={product.rating} reviews={String(product.reviews)} size={13.5} />
      </section>

      <section aria-labelledby="size-title" className="fu d2" style={{ marginTop: 18 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <h2 id="size-title" style={{ margin: 0, fontFamily: app.fonts.serif, fontSize: 18, fontWeight: 700, color: app.brand.heading }}>
            Select Size
          </h2>
          <span style={{ fontFamily: app.fonts.sans, fontSize: 12.5, color: app.brand.textMuted }}>{size ? `Size ${size} selected` : 'Required'}</span>
        </div>
        <div role="group" aria-labelledby="size-title" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
          {product.sizes.map(s => {
            const on = s === size;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                aria-label={`Size ${s}`}
                onClick={() => setSize(s)}
                className="press"
                style={{
                  minWidth: 50,
                  height: 40,
                  padding: '0 12px',
                  borderRadius: 999,
                  border: `1.5px solid ${on ? app.brand.plum : app.brand.cardBorder}`,
                  background: on ? app.brand.plum : '#fff',
                  color: on ? '#fff' : app.brand.text,
                  fontFamily: app.fonts.sans,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      </section>

      {boutique && (
        <section aria-label="Seller" className="fu d3" style={{ ...card, marginTop: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
          <BoutiqueLogo name={boutique.name} size={50} />
          <div style={{ flex: 1, minWidth: 0, fontFamily: app.fonts.sans }}>
            <div style={{ fontSize: 12, color: app.brand.textMuted }}>Sold by</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: app.brand.text }}>{boutique.name}</div>
            <div style={{ fontSize: 12, color: app.brand.textMuted }}>{boutique.area}, Hyderabad</div>
          </div>
          <PillButton
            to={paths.boutique(boutique.id)}
            variant="outline"
            size="sm"
            ariaLabel={`Explore ${boutique.name}`}
            style={{ height: 30, fontSize: 12.5, padding: '0 10px', gap: 4 }}
          >
            Explore Store
          </PillButton>
        </section>
      )}

      <section aria-labelledby="details-title" className="fu d4" style={{ marginTop: 18 }}>
        <h2 id="details-title" style={{ margin: '0 0 8px', fontFamily: app.fonts.serif, fontSize: 18, fontWeight: 700, color: app.brand.heading }}>
          Product Details
        </h2>
        <p style={{ margin: 0, fontFamily: app.fonts.sans, fontSize: 13.5, lineHeight: 1.5, color: app.brand.text }}>{product.description}</p>
        <p style={{ margin: '6px 0 12px', fontFamily: app.fonts.sans, fontSize: 13.5, color: app.brand.text }}>
          <span style={{ color: app.brand.textMuted }}>Fabric:</span> {product.fabric}
        </p>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <InfoRow icon="truck">{SHOP_DELIVERY_NOTE}</InfoRow>
          <InfoRow icon="shieldCheck">Easy 7-day returns &amp; exchange</InfoRow>
          <InfoRow icon="wallet">No platform fee · pay securely online</InfoRow>
        </ul>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title" style={{ marginTop: 22 }}>
          <SectionTitle id="related-title" viewAllTo={paths.shopCategory(product.categoryId)}>
            You may also like
          </SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} className={fadeInUp(i + 1)} />
            ))}
          </div>
        </section>
      )}
    </AppScreen>
  );
}

/** Product page (not in the design images; built in the same language). */
export function ProductScreen() {
  const { productId } = useParams();
  const product = findProduct(productId);
  if (!product) {
    return (
      <AppScreen header={<AppHeader title="Product not found" backTo={paths.shop} />} padding="40px 24px">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <span style={{ width: 64, height: 64, borderRadius: 32, background: app.brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="hanger" size={30} color={app.brand.plum} strokeWidth={1.8} />
          </span>
          <h2 style={{ margin: 0, fontFamily: app.fonts.serif, fontSize: 20, fontWeight: 700, color: app.brand.heading }}>This dress is no longer available</h2>
          <p style={{ margin: 0, fontFamily: app.fonts.sans, fontSize: 14, color: app.brand.textMuted }}>It may have sold out. Have a look at our other dresses.</p>
          <PillButton to={paths.shopCategory('all')}>Browse dresses</PillButton>
          <Link to={paths.shop} style={{ fontFamily: app.fonts.sans, fontSize: 14, color: app.brand.magenta }}>
            Back to Shop
          </Link>
        </div>
      </AppScreen>
    );
  }
  // Keyed: a "You may also like" tap resets the size and the carousel.
  return <ProductDetail key={product.id} product={product} />;
}
