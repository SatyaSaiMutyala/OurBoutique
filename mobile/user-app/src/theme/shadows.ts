import { Platform, type ViewStyle } from 'react-native';

function shadow(color: string, opacity: number, y: number, blur: number, elevation: number): ViewStyle {
  return Platform.select<ViewStyle>({
    ios: { shadowColor: color, shadowOpacity: opacity, shadowOffset: { width: 0, height: y }, shadowRadius: blur / 2 },
    default: { elevation, shadowColor: color },
  })!;
}

export const shadows = {
  /** 0 6px 14px rgba(110,10,94,0.25) — primary buttons */
  button: shadow('#6E0A5E', 0.25, 6, 14, 5),
  /** 0 2px 10px rgba(110,10,94,0.06) — cards and tiles of the redesign */
  brandCard: shadow('#6E0A5E', 0.06, 2, 10, 1),
  /** 0 8px 18px rgba(122,10,78,0.35) — floating Book button */
  fab: shadow('#7A0A4E', 0.35, 8, 18, 8),
  /** 0 -8px 24px rgba(122,10,78,0.08) — sticky footers */
  footer: shadow('#7A0A4E', 0.08, -8, 24, 12),
  /** 0 -4px 16px rgba(60,10,50,0.05) — bottom tab bar */
  tabBar: shadow('#3C0A32', 0.05, -4, 16, 12),
  /** 0 12px 28px rgba(228,90,132,0.35) — map pin / highlights */
  accent: shadow('#E45A84', 0.35, 12, 28, 8),
  card: shadow('#000000', 0.12, 6, 16, 4),
  soft: shadow('#000000', 0.15, 4, 12, 3),
} as const;
