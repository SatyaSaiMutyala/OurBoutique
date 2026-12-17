import { app } from '../../theme';

/** Round brand mark (design: "Sri Varshini Fashions" — dark disc, gold crown, gold serif name). */
export function BoutiqueLogo({ name, size = 66 }: { name: string; size?: number }) {
  const words = name.replace(/\b(Boutique|Studio|Hub|Tailors?)\b/g, '').trim().split(/\s+/);
  const first = words.slice(0, 2).join(' ') || name;
  const rest = name.slice(name.indexOf(first) + first.length).trim();
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        flex: `0 0 ${size}px`,
        borderRadius: '50%',
        background: 'radial-gradient(circle at 50% 40%, #4A2A12 0%, #2E1806 75%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#E8C36A',
        fontFamily: app.fonts.serif,
        textAlign: 'center',
        lineHeight: 1.05,
        boxShadow: 'inset 0 0 0 2px rgba(232,195,106,0.25)',
      }}
    >
      <svg width={size * 0.3} height={size * 0.2} viewBox="0 0 24 16" fill="#E8C36A">
        <path d="M2 14h20l-2-10-5 5-3-7-3 7-5-5z" />
      </svg>
      <span style={{ fontSize: size * 0.17, fontWeight: 600, marginTop: 1, padding: '0 4px' }}>{first}</span>
      {rest ? <span style={{ fontSize: size * 0.12, padding: '0 4px' }}>{rest}</span> : null}
    </span>
  );
}
