import { useId, useState } from 'react';
import { Icon } from '../../../../components/common';
import { formatINR } from '../../../../utils/format';
import { AppText } from '../../../components';
import { app } from '../../../theme';

export type BillLine = {
  label: string;
  amount: number;
  /** total = bold value · highlight = bold brand value · discount = green "−₹" value. */
  emphasis?: 'total' | 'highlight' | 'discount';
  /** Divider above this line. */
  dividerBefore?: boolean;
};

function BillRow({ line }: { line: BillLine }) {
  const free = line.amount === 0 && !line.emphasis;
  const value = free ? 'Free' : line.emphasis === 'discount' ? `−${formatINR(line.amount)}` : formatINR(line.amount);
  const color = free || line.emphasis === 'discount' ? 'success' : line.emphasis === 'highlight' ? 'primary' : 'text';
  return (
    <>
      {line.dividerBefore ? <div aria-hidden style={{ height: 1, background: app.colors.border, margin: '6px 0' }} /> : null}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '6px 0' }}>
        <AppText size={14.5} color="textBody">
          {line.label}
        </AppText>
        <AppText size={14.5} weight={line.emphasis === 'total' || line.emphasis === 'highlight' ? 'bold' : 'semibold'} color={color} align="right">
          {value}
        </AppText>
      </div>
    </>
  );
}

/** White collapsible "Bill details" band (the app's BillDetails). */
export function BillDetails({ lines, title = 'Bill details' }: { lines: BillLine[]; title?: string }) {
  const [open, setOpen] = useState(true);
  const bodyId = useId();
  return (
    <div style={{ background: app.colors.surface }}>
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
        <AppText as="span" size={15} weight="bold">
          {title}
        </AppText>
        <Icon
          name="chevronDown"
          size={18}
          color={app.colors.primary}
          strokeWidth={2}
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
