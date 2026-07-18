import React from "react";
import { Pressable, Text, StyleSheet, ActivityIndicator, ViewStyle, StyleProp } from "react-native";
import { colors, radius, spacing } from "../theme/theme";

type Variant = "primary" | "secondary" | "outline" | "danger" | "ghost";
type Size = "sm" | "md";

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = "primary", size = "md", loading, disabled, style }: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        size === "sm" ? styles.sizeSm : styles.sizeMd,
        variantStyles[variant].container,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyles[variant].text.color as string} size="small" />
      ) : (
        <Text style={[styles.text, size === "sm" && styles.textSm, variantStyles[variant].text]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  sizeMd: { paddingVertical: 12, paddingHorizontal: spacing.lg },
  sizeSm: { paddingVertical: 8, paddingHorizontal: spacing.md },
  text: { fontSize: 14, fontWeight: "700" },
  textSm: { fontSize: 13 },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
});

const variantStyles: Record<Variant, { container: ViewStyle; text: { color: string } }> = {
  // Amber is a light, bright accent -- dark text reads far better on it than white.
  primary: { container: { backgroundColor: colors.primary }, text: { color: colors.secondary } },
  secondary: { container: { backgroundColor: colors.primarySurface }, text: { color: colors.secondary } },
  outline: {
    container: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.borderStrong },
    text: { color: colors.textPrimary },
  },
  danger: { container: { backgroundColor: colors.danger }, text: { color: colors.white } },
  ghost: { container: { backgroundColor: "transparent" }, text: { color: colors.primary } },
};
