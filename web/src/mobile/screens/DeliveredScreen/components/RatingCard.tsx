import { useId } from 'react';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { Avatar } from '../../TrackOrderScreen/components/Avatar';
import { brandCard } from '../../TrackOrderScreen/ui';

type Props = {
  avatar: string;
  boutique: string;
  rating: number;
  onRate: (value: number) => void;
  label: string;
  tags: readonly string[];
  selectedTags: number[];
  onToggleTag: (index: number) => void;
};

function RatingStar({ index, rating, onRate }: { index: number; rating: number; onRate: (v: number) => void }) {
  const n = index + 1;
  const filled = n <= rating;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={n === rating}
      aria-label={`${n} star${n > 1 ? 's' : ''}`}
      onClick={() => onRate(n)}
      className="press"
      style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer', display: 'flex' }}
    >
      <span style={{ display: 'flex', transform: `scale(${n === rating ? 1.12 : 1})`, transition: 'transform .25s cubic-bezier(.2,.9,.3,1.4)' }}>
        <Icon
          name="star"
          size={40}
          color={filled ? app.brand.star : app.brand.stepIdle}
          fill={filled ? app.brand.star : app.colors.white}
          strokeWidth={1.3}
        />
      </span>
    </button>
  );
}

/** "How was <boutique>?" — star rating, verdict label and feedback tag pills. */
export function RatingCard({ avatar, boutique, rating, onRate, label, tags, selectedTags, onToggleTag }: Props) {
  const questionId = useId();
  return (
    <section style={brandCard({ padding: '18px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' })}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <Avatar src={avatar} size={42} borderColor={app.brand.cardBorder} borderWidth={1} />
        <AppText as="h2" id={questionId} family="serif" size={19} weight="bold" color={app.brand.heading}>
          {`How was ${boutique}?`}
        </AppText>
      </div>
      <div role="radiogroup" aria-labelledby={questionId} style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 14 }}>
        {[0, 1, 2, 3, 4].map(i => (
          <RatingStar key={i} index={i} rating={rating} onRate={onRate} />
        ))}
      </div>
      <AppText size={14} weight="semibold" color={app.brand.magenta} align="center" style={{ marginTop: 6 }}>
        <span aria-live="polite">{label}</span>
      </AppText>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 14 }}>
        {tags.map((tag, i) => {
          const selected = selectedTags.includes(i);
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={selected}
              onClick={() => onToggleTag(i)}
              className="press"
              style={{
                height: 32,
                padding: '0 14px',
                borderRadius: 999,
                border: `1px solid ${selected ? app.brand.plum : app.brand.cardBorder}`,
                background: selected ? app.brand.plum : app.brand.tagBg,
                cursor: 'pointer',
                fontFamily: app.fonts.sans,
                fontSize: 12.5,
                fontWeight: selected ? 600 : 500,
                color: selected ? app.colors.white : app.brand.tagText,
              }}
            >
              {tag}
            </button>
          );
        })}
      </div>
    </section>
  );
}
