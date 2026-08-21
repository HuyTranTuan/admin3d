// Design tokens ported from the "Vigo Workshop App" mockup — dark ops-app system.
export const colors = {
  bg: "#08080A",
  bgGradientTop: "#14161A",
  surface: "#121212",
  card: "#1E1E1E",
  cardAlt: "#18181B",
  cardHover: "#232326",
  chip: "#252525",
  border: "#333333",
  borderSoft: "#2A2A2E",
  borderDashed: "#333333",
  divider: "#2E2E33",

  textPrimary: "#FFFFFF",
  textSecondary: "#A1A1AA",
  textMuted: "#71717A",
  textFaint: "#5F5F68",

  accent: "#00D2FF",
  accentOn: "#08171C",
  accentSoft: "rgba(0,210,255,0.10)",
  accentBorder: "rgba(0,210,255,0.35)",

  success: "#10B981",
  successOn: "#06281F",
  successSoft: "rgba(16,185,129,0.12)",
  successBorder: "rgba(16,185,129,0.4)",

  danger: "#EF4444",
  dangerSoft: "rgba(239,68,68,0.12)",
  dangerBorder: "#5B2A2A",
  dangerCard: "#241A1B",
  dangerCardBorder: "#4A2427",

  warning: "#EAB308",
  warningSoft: "rgba(234,179,8,0.10)",
  warningBorder: "#4A3A1C",
} as const;

export const radius = {
  sm: 8,
  md: 10,
  lg: 12,
  xl: 14,
  xxl: 20,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const fontFamily = {
  sans: "System",
  mono: "JetBrainsMono_500Medium",
  monoBold: "JetBrainsMono_700Bold",
  monoRegular: "JetBrainsMono_400Regular",
} as const;

export const tapTarget = 44;
