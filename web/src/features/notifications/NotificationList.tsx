import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import { LoadingRegion, Shimmer } from '../../components/feedback/skeleton/Shimmer';
import type { NotificationView } from '../../contract';
import { useListNotificationsQuery, useReadAllNotificationsMutation, useReadNotificationMutation } from '../../services/api/api';
import { useNotificationsPref } from '../../store';
import { brand, colors } from '../../theme/tokens';
import { notificationPath } from './notificationPath';

const IST = 330 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "25 Dec · 4:05 PM" (India time). */
function whenLabel(iso: string): string {
  const d = new Date(Date.parse(iso) + IST);
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, '0');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} · ${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
}


/**
 * Her notifications (newest first, 15 at a time with "Show more") and the switch for order updates
 * on her phone. Loaded when the page opens; tapping one opens its order and marks it read.
 */
export function NotificationList() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const list = useListNotificationsQuery({ page }, { refetchOnMountOrArgChange: true });
  const [read] = useReadNotificationMutation();
  const [readAll, readingAll] = useReadAllNotificationsMutation();
  const pref = useNotificationsPref();
  const items = list.data?.items ?? [];
  const more = !!list.data && list.data.meta.page < list.data.meta.totalPages;
  const unread = items.some(n => !n.readAt);

  const open = (n: NotificationView) => {
    if (!n.readAt) void read({ id: n.id });
    const to = notificationPath(n.data);
    if (to) navigate(to);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <button
        type="button"
        role="switch"
        aria-checked={pref.on}
        aria-label="Order updates on my phone"
        disabled={pref.saving}
        onClick={() => void pref.setOn(!pref.on)}
        className="press"
        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 14, border: `1px solid ${brand.cardBorder}`, background: brand.lavenderCard, cursor: 'pointer', textAlign: 'left', font: 'inherit' }}
      >
        <Icon name="bell" size={22} color={brand.plum} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontWeight: 700, color: brand.heading }}>Order updates on my phone</span>
          <span style={{ display: 'block', fontSize: 13, color: colors.textBody }}>{pref.on ? 'On · we tell you when your order moves' : 'Off · you still see them here'}</span>
        </span>
        <span aria-hidden style={{ width: 42, height: 24, borderRadius: 12, background: pref.on ? brand.plum : brand.divider, position: 'relative', flexShrink: 0, transition: 'background .2s' }}>
          <span style={{ position: 'absolute', top: 3, left: pref.on ? 21 : 3, width: 18, height: 18, borderRadius: 9, background: colors.white, transition: 'left .2s' }} />
        </span>
      </button>

      {unread && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => void readAll()} disabled={readingAll.isLoading} style={{ border: 0, background: 'transparent', color: brand.magenta, fontWeight: 700, cursor: 'pointer', font: 'inherit' }}>
            Mark all read
          </button>
        </div>
      )}

      {list.isLoading ? (
        <LoadingRegion label="Loading notifications" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[0, 1, 2, 3].map(i => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', borderRadius: 14, border: `1px solid ${brand.cardBorder}`, background: colors.white }}>
              <Shimmer circle h={8} style={{ marginTop: 7 }} />
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                <Shimmer w="45%" h={14} />
                <Shimmer w="85%" h={12} />
                <Shimmer w={70} h={10} />
              </span>
            </div>
          ))}
        </LoadingRegion>
      ) : items.length ? (
        <ul aria-label="Notifications" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(n => {
            const to = notificationPath(n.data);
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => open(n)}
                  className="press"
                  style={{
                    width: '100%',
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                    padding: '12px 14px',
                    borderRadius: 14,
                    border: `1px solid ${n.readAt ? brand.divider : brand.cardBorder}`,
                    background: n.readAt ? colors.white : brand.pinkCard,
                    cursor: to || !n.readAt ? 'pointer' : 'default',
                    textAlign: 'left',
                    font: 'inherit',
                  }}
                >
                  <span aria-hidden style={{ width: 8, height: 8, marginTop: 7, borderRadius: 4, background: n.readAt ? 'transparent' : brand.badge, flexShrink: 0 }} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontWeight: n.readAt ? 600 : 800, color: brand.heading }}>{n.title}</span>
                    <span style={{ display: 'block', fontSize: 14, color: colors.textBody, marginTop: 2 }}>{n.body}</span>
                    <span style={{ display: 'block', fontSize: 12, color: colors.textBody, opacity: 0.75, marginTop: 4 }}>{whenLabel(n.createdAt)}</span>
                  </span>
                  {to && <Icon name="chevronRight" size={18} color={brand.plum} />}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px 12px', color: colors.textBody }}>
          <Icon name="bell" size={34} color={brand.plum} />
          <p style={{ margin: '10px 0 0', fontWeight: 700, color: brand.heading }}>No notifications yet</p>
          <p style={{ margin: '4px 0 0', fontSize: 14 }}>When a boutique accepts, stitches or sends your order, you’ll see it here.</p>
        </div>
      )}

      {more && (
        <button
          type="button"
          onClick={() => setPage(p => p + 1)}
          disabled={list.isFetching}
          className="press"
          style={{ alignSelf: 'center', padding: '10px 22px', borderRadius: 999, border: `1.5px solid ${brand.plum}`, background: colors.white, color: brand.plum, fontWeight: 700, cursor: 'pointer', font: 'inherit' }}
        >
          {list.isFetching ? 'Loading…' : 'Show more'}
        </button>
      )}
    </div>
  );
}
