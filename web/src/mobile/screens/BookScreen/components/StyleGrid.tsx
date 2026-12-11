import { useMediaQuery } from '@mui/material';
import { StyleOptionCard } from './StyleOptionCard';
import { TABLET_QUERY } from './tokens';

type Option = { label: string; path: string };
type Props = { label: string; options: readonly Option[]; value: number; onChange: (index: number) => void };

/** 4 option cards per row on phones, 6 on tablets (more — not bigger — cards). */
export function StyleGrid({ label, options, value, onChange }: Props) {
  const tablet = useMediaQuery(TABLET_QUERY, { noSsr: true });
  return (
    <div
      role="radiogroup"
      aria-label={label}
      style={{ display: 'grid', gridTemplateColumns: `repeat(${tablet ? 6 : 4}, minmax(0, 1fr))`, gap: 10 }}
    >
      {options.map((o, i) => (
        <StyleOptionCard key={o.label} label={o.label} path={o.path} selected={i === value} onClick={() => onChange(i)} />
      ))}
    </div>
  );
}
