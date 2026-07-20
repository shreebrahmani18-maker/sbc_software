import React, { useEffect, useState, useCallback } from "react";
import { View, Text, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { plateSizeApi, PlateSize } from "../api/plateSize";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";

// Mirrors PlateSizeMaster.cs: single "Size" field, insert/update/delete against SizeMasterGet/Insert/Update/Delete.
export function PlateSizeScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [allSizes, setAllSizes] = useState<PlateSize[]>([]);
  const [sizeText, setSizeText] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingOriginalSize, setEditingOriginalSize] = useState<string>("");
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PlateSize | null>(null);

  const reload = useCallback(() => {
    plateSizeApi
      .list()
      .then(setAllSizes)
      .catch((err) => setMessage({ text: (err as Error).message, isError: true }));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const reset = () => {
    setSizeText("");
    setEditingId(null);
    setEditingOriginalSize("");
    setMessage(null);
  };

  const handleSave = async () => {
    if (!sizeText.trim()) {
      // Mirrors ValidData(): "Enter Plate Size"
      setMessage({ text: "Enter Plate Size", isError: true });
      return;
    }
    try {
      if (editingId == null) {
        const result = await plateSizeApi.create(sizeText.trim());
        setMessage({ text: result.message, isError: false });
      } else {
        const result = await plateSizeApi.update(editingId, sizeText.trim(), editingOriginalSize);
        setMessage({ text: result.message, isError: false });
      }
      reset();
      reload();
    } catch (err) {
      if (err instanceof ApiError) {
        setMessage({ text: err.message, isError: true });
      } else {
        setMessage({ text: (err as Error).message, isError: true });
      }
    }
  };

  const handleEdit = (item: PlateSize) => {
    setEditingId(item.SizeID);
    setEditingOriginalSize(item.Size);
    setSizeText(item.Size);
    setMessage(null);
  };

  const handleDeleteConfirmed = async () => {
    if (!pendingDelete) return;
    try {
      const result = await plateSizeApi.remove(pendingDelete.SizeID);
      setMessage({ text: result.message, isError: false });
      reset();
      reload();
    } catch (err) {
      setMessage({ text: (err as Error).message, isError: true });
    } finally {
      setPendingDelete(null);
    }
  };

  // Mirrors FindSize(): client-side prefix filter over the full per-company list.
  const filtered = sizeText
    ? allSizes.filter((s) => s.Size.toLowerCase().startsWith(sizeText.toLowerCase()) && s.SizeID !== editingId)
    : allSizes;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("plateSizeTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <Text style={styles.fieldLabel}>{editingId != null ? t("editingSize") : t("newSize")}</Text>
          <GujaratiTextInput
            style={styles.input}
            value={sizeText}
            onChangeText={(txt) => {
              setSizeText(txt.toUpperCase());
              setMessage(null);
            }}
            onSubmitEditing={handleSave}
            placeholder="Enter plate size"
            autoCapitalize="characters"
          />
          {message ? (
            <View style={[styles.messageBox, message.isError ? styles.errorBox : styles.successBox]}>
              <Text style={[styles.messageText, { color: message.isError ? colors.danger : colors.success }]}>
                {message.text}
              </Text>
            </View>
          ) : null}
          <View style={styles.formButtons}>
            <Button label={t("reset")} onPress={reset} variant="outline" />
            <Button label={t("save")} onPress={handleSave} />
          </View>
        </Card>

        <Card style={styles.listCard}>
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.SizeID)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Pressable style={styles.rowMain} onPress={() => handleEdit(item)}>
                  <Text style={styles.rowText}>{item.Size}</Text>
                </Pressable>
                <Pressable style={styles.deleteButton} onPress={() => setPendingDelete(item)}>
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </Pressable>
              </View>
            )}
          />
        </Card>
      </ScrollView>

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Plate Size"
        message="Do you want to delete this plate size?"
        onYes={handleDeleteConfirmed}
        onNo={() => setPendingDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  headerTitle: { ...typography.h3, flex: 1 },
  close: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
  scrollContent: { padding: spacing.xl, gap: spacing.lg },
  fieldLabel: { ...typography.label, marginBottom: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  messageBox: { borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md },
  errorBox: { backgroundColor: colors.dangerSurface },
  successBox: { backgroundColor: colors.successSurface },
  messageText: { fontSize: 13 },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm, marginTop: spacing.lg },
  listCard: { padding: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    marginBottom: spacing.xs,
  },
  rowMain: { flex: 1, paddingVertical: 12, paddingHorizontal: spacing.md },
  rowText: { fontSize: 14, color: colors.textPrimary },
  deleteButton: { paddingVertical: 8, paddingHorizontal: spacing.md },
});
