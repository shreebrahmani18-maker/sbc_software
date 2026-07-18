import React, { forwardRef } from "react";
import { View, StyleSheet, ViewStyle, StyleProp } from "react-native";
import { colors, radius, spacing, shadow } from "../theme/theme";

export const Card = forwardRef<View, { children: React.ReactNode; style?: StyleProp<ViewStyle> }>(
  ({ children, style }, ref) => {
    return (
      <View ref={ref} style={[styles.card, style]}>
        {children}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadow.card,
  },
});
