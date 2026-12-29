import InboxRoundedIcon from '@mui/icons-material/InboxRounded';
import { Box, Paper, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { LIMIT_OPTIONS } from '../../utils/list';

export type Column<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
  width?: number | string;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  total: number;
  page: number;
  limit: number;
  onPage: (page: number) => void;
  onLimit: (limit: number) => void;
  onRowClick?: (row: T) => void;
  empty?: ReactNode;
  /** Shimmer rows while the API loads (backend phase). */
  loading?: boolean;
};

/** Phone layout: each row is a card — first column as the title, the rest as label / value lines. */
function RowCards<T>({ columns, rows, rowKey, onRowClick, loading }: Pick<Props<T>, 'columns' | 'rows' | 'rowKey' | 'onRowClick' | 'loading'>) {
  const [head, ...rest] = columns;
  const fields = rest.filter(c => c.label);
  const actions = rest.filter(c => !c.label);
  if (loading) {
    // Same card as a row: the first column as the title, then a label / value line per field.
    return (
      <Stack spacing={1.25} sx={{ p: 1.25 }} role="status" aria-busy="true" aria-label="Loading">
        {[0, 1, 2, 3].map(i => (
          <Box key={i} sx={{ p: 1.75, borderRadius: 3.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Skeleton animation="wave" variant="text" width={`${45 + ((i * 13) % 30)}%`} sx={{ mb: fields.length ? 1 : 0 }} />
            {fields.slice(0, 4).map((c, j) => (
              <Stack key={c.key} direction="row" spacing={2} sx={{ py: 0.6, justifyContent: 'space-between', borderTop: '1px dashed', borderColor: 'divider' }}>
                <Skeleton animation="wave" variant="text" width={70} />
                <Skeleton animation="wave" variant="text" width={`${25 + ((i * 7 + j * 11) % 25)}%`} />
              </Stack>
            ))}
          </Box>
        ))}
      </Stack>
    );
  }
  return (
    <Stack spacing={1.25} sx={{ p: 1.25 }}>
      {rows.map(row => (
        <Box
          key={rowKey(row)}
          onClick={onRowClick ? () => onRowClick(row) : undefined}
          role={onRowClick ? 'button' : undefined}
          tabIndex={onRowClick ? 0 : undefined}
          onKeyDown={onRowClick ? e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onRowClick(row)) : undefined}
          sx={{
            p: 1.75,
            borderRadius: 3.5,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            cursor: onRowClick ? 'pointer' : 'default',
            transition: 'background .15s',
            '&:active': onRowClick ? { bgcolor: 'action.hover' } : undefined,
          }}
        >
          <Box sx={{ mb: fields.length ? 1 : 0, fontWeight: 700 }}>{head.render(row)}</Box>
          {fields.map(c => (
            <Stack key={c.key} direction="row" spacing={2} sx={{ py: 0.6, justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed', borderColor: 'divider' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, flexShrink: 0 }}>
                {c.label}
              </Typography>
              <Box sx={{ textAlign: 'right', minWidth: 0, fontSize: 14 }}>{c.render(row)}</Box>
            </Stack>
          ))}
          {actions.length > 0 && (
            <Stack direction="row" spacing={1} sx={{ pt: 1, justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1 }}>
              {actions.map(c => (
                <Box key={c.key}>{c.render(row)}</Box>
              ))}
            </Stack>
          )}
        </Box>
      ))}
    </Stack>
  );
}

export function DataTable<T>({ columns, rows, rowKey, total, page, limit, onPage, onLimit, onRowClick, empty, loading }: Props<T>) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <Paper sx={{ overflow: 'hidden' }}>
      {phone ? (
        <RowCards columns={columns} rows={rows} rowKey={rowKey} onRowClick={onRowClick} loading={loading} />
      ) : (
      <TableContainer>
        <Table size="small" aria-busy={loading || undefined} sx={{ minWidth: 760, '& td, & th': { py: 1.4, px: 2 } }}>
          <TableHead>
            <TableRow>
              {columns.map(c => (
                <TableCell key={c.key} align={c.align} sx={{ width: c.width, whiteSpace: 'nowrap' }}>
                  {c.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 6 }, (_, i) => (
                  <TableRow key={i}>
                    {columns.map(c => (
                      <TableCell key={c.key} align={c.align}>
                        {c.label ? <Skeleton animation="wave" width={`${50 + ((i * 7 + c.key.length * 13) % 45)}%`} sx={c.align === 'right' ? { ml: 'auto' } : undefined} /> : null}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : rows.map(row => (
                  <TableRow
                    key={rowKey(row)}
                    hover={!!onRowClick}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
                  >
                    {columns.map(c => (
                      <TableCell key={c.key} align={c.align}>
                        {c.render(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>
      )}
      {!loading && rows.length === 0 && (
        <Box sx={{ py: 6, px: 3, textAlign: 'center' }}>
          <Box sx={{ width: 56, height: 56, mx: 'auto', mb: 1.5, borderRadius: '50%', bgcolor: 'rgba(194,24,126,.08)', color: 'secondary.main', display: 'grid', placeItems: 'center' }}>
            <InboxRoundedIcon />
          </Box>
          <Typography color="text.secondary">{empty ?? 'Nothing here yet.'}</Typography>
        </Box>
      )}
      {total > 0 && (
        <TablePagination
          component="div"
          count={total}
          page={Math.min(page - 1, Math.max(0, Math.ceil(total / limit) - 1))}
          rowsPerPage={limit}
          rowsPerPageOptions={phone ? [] : LIMIT_OPTIONS}
          onPageChange={(_, p) => onPage(p + 1)}
          onRowsPerPageChange={e => onLimit(Number(e.target.value))}
          labelRowsPerPage="Rows per page"
        />
      )}
    </Paper>
  );
}
