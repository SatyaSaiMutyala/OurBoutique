import { useId, useState } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { useAddresses } from '../../../store';
import { brand, colors, fonts } from '../../../theme/tokens';
import type { Address } from '../../../types/models';
import { AddressDialog } from '../../account/components/AddressDialog';
import { blankAddress } from '../../account/components/accountUtils';

type Props = {
  open: boolean;
  /** Address currently used for the visit. */
  selectedId: string | undefined;
  onClose: () => void;
  onSelect: (addressId: string) => void;
};

/**
 * "Where should the tailor visit?" — pick one of the saved addresses (Account → Addresses)
 * or add a new one (same dialog as checkout / account; it is saved to the address book too).
 * Used by the desktop booking page and the phone Book Appointment step.
 */
export function VisitAddressDialog({ open, selectedId, onClose, onSelect }: Props) {
  const titleId = useId();
  const { addresses, setAddresses } = useAddresses();
  const { showSuccess } = useSnackbar();
  const [adding, setAdding] = useState<Address | null>(null);

  const choose = (a: Address) => {
    onSelect(a.id);
    onClose();
    showSuccess(`Tailor will visit your ${a.label.toLowerCase()} address`);
  };

  const saveNew = (a: Address) => {
    setAddresses([...addresses, { ...a, isDefault: addresses.length === 0 }]);
    setAdding(null);
    choose(a);
  };

  return (
    <>
      <Dialog
        open={open && !adding}
        onClose={onClose}
        aria-labelledby={titleId}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { sx: { borderRadius: '22px', m: { xs: 2, sm: 4 }, width: { xs: 'calc(100% - 32px)', sm: undefined } } } }}
      >
        <DialogTitle id={titleId} sx={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: 24, color: brand.heading }}>
          Visit address
        </DialogTitle>
        <DialogContent>
          <div role="radiogroup" aria-labelledby={titleId} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {addresses.map(a => {
              const on = a.id === selectedId;
              return (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={`${a.label}: ${a.line1}, ${a.area}`}
                  onClick={() => choose(a)}
                  className="press"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '14px 16px',
                    borderRadius: 16,
                    border: `1.5px solid ${on ? brand.magenta : brand.cardBorder}`,
                    background: on ? brand.lavenderCard : colors.white,
                    textAlign: 'left',
                    cursor: 'pointer',
                    font: 'inherit',
                    color: colors.text,
                  }}
                >
                  <Icon name={a.label === 'Work' ? 'store' : 'home'} size={22} color={brand.plum} strokeWidth={1.9} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15.5 }}>
                      {a.label}
                      {a.isDefault && (
                        <span style={{ fontSize: 11.5, fontWeight: 600, color: brand.tagText, background: brand.tagBg, borderRadius: 999, padding: '2px 8px' }}>
                          Default
                        </span>
                      )}
                    </span>
                    <span style={{ display: 'block', fontSize: 13.5, color: colors.textMuted, marginTop: 2, lineHeight: 1.4 }}>
                      {a.line1}, {a.area}, {a.city} {a.pincode}
                    </span>
                  </span>
                  {on && <Icon name="check" size={20} color={brand.magenta} strokeWidth={2.4} />}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setAdding(blankAddress())}
              className="press"
              style={{
                minHeight: 56,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                borderRadius: 16,
                border: `1.5px dashed ${colors.borderAccent}`,
                background: brand.lavenderCard,
                font: 'inherit',
                color: brand.magenta,
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Icon name="plus" size={18} color={brand.magenta} strokeWidth={2.2} />
              Add new address
            </button>
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
      {adding && <AddressDialog address={adding} isNew onClose={() => setAdding(null)} onSave={saveNew} />}
    </>
  );
}
