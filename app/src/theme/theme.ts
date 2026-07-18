// Shared design system for the app -- colors, spacing, typography, radius, shadow.
// Every screen should pull from here instead of defining its own ad-hoc constants,
// so the whole app reads as one consistent product instead of 12 separately-styled pages.

export const colors = {
  primary: "#1B3A76",
  primaryDark: "#122752",
  primaryLight: "#3A5FA8",
  primarySurface: "#EEF2FB",
  accent: "#1E8E5A",
  background: "#F5F6FA",
  surface: "#FFFFFF",
  border: "#E4E7F0",
  borderStrong: "#CBD1E0",
  textPrimary: "#1A1D29",
  textSecondary: "#5B6172",
  textMuted: "#9AA0AE",
  success: "#1E8E5A",
  successSurface: "#E8F5EE",
  danger: "#D64545",
  dangerSurface: "#FBEAEA",
  warning: "#C77E1B",
  warningSurface: "#FBF1E3",
  white: "#FFFFFF",
  overlay: "rgba(17, 24, 39, 0.45)",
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
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  raised: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
};
