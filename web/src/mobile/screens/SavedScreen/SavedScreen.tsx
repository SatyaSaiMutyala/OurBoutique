import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { useBooking, useSavedBoutiques, useWishlist } from '../../../store';
import { AppHeader, AppScreen } from '../../components';
import { PillButton, ProductCard } from '../../components/brand';
import { app } from '../../theme';
import { fadeInUp } from '../HomeScreen/components/anim';
import { TailorRow } from '../TailoringScreen/components/TailorRow';

const sectionTitle = { margin: '6px 0 10px', fontFamily: app.fonts.serif, fontSize: 18, fontWeight: 700, color: app.brand.heading } as const;

/** "Saved" (/saved): dresses hearted on product screens and boutiques saved on boutique screens (Account → Saved tile). */
export function SavedScreen() {
  const { products } = useWishlist();
  const { boutiques } = useSavedBoutiques();
  const { selectBoutique } = useBooking();
  const n = products.length;
  const b = boutiques.length;
  const subtitle = [n ? `${n} dress${n === 1 ? '' : 'es'}` : '', b ? `${b} boutique${b === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ');
  return (
    <AppScreen
      header={<AppHeader title="Saved" subtitle={subtitle || undefined} backTo={paths.account()} />}
      padding={`4px ${app.brand.gutter}px 24px`}
    >
      {n > 0 && (
        <section aria-labelledby={b > 0 ? 'saved-dresses-title' : undefined}>
          {b > 0 && (
            <h2 id="saved-dresses-title" style={sectionTitle}>
              Saved dresses
            </h2>
          )}
          <ul aria-label="Saved dresses" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            {products.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} className={fadeInUp(i + 1)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {b > 0 && (
        <section aria-labelledby="saved-boutiques-title" style={{ marginTop: n ? 20 : 0 }}>
          <h2 id="saved-boutiques-title" style={sectionTitle}>
            Saved boutiques
          </h2>
          <ul aria-label="Saved boutiques" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {boutiques.map((boutique, i) => (
              <li key={boutique.id}>
                <TailorRow boutique={boutique} divider={i > 0} className={fadeInUp(i + 1)} onSelect={() => selectBoutique(boutique.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {n === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', paddingTop: b ? 20 : 36 }}>
          <span style={{ width: 64, height: 64, borderRadius: 32, background: app.brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="heart" size={30} color={app.brand.plum} strokeWidth={1.8} />
          </span>
          <h2 style={{ margin: 0, fontFamily: app.fonts.serif, fontSize: 20, fontWeight: 700, color: app.brand.heading }}>No saved dresses yet</h2>
          <p style={{ margin: 0, fontFamily: app.fonts.sans, fontSize: 14, color: app.brand.textMuted }}>
            {b ? 'Tap the heart on any dress to keep it here for later.' : 'Tap the heart on any dress or boutique to keep it here for later.'}
          </p>
          <PillButton to={paths.shopCategory('all')}>Browse dresses</PillButton>
        </div>
      )}
    </AppScreen>
  );
}
