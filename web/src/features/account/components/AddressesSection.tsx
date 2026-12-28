import { useState } from 'react';
import { Box } from '@mui/material';
import { Card, Icon, Tag, type IconName } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { GridContainer, GridItem } from '../../../components/layout';
import { brand, colors } from '../../../theme/tokens';
import type { Address } from '../../../types/models';
import { newId } from './accountUtils';
import { AddressDialog } from './AddressDialog';
import { Panel } from './Panel';

type Props = {
  addresses: Address[];
  /** Adds (isNew) or updates; null when it couldn't be saved (the snackbar says why). */
  onSave: (address: Address, isNew: boolean) => Promise<Address | null>;
  onSetDefault: (id: string) => Promise<boolean>;
  onRemove: (id: string) => Promise<boolean>;
};

type Editing = { address: Address; isNew: boolean } | null;

const LABEL_ICON: Record<Address['label'], IconName> = { Home: 'home', Work: 'store', Other: 'mapPin' };

const textButton = {
  border: 'none',
  background: 'transparent',
  padding: 0,
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  color: brand.magenta,
} as const;

const blank = (): Address => ({ id: newId('addr'), label: 'Home', line1: '', area: '', city: 'Hyderabad', pincode: '' });

/** /account/addresses — saved addresses with Add / Edit / Set default / Delete. */
export function AddressesSection({ addresses, onSave, onSetDefault, onRemove }: Props) {
  const { showSuccess } = useSnackbar();
  const [editing, setEditing] = useState<Editing>(null);

  // Saved to the account; the first address ever saved becomes the default (the API decides).
  const save = async (a: Address) => {
    const isNew = !addresses.some(x => x.id === a.id);
    if (!(await onSave(a, isNew))) return;
    showSuccess(isNew ? 'Address added' : 'Address updated');
    setEditing(null);
  };

  const setDefault = async (id: string) => {
    if (await onSetDefault(id)) showSuccess('Default address updated');
  };

  const remove = async (id: string) => {
    if (await onRemove(id)) showSuccess('Address deleted');
  };

  return (
    <Panel
      title="Addresses"
      className="fu d1"
      action={
        <button
          type="button"
          style={{ ...textButton, display: 'inline-flex', alignItems: 'center', gap: 4 }}
          onClick={() => setEditing({ address: blank(), isNew: true })}
        >
          <Icon name="plus" size={16} />
          Add address
        </button>
      }
    >
      <Box sx={{ p: { xs: 2, sm: 2.75 } }}>
        <GridContainer spacing={2.5} component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {addresses.map((a, i) => (
            <GridItem key={a.id} size={{ xs: 12, sm: 6 }} component="li">
              <Card
                className={`fu d${Math.min(i + 1, 9)} lift`}
                sx={{
                  p: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  borderRadius: '18px',
                  borderColor: a.isDefault ? brand.plum : brand.cardBorder,
                  background: a.isDefault ? brand.lavenderCard : colors.white,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: brand.chipTile,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={LABEL_ICON[a.label]} size={19} strokeWidth={1.9} color={brand.plum} />
                  </span>
                  <b style={{ fontSize: 16, flex: 1 }}>{a.label}</b>
                  {a.isDefault && (
                    <Tag tone="success" icon="check" style={{ fontSize: 12 }}>
                      Default
                    </Tag>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: colors.textBody, flex: 1 }}>
                  {a.line1}, {a.area}
                  <br />
                  {a.city} – {a.pincode}
                </p>
                <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    style={textButton}
                    onClick={() => setEditing({ address: a, isNew: false })}
                    aria-label={`Edit ${a.label} address`}
                  >
                    Edit
                  </button>
                  {!a.isDefault && (
                    <>
                      <button type="button" style={textButton} onClick={() => setDefault(a.id)} aria-label={`Set ${a.label} address as default`}>
                        Set default
                      </button>
                      <button
                        type="button"
                        style={{ ...textButton, color: colors.textMuted }}
                        onClick={() => remove(a.id)}
                        aria-label={`Delete ${a.label} address`}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </Card>
            </GridItem>
          ))}
        </GridContainer>
      </Box>
      {editing && (
        <AddressDialog address={editing.address} isNew={editing.isNew} onClose={() => setEditing(null)} onSave={save} />
      )}
    </Panel>
  );
}
