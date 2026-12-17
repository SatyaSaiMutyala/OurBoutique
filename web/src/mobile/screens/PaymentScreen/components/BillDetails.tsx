import { useId, useState } from 'react';
import { Icon } from '../../../../components/common';
import { formatINR } from '../../../../utils/format';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { brandCard } from '../../TrackOrderScreen/ui';

export type BillLine = {
  label: string;
  amount: number;
  /** total = bold plum value · highlight = bold magenta value · discount = green "−₹" value. */
  emphasis?: 'total' | 'highlight' | 'discount';
  /** Divider above this line. */
  dividerBefore?: boolean;
};

function BillRow({ line }: { line: BillLine }) {
  const free = line.amount === 0 && !line.emphasis;
  const total = line.emphasis === 'total';
  const value = free ? 'Free' : line.emphasis === 'discount' ? `−${formatINR(line.amount)}` : formatINR(line.amount);
  const color =
    free || line.emphasis === 'discount' ? app.colors.success : total ? app.brand.plum : line.emphasis === 'highlight' ? app.brand.magenta : app.brand.text;
  return (
    <>
      {line.dividerBefore ? <div aria-hidden style={{ height: 0, borderTop: `1px dashed ${app.brand.cardBorder}`, margin: '8px 0 4px' }} /> : null}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '6px 0' }}>
        <AppText size={total ? 15.5 : 14} weight={total ? 'bold' : 'regular'} color={total ? app.brand.text : app.brand.textMuted}>
          {line.label}
        </AppText>
        <AppText size={total ? 17 : 14} weight={total || line.emphasis === 'highlight' ? 'bold' : 'semibold'} color={color} align="right">
          {value}
        </AppText>
      </div>
    </>
  );
}

/** Collapsible "Bill details" card. */
export function BillDetails({ lines, title = 'Bill details' }: { lines: BillLine[]; title?: string }) {
  const [open, setOpen] = useState(true);
  const bodyId = useId();
  return (
    <div style={brandCard({ overflow: 'hidden' })}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '14px 16px',
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          fontFamily: app.fonts.sans,
          textAlign: 'left',
        }}
      >
        <AppText as="span" family="serif" size={19} weight="bold" color={app.brand.heading}>
          {title}
        </AppText>
        <Icon
          name="chevronDown"
          size={20}
          color={app.brand.magenta}
          strokeWidth={2.2}
          style={{ transform: `rotate(${open ? 0 : -90}deg)`, transition: 'transform .22s ease' }}
        />
      </button>
      {open ? (
        <div id={bodyId} className="fade" style={{ padding: '0 16px 12px' }}>
          {lines.map(line => (
            <BillRow key={line.label} line={line} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
