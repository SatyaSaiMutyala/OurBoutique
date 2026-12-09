import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Icon, type IconName } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { REFERENCE_PHOTOS, SPEED_OPTIONS } from '../../../data/booking';
import { visitAddress } from '../../../data/user';
import { useBooking } from '../../../store';
import { colors } from '../../../theme/tokens';
import { formatInches } from '../../../utils/format';
import { shortName } from '../utils/measurements';
import { ConfirmLabel } from './ConfirmLabel';

type RowProps = {
  icon: IconName;
  tint: string;
  tone: string;
  title: string;
  /** Edit link target. */
  to: string;
  action: string;
  children: ReactNode;
};

/** One reviewed section, laid out like the design's payment-method rows. */
function ReviewRow({ icon, tint, tone, title, to, action, children }: RowProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 16,
        padding: '16px clamp(16px, 4vw, 22px)',
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <span
        style={{
          width: 46,
          height: 46,
          borderRadius: 14,
          background: tint,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon name={icon} size={22} color={tone} strokeWidth={1.8} />
      </span>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, color: colors.textMuted }}>{title}</span>
        {children}
      </div>
      <Link to={to} aria-label={`${action} ${title.toLowerCase()}`} style={{ fontSize: 14, fontWeight: 700, flexShrink: 0 }}>
        {action}
      </Link>
    </div>
  );
}

type Props = { confirming: boolean; onConfirm: () => void };

/** "Review your booking" — visit, people & measurements, design; agreement + confirm. */
export function ReviewBookingCard({ confirming, onConfirm }: Props) {
  const { draft, summary } = useBooking();
  const speed = SPEED_OPTIONS.find(o => o.id === draft.speed);
  const reference =
    summary.referenceImage ?? (draft.referenceIndex !== null ? REFERENCE_PHOTOS[draft.referenceIndex] : undefined);

  return (
    <Card className="fu d1" sx={{ overflow: 'hidden' }} component="section" aria-labelledby="review-title">
      <div style={{ padding: '18px clamp(16px, 4vw, 22px)', borderBottom: `1px solid ${colors.border}` }}>
        <b id="review-title" style={{ fontSize: 20 }}>
          Review your booking
        </b>
      </div>

      <ReviewRow icon="calendar" tint={colors.tintPink} tone={colors.primary} title="Home visit" to={`${paths.book}#schedule`} action="Change">
        <b style={{ fontSize: 16 }}>{summary.visitLabel}</b>
        <span style={{ fontSize: 13.5, color: colors.textBody }}>{visitAddress}</span>
        {speed && (
          <span style={{ fontSize: 13, color: colors.textMuted }}>
            {speed.label} stitching · {speed.sub}
          </span>
        )}
      </ReviewRow>

      <ReviewRow icon="ruler" tint={colors.violetTint} tone={colors.purple} title="People & measurements" to={paths.book} action="Edit">
        {draft.people.map(p => (
          <div key={p.id} style={{ display: 'flex', flexWrap: 'wrap', columnGap: 8, fontSize: 14 }}>
            <b style={{ fontSize: 15.5 }}>{shortName(p.name)}</b>
            <span style={{ color: colors.textBody }}>
              Bust {formatInches(p.values[0])} · Waist {formatInches(p.values[1])} · Hip {formatInches(p.values[2])}
            </span>
          </div>
        ))}
      </ReviewRow>

      <ReviewRow icon="scissors" tint={colors.successTint} tone={colors.success} title="Design" to={`${paths.book}#design`} action="Edit">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {reference && (
            <img
              src={reference}
              alt="Reference photo"
              style={{ width: 46, height: 58, borderRadius: 10, objectFit: 'cover', objectPosition: 'top', flexShrink: 0 }}
            />
          )}
          <div style={{ minWidth: 0 }}>
            <b style={{ fontSize: 16 }}>{summary.designLabel}</b>
            <div style={{ fontSize: 13.5, color: colors.textBody, overflowWrap: 'anywhere' }}>
              {draft.instructions.trim() ? `“${draft.instructions.trim()}”` : 'No extra instructions'}
            </div>
          </div>
        </div>
      </ReviewRow>

      <div style={{ padding: '20px clamp(16px, 4vw, 22px)', display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
        <div style={{ flex: '1 1 200px', fontSize: 13, color: colors.textMuted }}>
          By booking you agree to the boutique’s alteration policy.
        </div>
        <div style={{ flex: '1 1 260px' }}>
          <Button
            variant="purple"
            size="xl"
            startIcon={confirming ? undefined : 'lock'}
            onClick={onConfirm}
            fullWidth
            style={{ borderRadius: 14, fontSize: 17 }}
          >
            <ConfirmLabel confirming={confirming} />
          </Button>
        </div>
      </div>
    </Card>
  );
}
