import { Box } from '@mui/material';
import { useId, useState, type CSSProperties, type FormEvent } from 'react';
import { Button, Icon, Stars } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { brand, colors, fonts } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { firstName, itemPhrase } from '../utils/copy';

export type FitFeedback = 'perfect' | 'alteration';

export type DeliveryFeedback = { rating: number; review?: string; fit: FitFeedback };

const FIT_OPTIONS: { id: FitFeedback; label: string }[] = [
  { id: 'perfect', label: 'Perfect fit' },
  { id: 'alteration', label: 'Needs small alteration' },
];

const QUICK_TAGS = ['Neat finishing', 'On time', 'Great fit', 'Friendly tailor', 'Good packaging'] as const;

const RATING_WORDS = ['Tap a star to rate', 'Poor', 'Could be better', 'Good', 'Very good', 'Loved it!'];

const REVIEW_MAX = 300;

const legend: CSSProperties = { padding: 0, fontSize: 16, fontWeight: 700, color: colors.text, marginBottom: 10 };
const fieldset: CSSProperties = { border: 'none', margin: 0, padding: 0, minWidth: 0 };

/** Pill toggle: a radio inside a radiogroup, otherwise a pressed/unpressed toggle button. */
function Chip({ active, radio, children, onClick }: { active: boolean; radio?: boolean; children: string; onClick: () => void }) {
  const a11y = radio ? { role: 'radio', 'aria-checked': active } : { 'aria-pressed': active };
  return (
    <button
      type="button"
      className="press"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '9px 14px',
        borderRadius: 18,
        fontSize: 14,
        fontWeight: 600,
        cursor: 'pointer',
        background: active ? colors.tintPink : colors.white,
        color: active ? colors.primary : colors.text,
        border: `1.5px solid ${active ? colors.primary : colors.borderStrong}`,
      }}
      onClick={onClick}
      {...a11y}
    >
      {active && <Icon name="check" size={14} color={colors.primary} strokeWidth={2.6} />}
      {children}
    </button>
  );
}

/** "Received your outfit?" — fit check, star rating (required), quick tags and an optional review. */
export function DeliveryFeedbackForm({ order, onConfirm }: { order: Order; onConfirm: (f: DeliveryFeedback) => void }) {
  const { showError } = useSnackbar();
  const reviewId = useId();
  const counterId = useId();
  const [fit, setFit] = useState<FitFeedback>('perfect');
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState('');
  const tailor = firstName(order.tailor.name);

  const toggleTag = (tag: string) => setTags(t => (t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      showError('Please rate your tailor');
      return;
    }
    const review = [...tags, text.trim()].filter(Boolean).join(' · ');
    onConfirm({ rating, fit, review: review || undefined });
  };

  return (
    <Box
      component="form"
      noValidate
      onSubmit={submit}
      className="fu d1"
      sx={{
        background: colors.white,
        border: `1px solid ${brand.cardBorder}`,
        borderRadius: '18px',
        p: { xs: '20px 18px', sm: '26px' },
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        minWidth: 0,
      }}
    >
      <div>
        <Box component="h1" sx={{ m: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: { xs: 26, sm: 32 }, lineHeight: 1.2, color: brand.heading }}>
          Received your outfit?
        </Box>
        <p style={{ margin: '6px 0 0 0', fontSize: 15, color: colors.textBody }}>
          Check the fit and rate {tailor}. Settle the balance above first (online or cash), then confirm.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 14, borderRadius: 16, background: brand.chipTile }}>
        <img src={order.image} alt="" style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }} />
        <div style={{ minWidth: 0 }}>
          <b style={{ fontSize: 16 }}>
            {order.item} · #{order.id}
          </b>
          <div style={{ fontSize: 13.5, color: colors.textMuted }}>
            {order.people} · {order.design}
          </div>
          {order.status === 'outForDelivery' && order.deliveryAgent && (
            <div style={{ fontSize: 13.5, color: colors.textMuted }}>
              {order.deliveryAgent.name} is delivering {itemPhrase(order)}
            </div>
          )}
        </div>
      </div>

      <fieldset style={fieldset}>
        <legend style={legend}>Did everything fit well?</legend>
        <div role="radiogroup" aria-label="Fit" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {FIT_OPTIONS.map(o => (
            <Chip key={o.id} radio active={fit === o.id} onClick={() => setFit(o.id)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset style={fieldset}>
        <legend style={legend}>
          Rate {tailor} <span style={{ color: colors.accentDeep }}>*</span>
        </legend>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <Stars value={rating} size={34} onChange={setRating} />
          <span aria-live="polite" style={{ fontSize: 14, fontWeight: 600, color: rating ? colors.primary : colors.textMuted }}>
            {RATING_WORDS[rating]}
          </span>
        </div>
      </fieldset>

      <fieldset style={fieldset}>
        <legend style={legend}>What did you like?</legend>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {QUICK_TAGS.map(tag => (
            <Chip key={tag} active={tags.includes(tag)} onClick={() => toggleTag(tag)}>
              {tag}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={reviewId} style={{ ...legend, display: 'block' }}>
          Write a review <span style={{ fontWeight: 500, color: colors.textMuted }}>(optional)</span>
        </label>
        <textarea
          id={reviewId}
          value={text}
          maxLength={REVIEW_MAX}
          aria-describedby={counterId}
          onChange={e => setText(e.target.value.slice(0, REVIEW_MAX))}
          rows={4}
          placeholder={`How was the stitching, finishing and fit? Tell others about ${tailor}.`}
          style={{
            width: '100%',
            resize: 'vertical',
            padding: '12px 14px',
            borderRadius: 14,
            border: `1.5px solid ${colors.borderStrong}`,
            fontSize: 15,
            lineHeight: 1.5,
            color: colors.text,
            background: colors.white,
          }}
        />
        <div id={counterId} style={{ textAlign: 'right', fontSize: 12.5, color: colors.textMuted, marginTop: 4 }}>
          {text.length}/{REVIEW_MAX}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'center',
          padding: '12px 14px',
          borderRadius: 14,
          background: fit === 'alteration' ? colors.amberTint : colors.successTint,
          color: fit === 'alteration' ? colors.amberText : colors.success,
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        <Icon name="scissors" size={18} color="currentColor" />
        Free alterations within 7 days if anything needs a tweak
      </div>

      <Button type="submit" size="xl" shine fullWidth endIcon="check">
        Confirm delivery
      </Button>
    </Box>
  );
}
