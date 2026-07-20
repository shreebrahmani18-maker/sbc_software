// Shared design system for the app -- colors, spacing, typography, radius, shadow.
// Every screen should pull from here instead of defining its own ad-hoc constants,
// so the whole app reads as one consistent product instead of 12 separately-styled pages.
//
// Brand palette: amber (primary accent), dark brown (secondary / dark UI chrome, matches the
// logo's background). Main page/content background is plain white -- the cream from the logo
// is used only as the logo's own text color (onSecondary), not as a page-wide tint.

export const colors = {
  primary: "#FCB454",
  primaryDark: "#E39A3A",
  primarySurface: "#FCEFD9",

  secondary: "#281E12",
  secondaryLight: "#3D3020",
  onSecondary: "#F2F6D0",
  onSecondaryMuted: "#B7B096",

  background: "#FFFFFF",
  surface: "#FFFFFF",
  border: "#E4E4E4",
  borderStrong: "#D0D0D0",

  textPrimary: "#281E12",
  textSecondary: "#5B5138",
  textMuted: "#8C8264",

  success: "#1E8E5A",
  successSurface: "#E8F5EE",
  danger: "#D64545",
  dangerSurface: "#FBEAEA",
  warning: "#C77E1B",
  warningSurface: "#FBF1E3",

  white: "#FFFFFF",
  overlay: "rgba(40, 30, 18, 0.5)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  full: 999,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: "700" as const, color: colors.textPrimary },
  h2: { fontSize: 20, fontWeight: "700" as const, color: colors.textPrimary },
  h3: { fontSize: 16, fontWeight: "600" as const, color: colors.textPrimary },
  body: { fontSize: 14, fontWeight: "400" as const, color: colors.textPrimary },
  bodyMedium: { fontSize: 14, fontWeight: "600" as const, color: colors.textPrimary },
  small: { fontSize: 12, fontWeight: "400" as const, color: colors.textSecondary },
  label: {
    fontSize: 11,
    fontWeight: "700" as const,
    color: colors.textSecondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.6,
  },
};

// React Native's shadow* props are translated to CSS box-shadow automatically by
// react-native-web, so these work as-is on web, iOS, and Android without a Platform.select.
export const shadow = {
  card: {
    shadowColor: "#1A1207",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  raised: {
    shadowColor: "#1A1207",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
};
