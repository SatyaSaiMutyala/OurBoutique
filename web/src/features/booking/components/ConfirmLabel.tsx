import { Icon } from '../../../components/common';

/** "Confirm booking" ↔ spinning "Confirming…" while the booking is being created. */
export function ConfirmLabel({ confirming }: { confirming: boolean }) {
  if (!confirming) return <>Confirm booking</>;
  return (
    <>
      <Icon name="loader" size={20} color="currentColor" strokeWidth={2.4} className="spin" />
      Confirming…
    </>
  );
}
