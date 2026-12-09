import { Box } from '@mui/material';
import { images } from '../../../assets/images';
import { Icon } from '../../../components/common';
import type { HeroSlide } from '../../../data/home';
import { colors, gradients } from '../../../theme/tokens';

const chipShadow = '0 14px 30px rgba(122,10,78,0.16)';

type Props = { slide: HeroSlide; index: number };

/** Hero right column: arched photo + rating card · "Sneha just booked" toast · offer chip · floating thumbnail. */
export function HeroVisual({ slide, index }: Props) {
  return (
    <Box sx={{ position: 'relative', minHeight: { xs: 440, sm: 540 }, display: 'flex', justifyContent: 'center' }}>
      <Box
        key={index}
        className="slidein"
        sx={{
          position: 'relative',
          width: 'min(100%, 400px)',
          height: { xs: 420, sm: 520 },
          borderRadius: '200px 200px 28px 28px',
          overflow: 'hidden',
          boxShadow: '0 30px 60px rgba(122,10,78,0.28)',
          border: '8px solid #FFFFFF',
        }}
      >
        <img
          src={slide.image}
          alt="Woman wearing a custom stitched outfit"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
        />
      </Box>

      <div
        className="fu d3 float"
        style={{
          position: 'absolute',
          left: 0,
          top: 70,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 14px',
          borderRadius: 16,
          background: colors.white,
          boxShadow: chipShadow,
        }}
      >
        <span
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: colors.amberTint,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="star" size={22} color={colors.star} fill={colors.star} strokeWidth={1} />
        </span>
        <div>
          <b style={{ fontSize: 18 }}>4.8 / 5</b>
          <div style={{ fontSize: 12, color: colors.textMuted }}>3.2k reviews</div>
        </div>
      </div>

      <Box
        className="toast"
        sx={{
          position: 'absolute',
          right: 0,
          top: { xs: 190, sm: 230 },
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 14px 10px 10px',
          borderRadius: '40px',
          background: colors.white,
          boxShadow: chipShadow,
        }}
      >
        <img
          src={images.people.customerYoung}
          alt=""
          style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover' }}
        />
        <div>
          <b style={{ fontSize: 13.5 }}>Sneha just booked</b>
          <div style={{ fontSize: 12, color: colors.textMuted }}>Lehenga · Banjara Hills</div>
        </div>
      </Box>

      <div
        className="fu d5"
        style={{
          position: 'absolute',
          left: 10,
          bottom: 40,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 16px',
          borderRadius: 16,
          background: gradients.violet,
          color: colors.white,
          boxShadow: '0 14px 30px rgba(91,69,176,0.3)',
        }}
      >
        <Icon name="zap" size={22} color="#FFE27A" fill="#FFE27A" strokeWidth={1.6} />
        <div>
          <b style={{ fontSize: 15 }}>{slide.tag}</b>
          <div style={{ fontSize: 12, opacity: 0.9 }}>Home visit today</div>
        </div>
      </div>

      <Box
        component="img"
        className="fu d6 bob"
        src={images.looks.emeraldZariBlouse}
        alt=""
        sx={{
          position: 'absolute',
          right: 10,
          bottom: 10,
          width: { xs: 90, sm: 120 },
          height: { xs: 112, sm: 150 },
          borderRadius: '20px',
          objectFit: 'cover',
          border: '5px solid #FFFFFF',
          boxShadow: '0 14px 30px rgba(122,10,78,0.2)',
        }}
      />
    </Box>
  );
}
