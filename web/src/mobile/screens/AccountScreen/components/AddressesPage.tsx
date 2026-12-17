import { useState } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { newId } from '../../../../features/account/components/accountUtils';
import { AddressDialog } from '../../../../features/account/components/AddressDialog';
import { useAddresses } from '../../../../store';
import type { Address } from '../../../../types/models';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { AppSection } from './AppSection';
import { DashedAddButton } from './DashedAddButton';
import { IconTile } from './IconTile';
import { SectionScreen } from './SectionScreen';
import { SmallButton } from './SmallButton';

type Editing = { address: Address; isNew: boolean } | null;

const LABEL_ICON: Record<Address['label'], IconName> = { Home: 'home', Work: 'store', Other: 'mapPin' };

const blank = (): Address => ({ id: newId('addr'), label: 'Home', line1: '', area: '', city: 'Hyderabad', pincode: '' });

/** /account/addresses — saved addresses with Add / Edit / Set default / Delete. */
export function AddressesPage() {
  const { showSuccess } = useSnackbar();
  const { addresses: list, setAddresses: setList } = useAddresses();
  const [editing, setEditing] = useState<Editing>(null);

  const save = (a: Address) => {
    const exists = list.some(x => x.id === a.id);
    // The first address ever saved becomes the default.
    setList(exists ? list.map(x => (x.id === a.id ? a : x)) : [...list, { ...a, isDefault: list.length === 0 }]);
    showSuccess(exists ? 'Address updated' : 'Address added');
    setEditing(null);
  };

  const setDefault = (id: string) => {
    setList(list.map(a => ({ ...a, isDefault: a.id === id })));
    showSuccess('Default address updated');
  };

  const remove = (id: string) => {
    setList(list.filter(a => a.id !== id));
    showSuccess('Address deleted');
  };

  return (
    <SectionScreen title="Saved addresses" subtitle="Where the tailor visits & delivers">
      <AppSection first padded={false} animateIndex={1}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {list.map((a, i) => (
            <li
              key={a.id}
              style={{
                display: 'flex',
                gap: 14,
                padding: '14px',
                borderTop: i > 0 ? `1px solid ${app.brand.divider}` : undefined,
                background: a.isDefault ? app.brand.lavenderCard : '#fff',
              }}
            >
              <IconTile icon={LABEL_ICON[a.label]} size={42} radius={12} iconSize={21} tint={a.isDefault ? '#fff' : undefined} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AppText as="h2" size={15} weight="bold" color={app.brand.text}>
                    {a.label}
                  </AppText>
                  {a.isDefault && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        padding: '3px 8px',
                        borderRadius: 20,
                        background: app.colors.successTint,
                      }}
                    >
                      <Icon name="check" size={11} color={app.colors.success} strokeWidth={3} />
                      <AppText as="span" size={11} weight="bold" color="success">
                        Default
                      </AppText>
                    </span>
                  )}
                </div>
                <AppText size={13} color="textBody" lineHeight={19} style={{ marginTop: 2 }}>
                  {a.line1}, {a.area}
                  <br />
                  {a.city} – {a.pincode}
                </AppText>
                <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 10 }}>
                  <SmallButton onClick={() => setEditing({ address: a, isNew: false })} ariaLabel={`Edit ${a.label} address`}>
                    Edit
                  </SmallButton>
                  {!a.isDefault && (
                    <>
                      <SmallButton onClick={() => setDefault(a.id)} ariaLabel={`Set ${a.label} address as default`}>
                        Set default
                      </SmallButton>
                      <SmallButton variant="muted" onClick={() => remove(a.id)} ariaLabel={`Delete ${a.label} address`}>
                        Delete
                      </SmallButton>
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
          {list.length === 0 && (
            <li style={{ padding: '16px' }}>
              <AppText size={13} color="textMuted">
                No saved addresses yet.
              </AppText>
            </li>
          )}
        </ul>
      </AppSection>
      <AppSection card={false} animateIndex={2}>
        <DashedAddButton label="Add address" onClick={() => setEditing({ address: blank(), isNew: true })} />
      </AppSection>
      {editing && <AddressDialog address={editing.address} isNew={editing.isNew} onClose={() => setEditing(null)} onSave={save} />}
    </SectionScreen>
  );
}
