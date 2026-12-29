import { ShimmerGroup } from '../feedback/Shimmer';
import { OrderCardSkeleton } from '../feedback/skeletons';
import { createStyles } from '../../theme';

/** Order card outlines that softly pulse while her orders load for the first time. */
export function OrderCardShimmer({ count = 3 }: { count?: number }) {
  const styles = useStyles();
  return (
    <ShimmerGroup label="Loading your orders" style={styles.list}>
      {Array.from({ length: count }, (_, i) => (
        <OrderCardSkeleton key={i} />
      ))}
    </ShimmerGroup>
  );
}

const useStyles = createStyles(({ s }) => ({
  list: { gap: s(12), marginTop: s(14) },
}));
