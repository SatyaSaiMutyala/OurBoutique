import { Paper, Skeleton, Stack } from '@mui/material';

/** Shimmer while a page (or, later, its API data) loads. */
export function PageLoader() {
  return (
    <Stack spacing={2} aria-busy="true" aria-label="Loading">
      <Skeleton animation="wave" variant="text" width={260} height={40} />
      <Stack direction="row" spacing={2}>
        {[0, 1, 2, 3].map(i => (
          <Skeleton key={i} animation="wave" variant="rounded" height={96} sx={{ flex: 1 }} />
        ))}
      </Stack>
      <Paper sx={{ p: 2 }}>
        {[0, 1, 2, 3, 4, 5].map(i => (
          <Skeleton key={i} animation="wave" height={36} />
        ))}
      </Paper>
    </Stack>
  );
}
