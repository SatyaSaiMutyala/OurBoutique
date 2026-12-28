import { Link } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { SHOP_CATEGORIES } from '../../../data/shop';
import { brand } from '../../../theme/tokens';

export const ALL_CATEGORY = 'all';
/** Read at render: the admin's categories. */
const pills = () => [{ id: ALL_CATEGORY, name: 'All' }, ...SHOP_CATEGORIES.map(c => ({ id: c.id as string, name: c.name }))];

/** Category switcher (current one solid plum, the rest pink tags) — the phone chips, desktop-sized. */
export function CategoryPills({ current }: { current: string }) {
  return (
    <nav aria-label="Dress categories">
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {pills().map(c => {
          const on = c.id === current;
          return (
            <li key={c.id}>
              <Link
                to={paths.shopCategory(c.id)}
                aria-current={on ? 'page' : undefined}
                className="press"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: 40,
                  padding: '0 20px',
                  borderRadius: 999,
                  background: on ? brand.plum : brand.tagBg,
                  color: on ? '#fff' : brand.tagText,
                  boxShadow: on ? '0 8px 18px rgba(110,10,94,0.22)' : 'none',
                  fontSize: 15,
                  fontWeight: on ? 600 : 500,
                  whiteSpace: 'nowrap',
                }}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
