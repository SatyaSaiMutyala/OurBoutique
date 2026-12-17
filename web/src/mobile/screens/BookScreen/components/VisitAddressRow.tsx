import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = { address: string; label?: string; onChange: () => void };

/** Pin · "Visit address" + full address · "Change" link. */
export function VisitAddressRow({ address, label, onChange }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px' }}>
      <Icon name="mapPin" size={22} color={app.brand.magenta} fill={app.brand.magenta} strokeWidth={1.2} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText as="h2" size={14.5} weight="bold" color={app.brand.heading}>
          Visit address{label ? ` · ${label}` : ''}
        </AppText>
        <AppText size={12.5} color="textMuted">
          {address}
        </AppText>
      </div>
      <button
        type="button"
        onClick={onChange}
        aria-label="Change visit address"
        className="press"
        style={{ background: 'none', border: 'none', padding: 6, margin: -6, cursor: 'pointer' }}
      >
        <AppText as="span" size={13} weight="bold" color={app.brand.magenta}>
          Change
        </AppText>
      </button>
    </div>
  );
}
