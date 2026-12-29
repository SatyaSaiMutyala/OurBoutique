import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { Box, Button, FormControlLabel, Grid, IconButton, InputAdornment, MenuItem, Rating, Stack, Switch, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  useGetBoutiqueQuery,
  useListDressOrdersQuery,
  useListReviewsQuery,
  useListDressesQuery,
  useListOrdersQuery,
  useRemoveBoutiquePhotoMutation,
  useSetBoutiqueDepositMutation,
  useSetBoutiqueStatusMutation,
  useUpdateBoutiqueMutation,
  type ApiBoutique,
} from '../../api';
import { useAccess } from '../../access/access';
import type { ApiFailure } from '../../api/baseQuery';
import {
  BoutiqueStatusChip,
  ConfirmDialog,
  DepositChip,
  DressOrderStatusChip,
  DressStatusChip,
  FormDialog,
  HelpNote,
  InfoRow,
  KycChip,
  OrderStatusChip,
  PageHeader,
  SectionCard,
  Thumb,
} from '../../components/common';
import { DEPOSIT_METHOD_LABELS, dressPrice, type DepositMethod, type DressOrderView, type OrderView, type PartnerDressView, type ReviewView } from '../../contract';
import { LoadingRows, PageLoader } from '../../components/layout/PageLoader';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setKycStatus } from '../../store/slices/boutiques';
import { ReviewActions } from '../Reviews/ReviewActions';
import { notify } from '../../store/slices/ui';
import { colors } from '../../theme';
import { dateLabel, dateTimeLabel, inr, phoneLabel } from '../../utils/format';
import { dressItemsLabel } from '../../utils/orders';
import { photoSrc } from '../../utils/photos';
import NotFoundPage from '../NotFound/NotFoundPage';
import { BoutiqueFormDialog } from './BoutiqueFormDialog';
import { boutiqueBody, fieldsOf, useKeepSample, useSampleBoutique } from './boutiqueData';
import { PricesTab } from './PricesTab';
import { WalletTab } from './WalletTab';

const NO_ORDERS: OrderView[] = [];
const NO_DRESSES: PartnerDressView[] = [];
const NO_DRESS_ORDERS: DressOrderView[] = [];
const NO_REVIEWS: ReviewView[] = [];
const TABS = ['overview', 'prices', 'gallery', 'dresses', 'orders', 'money', 'kyc', 'reviews'] as const;
type TabId = (typeof TABS)[number];
const TAB_LABEL: Record<TabId, string> = { overview: 'Overview', prices: 'Services & prices', gallery: 'Gallery', dresses: 'Dresses', orders: 'Orders', money: 'Wallet', kyc: 'KYC documents', reviews: 'Reviews' };

type StatusAction = { label: string; action: 'approve' | 'reject' | 'block' | 'unblock'; danger?: boolean; message: string; needsReason?: boolean };

const actionsFor = (b: ApiBoutique, terms: string): StatusAction[] => {
  switch (b.status) {
    case 'pending':
      return [
        { label: 'Approve', action: 'approve', message: `${b.name} goes live: customers nearby can book them and they can add dresses. ${terms}` },
        { label: 'Reject', action: 'reject', danger: true, needsReason: true, message: 'They are told why and can fix it and apply again.' },
      ];
    case 'approved':
      return [{ label: 'Block', action: 'block', danger: true, message: 'They go offline at once and are logged out: customers can’t book them or buy their dresses. Running orders stay as they are.' }];
    case 'blocked':
      return [{ label: 'Unblock', action: 'unblock', message: 'They can log in and take orders again. Free bookings and deposit stay as they were.' }];
    case 'rejected':
      return [{ label: 'Approve', action: 'approve', message: `${b.name} goes live. ${terms}` }];
  }
};

/** The API answered with an error other than "not found": the snackbar already said why. */
function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <SectionCard title="We couldn’t load this boutique">
      <Typography color="text.secondary" sx={{ mb: 2 }}>Please check the connection and try again.</Typography>
      <Button variant="contained" onClick={onRetry}>Try again</Button>
    </SectionCard>
  );
}

export default function BoutiqueDetailPage() {
  const { id = '' } = useParams();
  return <BoutiqueDetail key={id} id={id} />;
}

type DepositAction = 'paid' | 'waived' | 'refunded';
const DEPOSIT_ACTION: Record<DepositAction, { title: string; label: string; danger?: boolean; message: string }> = {
  paid: { title: 'Mark security deposit paid', label: 'Mark paid', message: 'Record how the boutique paid the deposit (cash or bank transfer to us).' },
  waived: { title: 'Waive the security deposit?', label: 'Waive', danger: true, message: 'They won’t have to pay a deposit to keep taking orders.' },
  refunded: { title: 'Refund the security deposit?', label: 'Refund', danger: true, message: 'Mark the deposit as given back (usually when a boutique leaves).' },
};

function BoutiqueDetail({ id }: { id: string }) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [sp, setSp] = useSearchParams();
  const query = useGetBoutiqueQuery(id, { refetchOnMountOrArgChange: true });
  const [update, updating] = useUpdateBoutiqueMutation();
  const [setStatus, changing] = useSetBoutiqueStatusMutation();
  const [setDeposit, depositing] = useSetBoutiqueDepositMutation();
  const [removePhoto] = useRemoveBoutiquePhotoMutation();
  const sampleOf = useSampleBoutique();
  const keepSample = useKeepSample();
  const settings = useAppSelector(s => s.settings);
  const b = query.data;
  const sample = sampleOf(id);
  const tab: TabId = (TABS as readonly string[]).includes(sp.get('tab') ?? '') ? (sp.get('tab') as TabId) : 'overview';
  const [editing, setEditing] = useState(false);
  const [action, setAction] = useState<StatusAction | null>(null);
  const [reason, setReason] = useState('');
  const [pctOpen, setPctOpen] = useState(false);
  const [pct, setPct] = useState('');
  const [freeOpen, setFreeOpen] = useState(false);
  const [free, setFree] = useState('');
  const [deposit, setDepositAction] = useState<DepositAction | null>(null);
  const [method, setMethod] = useState<DepositMethod>('bank');
  const [note, setNote] = useState('');
  const [takenPhone, setTakenPhone] = useState('');
  const [takenName, setTakenName] = useState('');

  // Their latest tailoring orders (newest first), loaded when the Orders tab opens.
  const canOrders = useAccess().can('orders');
  const orderList = useListOrdersQuery({ boutiqueId: id, limit: 100 }, { skip: tab !== 'orders' || !canOrders, refetchOnMountOrArgChange: true });
  const orders = orderList.data?.items ?? NO_ORDERS;
  // Their dresses (Dresses tab) and the dress orders with their lines (Orders tab), loaded when the tab opens.
  const dressList = useListDressesQuery({ boutiqueId: id, limit: 100 }, { skip: tab !== 'dresses', refetchOnMountOrArgChange: true });
  const myDresses = dressList.data?.items ?? NO_DRESSES;
  const dressOrderList = useListDressOrdersQuery({ boutiqueId: id, limit: 100 }, { skip: tab !== 'orders', refetchOnMountOrArgChange: true });
  const dressOrders = dressOrderList.data?.items ?? NO_DRESS_ORDERS;
  // Its reviews, hidden ones too (Reviews tab): the latest 100.
  const reviewList = useListReviewsQuery({ boutiqueId: id, limit: 100 }, { skip: tab !== 'reviews', refetchOnMountOrArgChange: true });
  const reviews = reviewList.data?.items ?? NO_REVIEWS;

  if (query.isLoading) return <PageLoader />;
  if (!b) return query.error && (query.error as ApiFailure).status !== 404 ? <LoadFailed onRetry={() => void query.refetch()} /> : <NotFoundPage />;
  const pctValue = Number(pct);
  const freeValue = Number(free);
  const dressPct = b.dressCommissionPct ?? settings.defaultDressCommissionPct;
  const approved = !!b.approvedAt;
  const terms =
    settings.securityDeposit > 0
      ? settings.freeBookings > 0
        ? `They get ${settings.freeBookings} free booking${settings.freeBookings === 1 ? '' : 's'}, then a ${inr(settings.securityDeposit)} security deposit is due.`
        : `A ${inr(settings.securityDeposit)} security deposit is due before they take orders.`
      : settings.freeBookings > 0
        ? `They get ${settings.freeBookings} free booking${settings.freeBookings === 1 ? '' : 's'}.`
        : '';

  return (
    <>
      <PageHeader
        backTo="/boutiques"
        title={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Thumb src={photoSrc(b.image)} name={b.name} size={44} />
            <span>{b.name}</span>
            <BoutiqueStatusChip status={b.status} />
          </Stack>
        }
        subtitle={`${b.ownerName} · ${b.area} · partner ID ${b.code} · joined ${dateLabel(b.joinedOn)}`}
        actions={
          <>
            <Button variant="outlined" onClick={() => setEditing(true)}>Edit details</Button>
            {actionsFor(b, terms).map(a => (
              <Button key={a.label} variant={a.danger ? 'outlined' : 'contained'} color={a.danger ? 'error' : 'primary'} onClick={() => { setReason(''); setAction(a); }}>
                {a.label}
              </Button>
            ))}
          </>
        }
      />
      <Tabs value={tab} onChange={(_, v: TabId) => setSp(v === 'overview' ? {} : { tab: v }, { replace: true })} variant="scrollable" sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map(t => <Tab key={t} value={t} label={TAB_LABEL[t]} />)}
      </Tabs>

      {tab === 'overview' && (
        <Grid container spacing={2.5}>
          {b.status === 'rejected' && b.rejectReason && (
            <Grid size={12}><HelpNote>Rejected: {b.rejectReason}</HelpNote></Grid>
          )}
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard title="Details">
              <InfoRow label="Owner" value={b.ownerName} />
              <InfoRow label="Mobile" value={phoneLabel(b.phone)} />
              <InfoRow label="Email" value={b.email ?? '–'} />
              <InfoRow label="Address" value={[b.address, b.pincode].filter(Boolean).join(' · ')} />
              <InfoRow label="Running since" value={b.since ?? '–'} />
              <InfoRow label="Open" value={`${b.timings.opensAt} – ${b.timings.closesAt}${b.timings.closedOn.length ? ` · closed ${b.timings.closedOn.join(', ')}` : ''}`} />
              <InfoRow label="Rating" value={b.reviewsCount ? `${b.rating}★ · ${b.reviewsCount.toLocaleString('en-IN')} reviews` : 'No reviews yet'} />
              <InfoRow label="Orders done" value={b.ordersDone.toLocaleString('en-IN')} />
              <InfoRow label="Shop gallery" value={`${b.gallery.length} photos`} />
              <InfoRow label="Last login" value={b.lastLoginAt ? dateTimeLabel(b.lastLoginAt) : 'Not yet'} />
            </SectionCard>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={2.5}>
              <SectionCard title="Taking orders">
                <FormControlLabel
                  control={
                    <Switch
                      checked={b.online}
                      disabled={b.status !== 'approved' || updating.isLoading}
                      onChange={(_, on) => void update({ id: b.id, online: on })}
                    />
                  }
                  label={b.online ? 'Online — customers can book' : 'Offline — hidden from new bookings'}
                />
                {b.status !== 'approved' && <Typography variant="caption" color="text.secondary" component="div">Approve the boutique first.</Typography>}
              </SectionCard>
              <SectionCard
                title="Free bookings & security deposit"
                action={approved ? <Button size="small" onClick={() => { setFree(String(b.freeBookingsLeft)); setFreeOpen(true); }}>Change</Button> : undefined}
              >
                {approved ? (
                  <>
                    <Typography sx={{ fontSize: 22, fontWeight: 800 }}>
                      Free bookings {b.freeBookingsLeft <= settings.freeBookings ? `${b.freeBookingsLeft} of ${settings.freeBookings}` : b.freeBookingsLeft} left
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {settings.commissionOnFreeBookings ? `Commission (${settings.commissionPct}%) is still taken on free bookings (Settings).` : 'No commission on these bookings.'} Bookings done: {b.bookingsDone.toLocaleString('en-IN')}.
                    </Typography>
                    <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                      {b.deposit.amount > 0 ? (
                        <>
                          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 0.75 }}>
                            <Typography sx={{ fontWeight: 800 }}>Security deposit {inr(b.deposit.amount)}</Typography>
                            <DepositChip status={b.deposit.status} />
                          </Stack>
                          <Typography variant="body2" color="text.secondary">
                            {b.deposit.status === 'notDue' && 'Due once their free bookings are used up.'}
                            {b.deposit.status === 'due' && 'Free bookings are used up: they can’t take new orders until it’s paid.'}
                            {(b.deposit.status === 'paid' || b.deposit.status === 'refunded') &&
                              `${b.deposit.status === 'paid' ? 'Paid' : 'Refunded'}${b.deposit.paidOn ? ` · paid ${dateLabel(b.deposit.paidOn)}` : ''}${b.deposit.method ? ` · ${DEPOSIT_METHOD_LABELS[b.deposit.method]}` : ''}`}
                            {b.deposit.status === 'waived' && 'You waived it: they don’t need to pay.'}
                            {b.deposit.note ? ` · ${b.deposit.note}` : ''}
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                            {(b.deposit.status === 'notDue' || b.deposit.status === 'due') && (
                              <>
                                <Button size="small" variant="contained" onClick={() => { setMethod('bank'); setNote(''); setDepositAction('paid'); }}>Mark paid</Button>
                                <Button size="small" onClick={() => { setNote(''); setDepositAction('waived'); }}>Waive</Button>
                              </>
                            )}
                            {b.deposit.status === 'paid' && <Button size="small" color="error" onClick={() => { setMethod('bank'); setNote(''); setDepositAction('refunded'); }}>Refund</Button>}
                          </Stack>
                        </>
                      ) : (
                        <Typography variant="body2" color="text.secondary">No security deposit for this boutique.</Typography>
                      )}
                    </Box>
                  </>
                ) : (
                  <Typography variant="body2" color="text.secondary">Set when you approve them. {terms || 'No free bookings or deposit (Settings).'}</Typography>
                )}
              </SectionCard>
              <SectionCard title="Commission on ready-made dresses" action={<Button size="small" onClick={() => { setPct(String(dressPct)); setPctOpen(true); }}>Change</Button>}>
                <Typography sx={{ fontSize: 28, fontWeight: 800 }}>{dressPct}%</Typography>
                <Typography variant="body2" color="text.secondary">
                  Added on top of their price. Example: they set ₹600 → customers pay {inr(dressPrice(600, dressPct))}, they get ₹600.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Tailoring commission is {settings.commissionPct}% for every boutique (Settings).
                </Typography>
              </SectionCard>
              <SectionCard title="Bank account (for withdrawals)">
                {b.bank ? (
                  <>
                    <InfoRow label="Name" value={b.bank.holder} />
                    <InfoRow label="Bank" value={b.bank.name} />
                    <InfoRow label="Account" value={b.bank.account} />
                    <InfoRow label="IFSC" value={b.bank.ifsc} />
                  </>
                ) : (
                  <Typography variant="body2" color="text.secondary">Not added yet · they add it in the partner app, or edit the boutique.</Typography>
                )}
              </SectionCard>
            </Stack>
          </Grid>
        </Grid>
      )}

      {tab === 'prices' && <PricesTab key={b.id} boutique={b} />}

      {tab === 'gallery' && (
        <SectionCard title={`Shop gallery (${b.gallery.length})`} subtitle="Photos the boutique added in the partner app. Remove one that breaks the rules.">
          {b.gallery.length ? (
            <Grid container spacing={1.5}>
              {b.gallery.map(p => (
                <Grid key={p.id} size={{ xs: 6, sm: 4, md: 3 }}>
                  <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', aspectRatio: '1', bgcolor: colors.greyBg }}>
                    {photoSrc(p.url) && <Box component="img" src={photoSrc(p.url)} alt={p.caption || b.name} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                    <IconButton
                      aria-label={`Remove photo ${p.caption || ''}`.trim()}
                      size="small"
                      onClick={() => void removePhoto({ id: b.id, photoId: p.id })}
                      sx={{ position: 'absolute', top: 6, right: 6, bgcolor: 'rgba(255,255,255,.9)', '&:hover': { bgcolor: '#fff' } }}
                    >
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  {p.caption && <Typography variant="caption" color="text.secondary">{p.caption}</Typography>}
                </Grid>
              ))}
            </Grid>
          ) : (
            <Typography color="text.secondary">No photos yet.</Typography>
          )}
        </SectionCard>
      )}

      {tab === 'dresses' && (
        <SectionCard title={dressList.data ? `Ready-made dresses (${myDresses.length})` : 'Ready-made dresses'} subtitle="Their price · what customers pay · stock" padded={false}>
          {myDresses.length ? (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Dress</TableCell>
                  <TableCell align="right">Their price</TableCell>
                  <TableCell align="right">Customers pay</TableCell>
                  <TableCell align="right">Stock</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {myDresses.map(d => (
                  <TableRow key={d.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/dresses?search=${encodeURIComponent(d.name)}`)}>
                    <TableCell>
                      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                        <Thumb src={photoSrc(d.photos[0])} name={d.name} size={36} />
                        <b>{d.name}</b>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{inr(d.vendorPrice)}</TableCell>
                    <TableCell align="right">{inr(d.price)}</TableCell>
                    <TableCell align="right">{d.stock}</TableCell>
                    <TableCell><DressStatusChip status={d.status} stock={d.stock} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            dressList.isFetching && !dressList.currentData ? (
              <LoadingRows label="Loading dresses" avatar />
            ) : (
              <Typography sx={{ p: 2.5 }} color="text.secondary">No dresses added yet.</Typography>
            )
          )}
        </SectionCard>
      )}

      {tab === 'orders' && (
        <Stack spacing={2.5}>
          <SectionCard title={orderList.data ? `Tailoring orders (${orders.length})` : 'Tailoring orders'} padded={false}>
            {orders.length ? (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Order</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell align="right">Bill</TableCell>
                    <TableCell align="right">Boutique earns</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders.map(o => (
                    <TableRow key={o.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/orders/${o.id}`)}>
                      <TableCell><b>{o.id}</b><Typography variant="caption" color="text.secondary" component="div">{o.title}</Typography></TableCell>
                      <TableCell>{o.customer.name}</TableCell>
                      <TableCell align="right">{inr(o.bill.customerTotal)}</TableCell>
                      <TableCell align="right">{o.earning ? inr(o.earning.partnerEarning) : '–'}</TableCell>
                      <TableCell><OrderStatusChip status={o.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              orderList.isFetching && !orderList.currentData ? (
                <LoadingRows label="Loading tailoring orders" />
              ) : (
                <Typography sx={{ p: 2.5 }} color="text.secondary">No tailoring orders yet.</Typography>
              )
            )}
          </SectionCard>
          <SectionCard title={dressOrderList.data ? `Dress orders (${dressOrders.length})` : 'Dress orders'} padded={false}>
            {dressOrders.length ? (
              <Table size="small">
                <TableBody>
                  {dressOrders.map(o => (
                    <TableRow key={o.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/dress-orders/${o.id}`)}>
                      <TableCell><b>{o.id}</b><Typography variant="caption" color="text.secondary" component="div">{dressItemsLabel(o)}</Typography></TableCell>
                      <TableCell>{o.customer.name}</TableCell>
                      <TableCell align="right">{inr(o.total)}</TableCell>
                      <TableCell><DressOrderStatusChip status={o.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              dressOrderList.isFetching && !dressOrderList.currentData ? (
                <LoadingRows label="Loading dress orders" />
              ) : (
                <Typography sx={{ p: 2.5 }} color="text.secondary">No dress orders yet.</Typography>
              )
            )}
          </SectionCard>
        </Stack>
      )}

      {tab === 'money' && <WalletTab boutique={b} />}

      {tab === 'kyc' && (
        <SectionCard title="KYC documents" subtitle="Check each document; approve the boutique once the required ones are verified." padded={false}>
          <Table size="small">
            <TableBody>
              {sample.kyc.map(d => (
                <TableRow key={d.id}>
                  <TableCell><b>{d.title}</b></TableCell>
                  <TableCell><KycChip status={d.status} /></TableCell>
                  <TableCell align="right">
                    {d.status !== 'missing' && (
                      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                        {d.status !== 'verified' && (
                          <Button size="small" variant="contained" onClick={() => { dispatch(setKycStatus({ id: b.id, docId: d.id, status: 'verified' })); dispatch(notify({ message: `${b.name}: ${d.title} verified` })); }}>
                            Verify
                          </Button>
                        )}
                        {d.status !== 'rejected' && (
                          <Button size="small" color="error" onClick={() => { dispatch(setKycStatus({ id: b.id, docId: d.id, status: 'rejected' })); dispatch(notify({ message: `${b.name}: ${d.title} rejected · they’ll be asked to upload again`, severity: 'info' })); }}>
                            Reject
                          </Button>
                        )}
                      </Stack>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>
      )}

      {tab === 'reviews' && (
        <SectionCard title={reviewList.data ? `Reviews (${reviewList.data.meta.total})` : 'Reviews'} subtitle="Hide a review that breaks the rules (abuse, phone numbers, fake)." padded={false}>
          {reviewList.isFetching && !reviewList.currentData ? (
            <LoadingRows label="Loading reviews" />
          ) : reviews.length ? (
            reviews.map(r => (
              <Box key={r.orderId} sx={{ p: 2, borderBottom: 1, borderColor: 'divider', opacity: r.hidden ? 0.55 : 1 }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <b>{r.customerName}</b>
                    <Rating value={r.rating} precision={0.5} readOnly size="small" />
                    <Typography variant="caption" color="text.secondary">{r.orderId} · {dateLabel(r.createdAt)}</Typography>
                  </Stack>
                  <ReviewActions review={r} />
                </Stack>
                {r.text && <Typography variant="body2" sx={{ mt: 0.5 }}>{r.text}</Typography>}
              </Box>
            ))
          ) : (
            <Typography sx={{ p: 2.5 }} color="text.secondary">No reviews yet.</Typography>
          )}
        </SectionCard>
      )}

      {editing && (
        <BoutiqueFormDialog
          open
          isNew={false}
          initial={fieldsOf(b, settings.defaultDressCommissionPct)}
          takenPhone={takenPhone}
          takenName={takenName}
          saving={updating.isLoading}
          onClose={() => setEditing(false)}
          onSave={async f => {
            try {
              const saved = await update({ id: b.id, ...boutiqueBody(f) }).unwrap();
              keepSample(saved);
              setEditing(false);
            } catch (e) {
              const err = e as ApiFailure;
              if (err.code === 'phone_taken') setTakenPhone(f.phone);
              if (err.fields?.name) setTakenName(f.name.trim());
            }
          }}
        />
      )}
      <ConfirmDialog
        open={!!action}
        title={action ? `${action.label} ${b.name}?` : ''}
        message={action?.message}
        confirmLabel={action?.label ?? ''}
        danger={action?.danger}
        confirmDisabled={(!!action?.needsReason && reason.trim().length < 5) || changing.isLoading}
        onClose={() => setAction(null)}
        onConfirm={() => {
          if (!action) return;
          void setStatus({ id: b.id, action: action.action, reason: reason.trim() });
        }}
      >
        {action?.needsReason && (
          <TextField label="Reason (shown to the boutique)" value={reason} onChange={e => setReason(e.target.value)} multiline minRows={2} autoFocus />
        )}
      </ConfirmDialog>
      <FormDialog
        open={pctOpen}
        title="Commission on dresses"
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={!pct || pctValue > 50 || updating.isLoading}
        onClose={() => setPctOpen(false)}
        onSubmit={async () => {
          try {
            await update({ id: b.id, dressCommissionPct: pctValue }).unwrap();
            setPctOpen(false);
          } catch {
            // The snackbar says why.
          }
        }}
      >
        <TextField
          label="Commission"
          value={pct}
          onChange={e => setPct(e.target.value.replace(/\D/g, '').slice(0, 2))}
          autoFocus
          helperText={pct ? `₹600 dress → customers pay ${inr(dressPrice(600, pctValue))}` : 'Between 0 and 50'}
          slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
        />
      </FormDialog>
      <FormDialog
        open={freeOpen}
        title="Free bookings left"
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={free === '' || freeValue > 50 || updating.isLoading}
        onClose={() => setFreeOpen(false)}
        onSubmit={async () => {
          try {
            await update({ id: b.id, freeBookingsLeft: freeValue }).unwrap();
            setFreeOpen(false);
          } catch {
            // The snackbar says why.
          }
        }}
      >
        <TextField
          label="Free bookings left"
          value={free}
          onChange={e => setFree(e.target.value.replace(/\D/g, '').slice(0, 2))}
          autoFocus
          helperText={free === '0' && b.deposit.amount > 0 && b.deposit.status === 'notDue' ? `With none left the ${inr(b.deposit.amount)} deposit becomes due` : 'Between 0 and 50 · no commission on these'}
        />
      </FormDialog>
      <ConfirmDialog
        open={!!deposit}
        title={deposit ? DEPOSIT_ACTION[deposit].title : ''}
        message={deposit ? `${DEPOSIT_ACTION[deposit].message} Amount: ${inr(b.deposit.amount)}.` : undefined}
        confirmLabel={deposit ? DEPOSIT_ACTION[deposit].label : ''}
        danger={deposit ? DEPOSIT_ACTION[deposit].danger : false}
        confirmDisabled={depositing.isLoading}
        onClose={() => setDepositAction(null)}
        onConfirm={() => {
          if (!deposit) return;
          const extra = note.trim() ? { note: note.trim() } : {};
          void setDeposit(
            deposit === 'paid' ? { id: b.id, action: 'paid', method, ...extra } : deposit === 'refunded' ? { id: b.id, action: 'refunded', method, ...extra } : { id: b.id, action: deposit, ...extra },
          );
        }}
      >
        {(deposit === 'paid' || deposit === 'refunded') && (
          <TextField
            select
            label={deposit === 'paid' ? 'Paid by' : 'Given back by'}
            value={method}
            onChange={e => setMethod(e.target.value as DepositMethod)}
            helperText={method === 'wallet' ? (deposit === 'paid' ? `Taken from their wallet (${inr(b.walletBalance)} now)` : 'Put back into their wallet') : undefined}
          >
            {(['bank', 'upi', 'cash', 'wallet'] as const).map(m => <MenuItem key={m} value={m}>{DEPOSIT_METHOD_LABELS[m]}</MenuItem>)}
          </TextField>
        )}
        {deposit && <TextField label="Note (optional)" value={note} onChange={e => setNote(e.target.value)} placeholder={deposit === 'paid' ? 'Bank or UPI reference' : ''} />}
      </ConfirmDialog>
    </>
  );
}
