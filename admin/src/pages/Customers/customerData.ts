import { useCallback, useMemo } from 'react';
import type { ApiCustomer } from '../../api';
import { useAppSelector } from '../../store/hooks';

/** "New customer" until she adds her name in the app. */
export const customerName = (c: Pick<ApiCustomer, 'name'>) => c.name ?? 'New customer';

/**
 * The sample avatar is still sample data (customers have no photo in the API yet).
 * It is matched to a real customer by mobile number.
 */
export function useSampleActivity() {
  const samples = useAppSelector(s => s.customers);
  const byPhone = useMemo(() => new Map(samples.map(c => [c.phone, c])), [samples]);
  return useCallback((phone: string) => ({ sample: byPhone.get(phone) }), [byPhone]);
}
