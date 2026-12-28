import { useCallback, useMemo, useState } from 'react';
import { api } from '../services/api/api';
import type { Transaction } from '../types/models';
import { entryToTransaction } from '../utils/walletView';
import { useOrders } from './OrdersProvider';
import { usePartner } from './PartnerProvider';

/**
 * The Money screen's history: signed in and approved, 15 rows a page from GET /partner/wallet/entries
 * (loaded when the screen opens, again when it is 30 s old; "Show more" adds the next page). Before
 * login: the sample list.
 */
export function useWalletHistory() {
  const { signedIn, status } = usePartner();
  const { transactions: sample } = useOrders();
  const live = signedIn && status === 'approved';
  const [page, setPage] = useState(1);
  const q = api.endpoints.walletEntries.useQuery({ page }, { skip: !live, refetchOnMountOrArgChange: 30 });
  const items = q.data?.items;
  const meta = q.data?.meta;
  const transactions = useMemo<Transaction[]>(() => (live ? (items ?? []).map(entryToTransaction) : sample), [live, items, sample]);
  const { refetch } = q;
  /** From the top again (after a withdrawal). */
  const reload = useCallback(() => {
    if (!live) return;
    if (page === 1) refetch();
    else setPage(1);
  }, [live, page, refetch]);
  return {
    transactions,
    loading: live && q.isLoading,
    loadingMore: live && q.isFetching && page > 1,
    hasMore: live && !!meta && meta.page < meta.totalPages,
    loadMore: () => meta && setPage(meta.page + 1),
    reload,
  };
}
