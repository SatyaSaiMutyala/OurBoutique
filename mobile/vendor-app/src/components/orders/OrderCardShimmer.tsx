import { createStyles } from '../../theme';
import { RowsSkeleton } from '../feedback/skeletons';

/** Order rows in the shape of the Orders list (photo, name + order no., line · amount and stage) while it loads for the first time. */
export function OrderCardShimmer({ count = 5, label = 'Loading orders' }: { count?: number; label?: string }) {
  const styles = useStyles();
  return <RowsSkeleton count={count} label={label} style={styles.list} lead={{ w: 42, h: 42, circle: true }} lines={['55%', '80%']} trailing="pricePill" />;
}

const useStyles = createStyles(({ s }) => ({
  list: { marginTop: s(8) },
}));
