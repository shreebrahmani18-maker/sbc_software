import React from "react";
import { Modal, View, Text, StyleSheet } from "react-native";
import { Button } from "./Button";
import { colors, radius, spacing, shadow } from "../theme/theme";

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  onYes: () => void;
  onNo: () => void;
  defaultButton?: "yes" | "no";
};

export function ConfirmDialog({ visible, title, message, onYes, onNo, defaultButton = "no" }: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onNo}>
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.buttonRow}>
            <Button
              label="No"
              onPress={onNo}
              variant={defaultButton === "no" ? "primary" : "outline"}
              size="sm"
            />
            <Button
              label="Yes"
              onPress={onYes}
              variant={defaultButton === "yes" ? "primary" : "outline"}
              size="sm"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  box: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    minWidth: 300,
    maxWidth: 420,
    ...shadow.raised,
  },
  title: { fontWeight: "700", fontSize: 16, marginBottom: spacing.sm, color: colors.textPrimary },
  message: { fontSize: 14, marginBottom: spacing.lg, color: colors.textSecondary },
  buttonRow: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm },
});
