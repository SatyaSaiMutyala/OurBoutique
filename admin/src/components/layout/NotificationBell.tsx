import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import { Badge, Box, Button, IconButton, Popover, Skeleton, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useListNotificationsQuery, useReadAllNotificationsMutation, useReadNotificationMutation, useUnreadNotificationsQuery } from '../../api';
import type { NotificationView, PushData } from '../../contract';
import { colors } from '../../theme';
import { dateTimeLabel } from '../../utils/format';

/** Where a notification opens in the panel. */
function pathOf(data: PushData | null): string | null {
  if (!data) return null;
  const id = data.id ? encodeURIComponent(data.id) : '';
  switch (data.kind) {
    case 'order':
      return id ? `/orders/${id}` : '/orders';
    case 'dressOrder':
      return id ? `/dress-orders/${id}` : '/dress-orders';
    case 'dress':
      return id ? `/dresses?search=${id}` : '/dresses?status=pending';
    case 'boutique':
      return id ? `/boutiques/${id}` : '/boutiques?status=pending';
    case 'wallet':
      return '/money?tab=withdrawals';
    case 'broadcast':
      return '/notifications';
  }
}

/**
 * The admin's own notifications (new boutique to approve, withdrawal to pay, dress to approve…). The count
 * loads with the panel; the list loads when the bell is opened, and again each time it is opened. No polling.
 */
export function NotificationBell() {
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const unread = useUnreadNotificationsQuery();
  const list = useListNotificationsQuery({ limit: 15 }, { skip: !anchor, refetchOnMountOrArgChange: true });
  const [read] = useReadNotificationMutation();
  const [readAll, readingAll] = useReadAllNotificationsMutation();
  const count = unread.data?.unread ?? 0;
  const items = list.data?.items ?? [];

  const open = (n: NotificationView) => {
    if (!n.readAt) void read({ id: n.id });
    const to = pathOf(n.data);
    setAnchor(null);
    if (to) navigate(to);
  };

  return (
    <>
      <IconButton
        aria-label={count ? `Notifications, ${count} unread` : 'Notifications'}
        onClick={e => {
          setAnchor(e.currentTarget);
          void unread.refetch();
        }}
        sx={{ bgcolor: colors.white, border: `1px solid ${colors.border}` }}
      >
        <Badge badgeContent={count} color="primary" max={99}>
          <NotificationsRoundedIcon />
        </Badge>
      </IconButton>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 360, maxWidth: 'calc(100vw - 24px)', maxHeight: 480, display: 'flex', flexDirection: 'column', mt: 1 } } }}
      >
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.5, borderBottom: `1px solid ${colors.border}` }}>
          <Typography sx={{ fontWeight: 800 }}>Notifications</Typography>
          <Button size="small" disabled={!count || readingAll.isLoading} onClick={() => void readAll()}>
            Mark all read
          </Button>
        </Stack>
        <Box sx={{ overflowY: 'auto', overscrollBehavior: 'contain' }}>
          {list.isFetching && !list.currentData ? (
            <Box role="status" aria-busy="true" aria-label="Loading notifications">
              {[0, 1, 2, 3].map(i => (
                <Box key={i} sx={{ px: 2, py: 1.25, borderBottom: `1px solid ${colors.border}` }}>
                  <Skeleton animation="wave" variant="text" width="55%" />
                  <Skeleton animation="wave" variant="text" width="90%" />
                  <Skeleton animation="wave" variant="text" width={70} sx={{ fontSize: 12 }} />
                </Box>
              ))}
            </Box>
          ) : items.length ? (
            items.map(n => (
              <Box
                key={n.id}
                component="button"
                type="button"
                onClick={() => open(n)}
                sx={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  font: 'inherit',
                  border: 0,
                  borderBottom: `1px solid ${colors.border}`,
                  bgcolor: n.readAt ? 'transparent' : 'rgba(194,24,126,.06)',
                  px: 2,
                  py: 1.25,
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'rgba(194,24,126,.1)' },
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: n.readAt ? 600 : 800, color: colors.heading }}>
                  {n.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {n.body}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {dateTimeLabel(n.createdAt)}
                </Typography>
              </Box>
            ))
          ) : (
            <Typography color="text.secondary" sx={{ px: 2, py: 4, textAlign: 'center' }}>
              Nothing new. You’ll see boutiques to approve, withdrawals to pay and dresses to check here.
            </Typography>
          )}
        </Box>
      </Popover>
    </>
  );
}
