import Grid, { type GridProps } from '@mui/material/Grid';

export const GRID_COLUMNS = 12;

/**
 * 12-column grid container. Children should be <GridItem size={{ xs: 12, md: 6 }}>.
 */
export function GridContainer({ children, spacing = 2, ...rest }: GridProps) {
  return (
    <Grid container columns={GRID_COLUMNS} spacing={spacing} {...rest}>
      {children}
    </Grid>
  );
}

/**
 * A grid column. `size` is out of 12, e.g. size={{ xs: 12, sm: 6, md: 4, lg: 3 }}.
 * `offset` pushes the column right by N columns.
 */
export function GridItem({ children, ...rest }: GridProps) {
  return <Grid {...rest}>{children}</Grid>;
}
