import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";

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
            <Pressable
              style={[styles.button, defaultButton === "no" && styles.buttonDefault]}
              onPress={onNo}
            >
              <Text style={[styles.buttonText, defaultButton === "no" && styles.buttonTextDefault]}>No</Text>
            </Pressable>
            <Pressable
              style={[styles.button, defaultButton === "yes" && styles.buttonDefault]}
              onPress={onYes}
            >
              <Text style={[styles.buttonText, defaultButton === "yes" && styles.buttonTextDefault]}>Yes</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const NAVY = "#1B3A76";

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  box: {
    backgroundColor: "white",
    borderRadius: 6,
    padding: 20,
    minWidth: 300,
    maxWidth: 420,
    borderWidth: 1,
    borderColor: NAVY,
  },
  title: { fontWeight: "700", fontSize: 16, marginBottom: 8, color: NAVY },
  message: { fontSize: 14, marginBottom: 16, color: "#222" },
  buttonRow: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: NAVY,
  },
  buttonDefault: { backgroundColor: NAVY },
  buttonText: { color: NAVY, fontWeight: "600" },
  buttonTextDefault: { color: "white" },
});
