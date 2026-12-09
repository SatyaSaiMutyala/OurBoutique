import { Platform, type ViewStyle } from 'react-native';

function shadow(color: string, opacity: number, y: number, blur: number, elevation: number): ViewStyle {
  return Platform.select<ViewStyle>({
    ios: { shadowColor: color, shadowOpacity: opacity, shadowOffset: { width: 0, height: y }, shadowRadius: blur / 2 },
    default: { elevation, shadowColor: color },
  })!;
}

export const shadows = {
  /** 0 8px 18px rgba(122,10,78,0.28) — primary buttons */
  button: shadow('#7A0A4E', 0.28, 8, 18, 6),
  /** 0 8px 18px rgba(122,10,78,0.35) — floating Book button */
  fab: shadow('#7A0A4E', 0.35, 8, 18, 8),
  /** 0 -8px 24px rgba(122,10,78,0.08) — sticky footers */
  footer: shadow('#7A0A4E', 0.08, -8, 24, 12),
  /** 0 -6px 20px rgba(122,10,78,0.06) — bottom tab bar */
  tabBar: shadow('#7A0A4E', 0.06, -6, 20, 12),
  /** 0 12px 28px rgba(228,90,132,0.35) — map pin / highlights */
  accent: shadow('#E45A84', 0.35, 12, 28, 8),
  card: shadow('#000000', 0.12, 6, 16, 4),
  soft: shadow('#000000', 0.15, 4, 12, 3),
} as const;
