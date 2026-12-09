import { useState, type CSSProperties, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { stitchOptions } from '../../../data/categories';
import { DEFAULT_AREA, stitchOptionStyle, visitOptions, type StitchOption, type VisitOption } from '../../../data/home';
import { colors, gradients, shadows } from '../../../theme/tokens';

const fieldStyle = (basis: number, divider: boolean): CSSProperties => ({
  flex: `1 1 ${basis}px`,
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  padding: '8px 14px',
  borderRight: divider ? `1px solid ${colors.border}` : undefined,
  minWidth: 0,
});

const labelStyle: CSSProperties = { fontSize: 12, color: colors.textMuted, fontWeight: 600 };

const controlStyle: CSSProperties = {
  border: 'none',
  fontSize: 15,
  fontWeight: 700,
  color: colors.text,
  background: 'transparent',
  fontFamily: 'inherit',
  padding: 0,
  width: '100%',
  minWidth: 0,
};

/** Hero search card: What to stitch · Area · Home visit · Find tailors → Boutiques page. */
export function HeroSearchForm() {
  const navigate = useNavigate();
  const [stitch, setStitch] = useState<StitchOption>(stitchOptions[0]);
  const [area, setArea] = useState(DEFAULT_AREA);
  const [visit, setVisit] = useState<VisitOption>(visitOptions[0]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams({ style: stitchOptionStyle[stitch] });
    if (visit === 'Today') params.set('visit', 'today');
    navigate(`${paths.boutiques}?${params.toString()}`);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="fu d2"
      role="search"
      aria-label="Find tailors near you"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 0,
        background: colors.white,
        borderRadius: 18,
        padding: 8,
        boxShadow: shadows.floating,
        maxWidth: 620,
      }}
    >
      <label style={fieldStyle(150, true)}>
        <span style={labelStyle}>What to stitch</span>
        <select value={stitch} onChange={e => setStitch(e.target.value as StitchOption)} style={controlStyle}>
          {stitchOptions.map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label style={fieldStyle(150, true)}>
        <span style={labelStyle}>Area</span>
        <input type="text" value={area} onChange={e => setArea(e.target.value)} aria-label="Area" style={controlStyle} />
      </label>
      <label style={fieldStyle(120, false)}>
        <span style={labelStyle}>Home visit</span>
        <select value={visit} onChange={e => setVisit(e.target.value as VisitOption)} style={controlStyle}>
          {visitOptions.map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="press shine"
        style={{
          flex: '1 1 160px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          minHeight: 56,
          border: 'none',
          borderRadius: 12,
          background: gradients.primaryButton,
          color: colors.white,
          fontSize: 16,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        <Icon name="search" size={18} color={colors.white} strokeWidth={2.2} />
        Find tailors
      </button>
    </form>
  );
}
