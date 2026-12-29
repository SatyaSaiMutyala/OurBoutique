import { Box, Grid, Paper, Skeleton, Stack } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { colors } from '../../theme';
import { loaderKind, type LoaderKind } from './loaderKind';

/**
 * Shimmer while a page (or its data) loads, shaped like the page that is opening — so the admin sees
 * the layout at once and nothing jumps when the data arrives. `kind` picks the shape (default: from the path).
 */

const wave = 'wave' as const;

/** Title + one-line subtitle (PageHeader), optionally with a back button and action buttons. */
export function HeaderSkeleton({ back = false, actions = 1 }: { back?: boolean; actions?: number }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, alignItems: { sm: 'flex-end' }, justifyContent: 'space-between' }}>
      <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center' }}>
        {back && <Skeleton animation={wave} variant="circular" width={40} height={40} />}
        <Box>
          <Skeleton animation={wave} variant="rounded" width={240} height={34} />
          <Skeleton animation={wave} variant="text" width={340} sx={{ mt: 0.75, maxWidth: '70vw' }} />
        </Box>
      </Stack>
      {actions > 0 && (
        <Stack direction="row" spacing={1}>
          {Array.from({ length: actions }, (_, i) => (
            <Skeleton key={i} animation={wave} variant="rounded" width={120} height={40} sx={{ borderRadius: 999 }} />
          ))}
        </Stack>
      )}
    </Stack>
  );
}

/** A stat tile (StatCard): icon, label, big value, hint. */
export function StatCardSkeleton() {
  return (
    <Paper sx={{ p: 2.25, height: '100%' }}>
      <Skeleton animation={wave} variant="rounded" width={38} height={38} sx={{ mb: 1.5, borderRadius: 2.5 }} />
      <Skeleton animation={wave} variant="text" width="55%" />
      <Skeleton animation={wave} variant="text" width="45%" height={36} />
      <Skeleton animation={wave} variant="text" width="80%" />
    </Paper>
  );
}

/** A card with a title bar and label / value rows (SectionCard + InfoRow). */
export function SectionCardSkeleton({ rows = 5, titleWidth = 140 }: { rows?: number; titleWidth?: number }) {
  return (
    <Paper sx={{ overflow: 'hidden', height: '100%' }}>
      <Box sx={{ px: 2.75, pt: 2.25, pb: 1.75, borderBottom: 1, borderColor: 'divider' }}>
        <Skeleton animation={wave} variant="text" width={titleWidth} height={28} />
      </Box>
      <Box sx={{ p: 2.75 }}>
        <ListRowsSkeleton rows={rows} />
      </Box>
    </Paper>
  );
}

/** Label / value lines, as in a detail card or a short list. */
export function ListRowsSkeleton({ rows = 4, avatar = false }: { rows?: number; avatar?: boolean }) {
  return (
    <Stack aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <Stack key={i} direction="row" spacing={2} sx={{ py: 1.1, alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px dashed', borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flex: 1, minWidth: 0 }}>
            {avatar && <Skeleton animation={wave} variant="rounded" width={40} height={40} sx={{ borderRadius: 2.5, flexShrink: 0 }} />}
            <Skeleton animation={wave} variant="text" width={`${30 + ((i * 17) % 25)}%`} />
          </Stack>
          <Skeleton animation={wave} variant="text" width={`${18 + ((i * 11) % 20)}%`} />
        </Stack>
      ))}
    </Stack>
  );
}

/** Rows inside a card while its list loads (padded like the card's rows, read out once as "Loading …"). */
export function LoadingRows({ rows = 4, label = 'Loading', avatar = false }: { rows?: number; label?: string; avatar?: boolean }) {
  return (
    <Box role="status" aria-busy="true" aria-label={label} sx={{ px: 2.5, py: 1 }}>
      <ListRowsSkeleton rows={rows} avatar={avatar} />
    </Box>
  );
}

/** Search box + filter dropdowns (ListToolbar). */
export function ToolbarSkeleton() {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
      <Skeleton animation={wave} variant="rounded" height={40} sx={{ flex: 1, maxWidth: 420, borderRadius: 2.5 }} />
      <Skeleton animation={wave} variant="rounded" width={160} height={40} sx={{ borderRadius: 2.5 }} />
      <Skeleton animation={wave} variant="rounded" width={160} height={40} sx={{ borderRadius: 2.5 }} />
    </Stack>
  );
}

/** A table: header row + body rows (DataTable). */
export function TableSkeleton({ rows = 8, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Stack direction="row" spacing={3} sx={{ px: 2, py: 1.5, bgcolor: colors.tint }}>
        {Array.from({ length: columns }, (_, c) => (
          <Skeleton key={c} animation={wave} variant="text" sx={{ flex: c === 0 ? 2 : 1 }} />
        ))}
      </Stack>
      {Array.from({ length: rows }, (_, r) => (
        <Stack key={r} direction="row" spacing={3} sx={{ px: 2, py: 1.4, borderTop: 1, borderColor: 'divider', alignItems: 'center' }}>
          {Array.from({ length: columns }, (_, c) => (
            <Box key={c} sx={{ flex: c === 0 ? 2 : 1 }}>
              <Skeleton animation={wave} variant="text" width={`${55 + ((r * 7 + c * 13) % 40)}%`} />
            </Box>
          ))}
        </Stack>
      ))}
    </Paper>
  );
}

/** Form card: title, then label + field pairs (Settings, Content, SEO). */
export function FormCardSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <Paper sx={{ p: 2.75 }}>
      <Skeleton animation={wave} variant="text" width={180} height={28} />
      <Skeleton animation={wave} variant="text" width="60%" sx={{ mb: 2 }} />
      <Grid container spacing={2}>
        {Array.from({ length: fields }, (_, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6 }}>
            <Skeleton animation={wave} variant="rounded" height={52} sx={{ borderRadius: 2.5 }} />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}

/** Tabs row under a detail header. */
function TabsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <Stack direction="row" spacing={3} sx={{ mb: 2.5, pb: 1.25, borderBottom: 1, borderColor: 'divider' }}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} animation={wave} variant="text" width={70 + ((i * 13) % 30)} />
      ))}
    </Stack>
  );
}

function Body({ kind }: { kind: LoaderKind }) {
  switch (kind) {
    case 'dashboard':
      return (
        <>
          <Skeleton animation={wave} variant="rounded" height={188} sx={{ mb: 3.5, borderRadius: 5 }} />
          <Skeleton animation={wave} variant="text" width={120} height={30} sx={{ mb: 1 }} />
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {[0, 1, 2, 3, 4].map(i => (
              <Grid key={i} size={{ xs: 12, sm: 6, lg: 2.4 }}>
                <StatCardSkeleton />
              </Grid>
            ))}
          </Grid>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCardSkeleton rows={5} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCardSkeleton rows={5} />
            </Grid>
          </Grid>
        </>
      );
    case 'detail':
      return (
        <>
          <HeaderSkeleton back actions={1} />
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack spacing={2.5}>
                <SectionCardSkeleton rows={6} />
                <SectionCardSkeleton rows={3} />
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <SectionCardSkeleton rows={6} />
            </Grid>
          </Grid>
        </>
      );
    case 'detailTabs':
      return (
        <>
          <HeaderSkeleton back actions={2} />
          <TabsSkeleton />
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCardSkeleton rows={7} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCardSkeleton rows={5} />
            </Grid>
          </Grid>
        </>
      );
    case 'form':
      return (
        <>
          <HeaderSkeleton actions={1} />
          <Stack spacing={2.5}>
            <FormCardSkeleton fields={4} />
            <FormCardSkeleton fields={2} />
          </Stack>
        </>
      );
    case 'cards':
      return (
        <>
          <HeaderSkeleton actions={1} />
          <Stack spacing={1.5}>
            {[0, 1, 2, 3, 4].map(i => (
              <Paper key={i} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Skeleton animation={wave} variant="rounded" width={56} height={56} sx={{ borderRadius: 2.5, flexShrink: 0 }} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton animation={wave} variant="text" width="35%" height={24} />
                  <Skeleton animation={wave} variant="text" width="60%" />
                </Box>
                <Skeleton animation={wave} variant="rounded" width={42} height={24} sx={{ borderRadius: 999 }} />
              </Paper>
            ))}
          </Stack>
        </>
      );
    case 'tabs':
      return (
        <>
          <HeaderSkeleton actions={1} />
          <TabsSkeleton count={4} />
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[0, 1, 2].map(i => (
              <Grid key={i} size={{ xs: 12, sm: 4 }}>
                <StatCardSkeleton />
              </Grid>
            ))}
          </Grid>
          <TableSkeleton rows={6} />
        </>
      );
    case 'formBody':
      return (
        <Stack spacing={2.5}>
          <FormCardSkeleton fields={4} />
          <FormCardSkeleton fields={2} />
        </Stack>
      );
    case 'statsBody':
      return (
        <Stack spacing={3}>
          <Grid container spacing={2}>
            {[0, 1, 2].map(i => (
              <Grid key={i} size={{ xs: 12, sm: 4 }}>
                <StatCardSkeleton />
              </Grid>
            ))}
          </Grid>
          <SectionCardSkeleton rows={5} titleWidth={180} />
        </Stack>
      );
    case 'login':
      return (
        <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
          <Paper sx={{ p: 4, width: '100%', maxWidth: 420 }}>
            <Skeleton animation={wave} variant="rounded" width={64} height={64} sx={{ mx: 'auto', mb: 2, borderRadius: 3 }} />
            <Skeleton animation={wave} variant="text" width="60%" height={34} sx={{ mx: 'auto' }} />
            <Skeleton animation={wave} variant="text" width="80%" sx={{ mx: 'auto', mb: 3 }} />
            <Skeleton animation={wave} variant="rounded" height={52} sx={{ mb: 2, borderRadius: 2.5 }} />
            <Skeleton animation={wave} variant="rounded" height={52} sx={{ mb: 3, borderRadius: 2.5 }} />
            <Skeleton animation={wave} variant="rounded" height={46} sx={{ borderRadius: 999 }} />
          </Paper>
        </Box>
      );
    default:
      return (
        <>
          <HeaderSkeleton actions={1} />
          <ToolbarSkeleton />
          <TableSkeleton />
        </>
      );
  }
}

export function PageLoader({ kind }: { kind?: LoaderKind }) {
  const { pathname } = useLocation();
  return (
    <Box role="status" aria-busy="true" aria-label="Loading">
      <Body kind={kind ?? loaderKind(pathname)} />
    </Box>
  );
}
