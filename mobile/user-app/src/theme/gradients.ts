import { colors } from './colors';

export type GradientDef = {
  colors: string[];
  locations?: number[];
  /** CSS-style angle in degrees (180 = top → bottom). */
  angle: number;
};

export const gradients = {
  /** Hero background: linear-gradient(160deg,#93127C 0%,#6E0A5C 70%,#4F0742 100%) */
  header: {
    colors: ['#93127C', '#6E0A5C', '#4F0742'],
    locations: [0, 0.7, 1],
    angle: 160,
  },
  /** Primary button: linear-gradient(180deg,#80096D 0%,#62064F 100%) */
  button: { colors: ['#80096D', '#62064F'], angle: 180 },
  accent: { colors: [colors.accentDark, '#E45A84'], angle: 90 },
  visitCode: { colors: ['#3C1145', '#6B1B5C'], angle: 90 },
  promoPink: { colors: ['#E57B9D', '#F2A9BF', '#F6C3D2'], locations: [0, 0.6, 1], angle: 105 },
  rewardPink: { colors: ['#FBD3E2', '#F6B8CF'], angle: 100 },
  heroScrim: {
    colors: ['rgba(60,10,40,0.55)', 'rgba(60,10,40,0.1)', 'rgba(60,10,40,0.85)'],
    locations: [0, 0.4, 1],
    angle: 180,
  },
} satisfies Record<string, GradientDef>;

export type GradientName = keyof typeof gradients;

/** Converts a CSS gradient angle into react-native-linear-gradient start/end points. */
export function angleToPoints(angle: number) {
  const rad = (angle * Math.PI) / 180;
  const x = Math.sin(rad) / 2;
  const y = -Math.cos(rad) / 2;
  return {
    start: { x: 0.5 - x, y: 0.5 - y },
    end: { x: 0.5 + x, y: 0.5 + y },
  };
}
